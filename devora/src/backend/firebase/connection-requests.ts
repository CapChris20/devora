// Connection requests between students — the data behind Discovery "Connect" and the Connections page.
// Collection: /connectionRequests/{fromUid}__{toUid}
// Flow: sender taps Connect → a "pending" doc is created → the recipient sees it on /connections →
// Accept turns it "accepted" (both now see each other under Your people) or Decline turns it "declined".
// Rules (firestore.rules): only the sender and the recipient can read it; only the recipient can accept/decline.

// ===== IMPORTS =====

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "./start-firebase";

// ===== NAMED CONSTANTS =====

const CONNECTION_REQUESTS_COLLECTION = "connectionRequests";
// Manipulate here: longest note a sender can attach (must match firestore.rules)
export const MAX_CONNECTION_NOTE_LENGTH = 300;
// Longest name/major/year text copied onto a request (must match firestore.rules)
const MAX_PERSON_TEXT_LENGTH = 120;

// ===== TYPES =====

export type ConnectionRequestStatus = "pending" | "accepted" | "declined";

// The small "who is this" card copied onto the request so the other student can see it
export type ConnectionPersonSummary = {
  uid: string;
  name: string;
  major: string;
  year: string;
  photoUrl: string;
};

export type ConnectionRequestRecord = {
  id: string;
  fromUid: string;
  toUid: string;
  status: ConnectionRequestStatus;
  from: ConnectionPersonSummary;
  to: ConnectionPersonSummary;
  note: string;
  createdAtMs: number;
};

// ===== HELPER FUNCTIONS =====

// One doc per sender→recipient pair, so tapping Connect twice never makes two requests
function buildRequestId(fromUid: string, toUid: string): string {
  return `${fromUid}__${toUid}`;
}

function capText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function readPersonSummary(raw: unknown, fallbackUid: string): ConnectionPersonSummary {
  const person = (raw ?? {}) as Record<string, unknown>;
  return {
    uid: fallbackUid,
    name: capText(person.name, MAX_PERSON_TEXT_LENGTH) || "CECS student",
    major: capText(person.major, MAX_PERSON_TEXT_LENGTH),
    year: capText(person.year, MAX_PERSON_TEXT_LENGTH),
    photoUrl: capText(person.photoUrl, 1000),
  };
}

function readCreatedAtMs(value: unknown): number {
  const timestamp = value as { toMillis?: () => number } | null;
  if (timestamp && typeof timestamp.toMillis === "function") return timestamp.toMillis();
  return 0;
}

function toRequestRecord(requestId: string, data: Record<string, unknown>): ConnectionRequestRecord {
  const fromUid = String(data.fromUid ?? "");
  const toUid = String(data.toUid ?? "");
  const status = data.status === "accepted" || data.status === "declined" ? data.status : "pending";
  return {
    id: requestId,
    fromUid,
    toUid,
    status,
    from: readPersonSummary(data.from, fromUid),
    to: readPersonSummary(data.to, toUid),
    note: capText(data.note, MAX_CONNECTION_NOTE_LENGTH),
    createdAtMs: readCreatedAtMs(data.createdAt),
  };
}

function cleanPersonForWrite(person: ConnectionPersonSummary) {
  return {
    name: capText(person.name, MAX_PERSON_TEXT_LENGTH),
    major: capText(person.major, MAX_PERSON_TEXT_LENGTH),
    year: capText(person.year, MAX_PERSON_TEXT_LENGTH),
    photoUrl: capText(person.photoUrl, 1000),
  };
}

async function listRequestsWhere(field: "fromUid" | "toUid", userId: string): Promise<ConnectionRequestRecord[]> {
  // vocab: where(field, "==", uid) = only docs this student is part of (the rules require it)
  const requestsQuery = query(collection(db, CONNECTION_REQUESTS_COLLECTION), where(field, "==", userId));
  const snapshot = await getDocs(requestsQuery);
  return snapshot.docs.map((requestDoc) => toRequestRecord(requestDoc.id, requestDoc.data()));
}

// ===== MAIN FUNCTIONS =====

/**
 * Send a connection request. Does nothing if one from this sender to this student already exists.
 * @returns "sent" for a new request, "already-sent" if it was there before
 */
export async function sendConnectionRequest(
  sender: ConnectionPersonSummary,
  recipient: ConnectionPersonSummary,
  note: string
): Promise<"sent" | "already-sent"> {
  // 1. Refuse to connect to yourself
  if (!sender.uid || !recipient.uid || sender.uid === recipient.uid) {
    throw new Error("You can't send a connection request to yourself.");
  }

  // 2. Skip if this pair already has a request.
  // A query (not getDoc) because the rules can't read a doc that doesn't exist yet.
  const existingQuery = query(
    collection(db, CONNECTION_REQUESTS_COLLECTION),
    where("fromUid", "==", sender.uid),
    where("toUid", "==", recipient.uid)
  );
  const existingRequests = await getDocs(existingQuery);
  if (!existingRequests.empty) return "already-sent";
  const requestRef = doc(db, CONNECTION_REQUESTS_COLLECTION, buildRequestId(sender.uid, recipient.uid));

  // 3. Save the pending request
  await setDoc(requestRef, {
    fromUid: sender.uid,
    toUid: recipient.uid,
    status: "pending",
    from: cleanPersonForWrite(sender),
    to: cleanPersonForWrite(recipient),
    note: capText(note, MAX_CONNECTION_NOTE_LENGTH),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return "sent";
}

/**
 * Requests other students sent to this student (any status).
 */
export function listIncomingConnectionRequests(userId: string): Promise<ConnectionRequestRecord[]> {
  return listRequestsWhere("toUid", userId);
}

/**
 * Requests this student sent (any status).
 */
export function listOutgoingConnectionRequests(userId: string): Promise<ConnectionRequestRecord[]> {
  return listRequestsWhere("fromUid", userId);
}

/**
 * Recipient accepts or declines a pending request.
 */
export async function answerConnectionRequest(requestId: string, answer: "accepted" | "declined"): Promise<void> {
  await updateDoc(doc(db, CONNECTION_REQUESTS_COLLECTION, requestId), {
    status: answer,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Sender cancels a request they sent (or either student removes the connection).
 */
export async function removeConnectionRequest(requestId: string): Promise<void> {
  await deleteDoc(doc(db, CONNECTION_REQUESTS_COLLECTION, requestId));
}

/**
 * Live count of pending requests sent to this student (for the navbar badge).
 * @returns A function that stops listening
 */
export function watchPendingIncomingCount(userId: string, onCount: (count: number) => void): () => void {
  // vocab: onSnapshot = Firestore calls back now and again whenever matching docs change
  const pendingQuery = query(
    collection(db, CONNECTION_REQUESTS_COLLECTION),
    where("toUid", "==", userId),
    where("status", "==", "pending")
  );
  return onSnapshot(
    pendingQuery,
    (snapshot) => onCount(snapshot.size),
    () => onCount(0)
  );
}
