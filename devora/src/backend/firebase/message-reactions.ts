// Emoji reactions on chat messages (DMs and study group chats).
// Each message keeps reactions: { [uid]: "❤️" }. firestore.rules only lets you change your own key.

// ===== IMPORTS =====

import { deleteField, doc, FieldPath, updateDoc } from "firebase/firestore";

import { db } from "./start-firebase";

// ===== NAMED CONSTANTS =====

export const HEART_REACTION = "❤️";
const MAX_REACTION_LENGTH = 8;
const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);

// ===== TYPES =====

// Who reacted with what, cleaned from Firestore
export type MessageReactions = Record<string, string>;

export type ChatKind = "conversation" | "study-group";

// ===== HELPER FUNCTIONS =====

function readMessagePath(chatKind: ChatKind, chatId: string, messageId: string): string[] {
  const parentCollection = chatKind === "conversation" ? "conversations" : "studyGroups";
  return [parentCollection, chatId, "messages", messageId];
}

// ===== MAIN FUNCTIONS =====

/**
 * Clean the raw reactions map from a message doc (drops odd keys and long values).
 */
export function readReactions(rawReactions: unknown): MessageReactions {
  const cleanReactions: MessageReactions = Object.create(null);
  const isMap = typeof rawReactions === "object" && rawReactions !== null;
  if (!isMap) return cleanReactions;
  Object.entries(rawReactions as Record<string, unknown>).forEach(([reactorUid, emoji]) => {
    const isUsable = !BLOCKED_KEYS.has(reactorUid) && typeof emoji === "string" && emoji.length <= MAX_REACTION_LENGTH;
    if (isUsable) cleanReactions[reactorUid] = emoji as string;
  });
  return cleanReactions;
}

/**
 * "❤️ 3" style summary: each emoji and how many people used it.
 */
export function countReactions(reactions: MessageReactions): Array<{ emoji: string; count: number }> {
  const countByEmoji = new Map<string, number>();
  Object.values(reactions).forEach((emoji) => countByEmoji.set(emoji, (countByEmoji.get(emoji) ?? 0) + 1));
  return Array.from(countByEmoji, ([emoji, count]) => ({ emoji, count }));
}

/**
 * Add my reaction, or take it off when I already reacted with the same emoji.
 */
export async function toggleMyReaction(
  chatKind: ChatKind,
  chatId: string,
  messageId: string,
  myUid: string,
  currentReactions: MessageReactions,
  emoji: string = HEART_REACTION
): Promise<void> {
  const messageRef = doc(db, readMessagePath(chatKind, chatId, messageId).join("/"));
  const myReactionKey = new FieldPath("reactions", myUid);
  const alreadyReactedWithThis = currentReactions[myUid] === emoji;
  if (alreadyReactedWithThis) {
    await updateDoc(messageRef, myReactionKey, deleteField());
    return;
  }
  await updateDoc(messageRef, myReactionKey, emoji);
}
