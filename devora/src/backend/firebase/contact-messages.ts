// Contact form messages — the data behind /contact-page.
// Collection: /contactMessages/{autoId}. Students can create one; only the Devora team account can read them.
// The team reads them at /contact-page/inbox (and gets a push for each new one — functions/src/index.ts).
// Rules (firestore.rules): Michigan account only, own uid/email, allowed topic, length caps.

// ===== IMPORTS =====

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./start-firebase";

// ===== NAMED CONSTANTS =====

const CONTACT_MESSAGES_COLLECTION = "contactMessages";
// Manipulate here: the one account allowed to read the inbox (must match firestore.rules + functions/src/index.ts)
export const DEVORA_TEAM_EMAIL = "chrishin@umich.edu";
// Newest messages the inbox shows
const INBOX_PAGE_SIZE = 100;

// Manipulate here: topic pills on the contact form (must match firestore.rules)
export const CONTACT_TOPICS = [
  { key: "bug", label: "Something's broken" },
  { key: "idea", label: "Feature idea" },
  { key: "account", label: "Account help" },
  { key: "report", label: "Report a user" },
  { key: "other", label: "Something else" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["key"];

// Manipulate here: message length rules (must match firestore.rules)
export const MIN_CONTACT_MESSAGE_LENGTH = 10;
export const MAX_CONTACT_MESSAGE_LENGTH = 2000;
const MAX_NAME_LENGTH = 120;
const MAX_PAGE_LENGTH = 200;

// ===== TYPES =====

export type ContactMessageInput = {
  uid: string;
  email: string;
  name: string;
  topic: ContactTopic;
  message: string;
};

export type ContactMessageRecord = {
  id: string;
  uid: string;
  email: string;
  name: string;
  topic: string;
  message: string;
  sentAtMs: number;
};

// ===== HELPER FUNCTIONS =====

function readText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function readMillis(value: unknown): number {
  const timestamp = value as { toMillis?: () => number } | null;
  if (timestamp && typeof timestamp.toMillis === "function") return timestamp.toMillis();
  return 0;
}

// ===== MAIN FUNCTIONS =====

/**
 * Is this signed-in email the Devora team inbox?
 */
export function isDevoraTeamEmail(email: string | null | undefined): boolean {
  return (email ?? "").trim().toLowerCase() === DEVORA_TEAM_EMAIL;
}

/**
 * The newest contact messages, newest first. Only works for the Devora team account.
 */
export async function fetchContactInbox(): Promise<ContactMessageRecord[]> {
  const inboxQuery = query(collection(db, CONTACT_MESSAGES_COLLECTION), orderBy("createdAt", "desc"), limit(INBOX_PAGE_SIZE));
  const snapshot = await getDocs(inboxQuery);
  return snapshot.docs.map((messageDoc) => {
    const data = messageDoc.data();
    return {
      id: messageDoc.id,
      uid: readText(data.uid),
      email: readText(data.email),
      name: readText(data.name),
      topic: readText(data.topic),
      message: readText(data.message),
      sentAtMs: readMillis(data.createdAt),
    };
  });
}

/**
 * Mark a message handled by removing it from the inbox.
 */
export async function deleteContactMessage(messageId: string): Promise<void> {
  await deleteDoc(doc(db, CONTACT_MESSAGES_COLLECTION, messageId));
}


/**
 * Save one contact message for the Devora team.
 * @returns Nothing; throws if the message is too short/long or Firestore refuses it
 */
export async function sendContactMessage(input: ContactMessageInput): Promise<void> {
  // 1. Clean and check the text
  const cleanMessage = input.message.trim();
  if (cleanMessage.length < MIN_CONTACT_MESSAGE_LENGTH) {
    throw new Error(`Write at least ${MIN_CONTACT_MESSAGE_LENGTH} characters so we know what's up.`);
  }
  if (cleanMessage.length > MAX_CONTACT_MESSAGE_LENGTH) {
    throw new Error(`Messages can be up to ${MAX_CONTACT_MESSAGE_LENGTH} characters.`);
  }

  // 2. Save it with who sent it and from which device
  await addDoc(collection(db, CONTACT_MESSAGES_COLLECTION), {
    uid: input.uid,
    email: input.email,
    name: input.name.trim().slice(0, MAX_NAME_LENGTH),
    topic: input.topic,
    message: cleanMessage,
    userAgent: navigator.userAgent.slice(0, MAX_PAGE_LENGTH),
    createdAt: serverTimestamp(),
  });
}
