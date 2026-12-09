// "Who's online" dots. While Devora is open, each student pings /presence/{uid} → { lastActiveAt } every couple of minutes,
// unless they turned off Settings → "Show online status" (then the doc is removed).
// Classmates see a green dot when the last ping is recent. Rules: any Michigan student reads; only the owner writes.

// ===== IMPORTS =====

import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

import { db } from "./start-firebase";

// ===== NAMED CONSTANTS =====

const PRESENCE_COLLECTION = "presence";
// Manipulate here: how often the app pings, and how recent a ping counts as "online"
export const PRESENCE_PING_EVERY_MS = 2 * 60 * 1000;
const ONLINE_WINDOW_MS = 5 * 60 * 1000;
// Don't re-read the same classmate's dot more than once a minute
const STATUS_CACHE_MS = 60 * 1000;

const onlineStatusCache = new Map<string, { isOnline: boolean; checkedAtMs: number }>();

// ===== MAIN FUNCTIONS =====

/**
 * Say "I'm here" (or remove my dot when I hide my online status).
 */
export async function pingMyPresence(userId: string, isSharingOnlineStatus: boolean): Promise<void> {
  const myPresenceDoc = doc(db, PRESENCE_COLLECTION, userId);
  if (!isSharingOnlineStatus) {
    await deleteDoc(myPresenceDoc);
    return;
  }
  await setDoc(myPresenceDoc, { lastActiveAt: serverTimestamp() });
}

/**
 * Is this classmate online right now? (Cached for a minute.)
 */
export async function isStudentOnline(userId: string): Promise<boolean> {
  const cachedStatus = onlineStatusCache.get(userId);
  const cacheIsFresh = cachedStatus && Date.now() - cachedStatus.checkedAtMs < STATUS_CACHE_MS;
  if (cachedStatus && cacheIsFresh) return cachedStatus.isOnline;

  const presenceSnapshot = await getDoc(doc(db, PRESENCE_COLLECTION, userId)).catch(() => null);
  const lastActiveAt = presenceSnapshot?.get("lastActiveAt") as { toMillis?: () => number } | undefined;
  const lastActiveMs = typeof lastActiveAt?.toMillis === "function" ? lastActiveAt.toMillis() : 0;
  const isOnline = lastActiveMs > 0 && Date.now() - lastActiveMs < ONLINE_WINDOW_MS;
  onlineStatusCache.set(userId, { isOnline, checkedAtMs: Date.now() });
  return isOnline;
}
