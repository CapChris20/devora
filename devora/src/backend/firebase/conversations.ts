// 1:1 direct messages between connected students — the data behind /messages.
// Collections:
// - /conversations/{uidA}__{uidB}            (uids sorted, so a pair always has the same id)
// - /conversations/{id}/messages/{messageId}
// Flow: Connections "Message" → openConversationWith() finds or creates the pair's conversation →
// the inbox and chat listen live → sendDirectMessage() adds a message and updates the inbox preview.
// Rules (firestore.rules): only the two participants can read; a conversation can only be started
// by two students with an accepted connection request.

// ===== IMPORTS =====

import {
  addDoc,
  collection,
  deleteField,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "./start-firebase";
import { readReactions, type MessageReactions } from "./message-reactions";
import type { ConnectionPersonSummary } from "./connection-requests";

// ===== NAMED CONSTANTS =====

const CONVERSATIONS_COLLECTION = "conversations";
const MESSAGES_SUBCOLLECTION = "messages";
// Manipulate here: longest single message (must match firestore.rules)
export const MAX_MESSAGE_LENGTH = 2000;
const MAX_PREVIEW_LENGTH = 140;
// How many recent messages the open chat loads
const MESSAGES_PAGE_SIZE = 200;
const MAX_PERSON_TEXT_LENGTH = 120;

// ===== TYPES =====

export type ConversationPerson = Omit<ConnectionPersonSummary, "uid">;

export type ConversationRecord = {
  id: string;
  participantIds: [string, string];
  people: Record<string, ConversationPerson>;
  lastMessageText: string;
  lastMessageAtMs: number;
  lastSenderId: string;
  readAtMsByUid: Record<string, number>;
  // When each student last pinged "I'm typing" (0 / missing = not typing)
  typingAtMsByUid: Record<string, number>;
};

export type DirectMessageRecord = {
  id: string;
  senderId: string;
  text: string;
  sentAtMs: number;
  // { [uid]: "❤️" } — see message-reactions.ts
  reactions: MessageReactions;
};

// ===== HELPER FUNCTIONS =====

function readMillis(value: unknown): number {
  const timestamp = value as { toMillis?: () => number } | null;
  if (timestamp && typeof timestamp.toMillis === "function") return timestamp.toMillis();
  return 0;
}

function capText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function sortPair(firstUid: string, secondUid: string): [string, string] {
  if (firstUid < secondUid) return [firstUid, secondUid];
  return [secondUid, firstUid];
}

/**
 * The conversation id for two students. Same answer no matter who asks.
 */
export function conversationIdFor(firstUid: string, secondUid: string): string {
  const [lowerUid, higherUid] = sortPair(firstUid, secondUid);
  return `${lowerUid}__${higherUid}`;
}

function cleanPerson(person: ConnectionPersonSummary): ConversationPerson {
  return {
    name: capText(person.name, MAX_PERSON_TEXT_LENGTH) || "CECS student",
    major: capText(person.major, MAX_PERSON_TEXT_LENGTH),
    year: capText(person.year, MAX_PERSON_TEXT_LENGTH),
    photoUrl: capText(person.photoUrl, 1000),
  };
}

function readPeople(raw: unknown): Record<string, ConversationPerson> {
  const people: Record<string, ConversationPerson> = {};
  const rawPeople = (raw ?? {}) as Record<string, Record<string, unknown>>;
  for (const [uid, person] of Object.entries(rawPeople)) {
    people[uid] = {
      name: capText(person?.name, MAX_PERSON_TEXT_LENGTH) || "CECS student",
      major: capText(person?.major, MAX_PERSON_TEXT_LENGTH),
      year: capText(person?.year, MAX_PERSON_TEXT_LENGTH),
      photoUrl: capText(person?.photoUrl, 1000),
    };
  }
  return people;
}

function readReadAt(raw: unknown): Record<string, number> {
  const readAt: Record<string, number> = {};
  const rawReadAt = (raw ?? {}) as Record<string, unknown>;
  for (const [uid, value] of Object.entries(rawReadAt)) {
    readAt[uid] = readMillis(value);
  }
  return readAt;
}

function toConversationRecord(id: string, data: Record<string, unknown>): ConversationRecord {
  const participantIds = Array.isArray(data.participantIds) ? data.participantIds.map(String) : [];
  return {
    id,
    participantIds: [participantIds[0] ?? "", participantIds[1] ?? ""],
    people: readPeople(data.people),
    lastMessageText: capText(data.lastMessageText, MAX_PREVIEW_LENGTH),
    lastMessageAtMs: readMillis(data.lastMessageAt),
    lastSenderId: String(data.lastSenderId ?? ""),
    readAtMsByUid: readReadAt(data.readAt),
    typingAtMsByUid: readReadAt(data.typing),
  };
}

// ===== MAIN FUNCTIONS =====

/**
 * Find the conversation between me and another student, creating it if this is the first message.
 * Only works when the two students have an accepted connection (enforced by firestore.rules).
 * @returns The conversation id
 */
export async function openConversationWith(me: ConnectionPersonSummary, other: ConnectionPersonSummary): Promise<string> {
  // 1. Same id for the pair no matter who opens it
  const conversationId = conversationIdFor(me.uid, other.uid);
  const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);

  // 2. Already exists → just use it
  const existingConversation = await getDoc(conversationRef);
  if (existingConversation.exists()) return conversationId;

  // 3. First time → create it with a small "who is this" card for each side
  await setDoc(conversationRef, {
    participantIds: sortPair(me.uid, other.uid),
    people: { [me.uid]: cleanPerson(me), [other.uid]: cleanPerson(other) },
    lastMessageText: "",
    lastMessageAt: serverTimestamp(),
    lastSenderId: "",
    readAt: {},
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return conversationId;
}

/**
 * Live inbox: every conversation this student is in, newest activity first.
 * @returns A function that stops listening
 */
export function watchMyConversations(
  userId: string,
  onChange: (conversations: ConversationRecord[]) => void,
  onError: () => void
): () => void {
  // vocab: array-contains = conversations whose participantIds list includes this uid
  const inboxQuery = query(collection(db, CONVERSATIONS_COLLECTION), where("participantIds", "array-contains", userId));
  return onSnapshot(
    inboxQuery,
    (snapshot) => {
      const conversations = snapshot.docs
        .map((conversationDoc) => toConversationRecord(conversationDoc.id, conversationDoc.data()))
        .sort((first, second) => second.lastMessageAtMs - first.lastMessageAtMs);
      onChange(conversations);
    },
    onError
  );
}

/**
 * Live messages for one conversation, oldest first.
 * @returns A function that stops listening
 */
export function watchConversationMessages(
  conversationId: string,
  onChange: (messages: DirectMessageRecord[]) => void,
  onError: () => void
): () => void {
  const messagesQuery = query(
    collection(db, CONVERSATIONS_COLLECTION, conversationId, MESSAGES_SUBCOLLECTION),
    orderBy("createdAt", "desc"),
    limit(MESSAGES_PAGE_SIZE)
  );
  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      const newestFirst = snapshot.docs.map((messageDoc) => {
        const data = messageDoc.data();
        return {
          id: messageDoc.id,
          senderId: String(data.senderId ?? ""),
          text: capText(data.text, MAX_MESSAGE_LENGTH),
          // A just-sent message has no server time yet; treat it as "now" so it shows at the bottom
          sentAtMs: readMillis(data.createdAt) || Date.now(),
          reactions: readReactions(data.reactions),
        };
      });
      onChange(newestFirst.reverse());
    },
    onError
  );
}

/**
 * Send one message and update the inbox preview.
 */
export async function sendDirectMessage(conversationId: string, senderId: string, text: string): Promise<void> {
  // 1. Refuse empty or oversized messages
  const cleanText = text.trim();
  if (!cleanText) return;
  if (cleanText.length > MAX_MESSAGE_LENGTH) {
    throw new Error(`Messages can be up to ${MAX_MESSAGE_LENGTH} characters.`);
  }

  // 2. Add the message
  await addDoc(collection(db, CONVERSATIONS_COLLECTION, conversationId, MESSAGES_SUBCOLLECTION), {
    senderId,
    text: cleanText,
    createdAt: serverTimestamp(),
  });

  // 3. Update the inbox preview (sender has obviously read it)
  await updateDoc(doc(db, CONVERSATIONS_COLLECTION, conversationId), {
    lastMessageText: cleanText.slice(0, MAX_PREVIEW_LENGTH),
    lastMessageAt: serverTimestamp(),
    lastSenderId: senderId,
    [`readAt.${senderId}`]: serverTimestamp(),
    // Sending ends "typing…"
    [`typing.${senderId}`]: deleteField(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Mark a conversation as read for this student (clears the unread dot).
 */
export async function markConversationRead(conversationId: string, userId: string): Promise<void> {
  await updateDoc(doc(db, CONVERSATIONS_COLLECTION, conversationId), {
    [`readAt.${userId}`]: serverTimestamp(),
  });
}

/**
 * True when the other student sent the latest message after this student last opened the chat.
 */
export function isConversationUnread(conversation: ConversationRecord, userId: string): boolean {
  if (!conversation.lastSenderId || conversation.lastSenderId === userId) return false;
  const lastReadMs = conversation.readAtMsByUid[userId] ?? 0;
  return conversation.lastMessageAtMs > lastReadMs;
}

/**
 * Tell the other student I'm typing (true) or stopped (false).
 * Callers throttle this so it's at most one write every few seconds.
 */
export async function setTypingStatus(conversationId: string, userId: string, isTyping: boolean): Promise<void> {
  await updateDoc(doc(db, CONVERSATIONS_COLLECTION, conversationId), {
    [`typing.${userId}`]: isTyping ? serverTimestamp() : deleteField(),
  });
}
