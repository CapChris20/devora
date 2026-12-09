// "My week" — the events a student saved, kept on their account so every device shows the same list.
// Collection: /users/{uid}/savedEvents/{eventId} → { eventId, savedAt }. Owner only (firestore.rules).
// Older builds kept saved events only in this browser's localStorage; copyLocalSavedEventsToAccount moves them over once.

// ===== IMPORTS =====

import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";

import { db } from "./start-firebase";

// ===== NAMED CONSTANTS =====

const USERS_COLLECTION = "users";
const SAVED_EVENTS_SUBCOLLECTION = "savedEvents";
// The browser key older builds used (still written as an offline backup)
export const LOCAL_SAVED_EVENTS_KEY = "devora_saved_events";
const MAX_EVENT_ID_LENGTH = 200;

export type SavedEventIds = Record<string, boolean>;

// ===== HELPER FUNCTIONS =====

function isUsableEventId(eventId: string): boolean {
  return eventId.length > 0 && eventId.length <= MAX_EVENT_ID_LENGTH && !eventId.includes("/");
}

function savedEventDoc(userId: string, eventId: string) {
  return doc(db, USERS_COLLECTION, userId, SAVED_EVENTS_SUBCOLLECTION, eventId);
}

// ===== MAIN FUNCTIONS =====

/**
 * Save or unsave one event on the student's account.
 */
export async function setEventSavedOnAccount(userId: string, eventId: string, isSaved: boolean): Promise<void> {
  if (!userId || !isUsableEventId(eventId)) return;
  if (!isSaved) {
    await deleteDoc(savedEventDoc(userId, eventId));
    return;
  }
  await setDoc(savedEventDoc(userId, eventId), { eventId, savedAt: serverTimestamp() });
}

/**
 * Listen to the student's saved events. Calls back with { eventId: true } for each one.
 * @returns A function that stops listening
 */
export function watchSavedEventIds(userId: string, onChange: (savedEventIds: SavedEventIds) => void): () => void {
  const savedEventsFolder = collection(db, USERS_COLLECTION, userId, SAVED_EVENTS_SUBCOLLECTION);
  return onSnapshot(
    savedEventsFolder,
    (snapshot) => {
      const savedEventIds: SavedEventIds = {};
      snapshot.docs.forEach((savedEvent) => {
        savedEventIds[savedEvent.id] = true;
      });
      onChange(savedEventIds);
    },
    () => undefined
  );
}

/**
 * One-time move: events saved in this browser before accounts synced get copied onto the account.
 */
export async function copyLocalSavedEventsToAccount(userId: string, localSavedEventIds: SavedEventIds): Promise<void> {
  const eventIdsToCopy = Object.keys(localSavedEventIds).filter((eventId) => localSavedEventIds[eventId]);
  await Promise.all(eventIdsToCopy.map((eventId) => setEventSavedOnAccount(userId, eventId, true).catch(() => undefined)));
}
