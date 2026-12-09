// Group chat for a study group — only its members can read or send.
// Collection: /studyGroups/{groupId}/messages/{autoId} → { senderId, senderName, text, createdAt }.
// senderName is copied onto each message because members' full profiles are private.
// Rules (firestore.rules): sender must be in the group's members list; text 1–2000 characters.

// ===== IMPORTS =====

import {
  addDoc,
  collection,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./start-firebase";
import { readReactions, type MessageReactions } from "./message-reactions";

// ===== NAMED CONSTANTS =====

const STUDY_GROUPS_COLLECTION = "studyGroups";
const MESSAGES_SUBCOLLECTION = "messages";
// Manipulate here: longest group message (must match firestore.rules)
export const MAX_GROUP_MESSAGE_LENGTH = 2000;
const MAX_SENDER_NAME_LENGTH = 120;
// How many recent messages the chat loads
const GROUP_MESSAGES_PAGE_SIZE = 200;

// ===== TYPES =====

export type GroupMessageRecord = {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  sentAtMs: number;
  // { [uid]: "❤️" } — see message-reactions.ts
  reactions: MessageReactions;
};

// ===== HELPER FUNCTIONS =====

function readMillis(value: unknown): number {
  const timestamp = value as { toMillis?: () => number } | null;
  if (timestamp && typeof timestamp.toMillis === "function") return timestamp.toMillis();
  // A message I just sent has no server time yet — treat it as "now" so it sorts last
  return Date.now();
}

// ===== MAIN FUNCTIONS =====

/**
 * Live messages for one study group, oldest first.
 * @returns A function that stops listening
 */
export function watchGroupMessages(
  groupId: string,
  onChange: (messages: GroupMessageRecord[]) => void,
  onError: () => void
): () => void {
  const messagesQuery = query(
    collection(db, STUDY_GROUPS_COLLECTION, groupId, MESSAGES_SUBCOLLECTION),
    orderBy("createdAt", "asc"),
    limitToLast(GROUP_MESSAGES_PAGE_SIZE)
  );
  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      const messages = snapshot.docs.map((messageDoc) => {
        const data = messageDoc.data();
        return {
          id: messageDoc.id,
          senderId: String(data.senderId ?? ""),
          senderName: String(data.senderName ?? "Classmate"),
          text: String(data.text ?? ""),
          sentAtMs: readMillis(data.createdAt),
          reactions: readReactions(data.reactions),
        };
      });
      onChange(messages);
    },
    onError
  );
}

/**
 * Send one message to a study group's chat.
 */
export async function sendGroupMessage(groupId: string, senderId: string, senderName: string, text: string): Promise<void> {
  const cleanedText = text.trim().slice(0, MAX_GROUP_MESSAGE_LENGTH);
  if (!cleanedText) return;

  await addDoc(collection(db, STUDY_GROUPS_COLLECTION, groupId, MESSAGES_SUBCOLLECTION), {
    senderId,
    senderName: senderName.trim().slice(0, MAX_SENDER_NAME_LENGTH) || "Classmate",
    text: cleanedText,
    createdAt: serverTimestamp(),
  });
}
