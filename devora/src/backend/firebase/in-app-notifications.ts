// The notification bell's list. Cloud Functions write one doc per alert (alongside the phone push):
//   /users/{uid}/notifications/{autoId} → { title, body, link, read, createdAt }
// Owner only (firestore.rules). The bell shows the newest 20 and marks them read when opened.

// ===== IMPORTS =====

import { collection, doc, limit, onSnapshot, orderBy, query, writeBatch } from "firebase/firestore";

import { db } from "./start-firebase";

// ===== NAMED CONSTANTS =====

const NOTIFICATIONS_PAGE_SIZE = 20;

// ===== TYPES =====

export type InAppNotification = {
  id: string;
  title: string;
  body: string;
  link: string;
  isRead: boolean;
  createdAtMs: number;
};

// ===== HELPER FUNCTIONS =====

// Only same-site paths ("/messages?with=…") are followed, never full web addresses
function readSafeLink(value: unknown): string {
  const link = typeof value === "string" ? value : "";
  const isSameSitePath = link.startsWith("/") && !link.startsWith("//");
  return isSameSitePath ? link : "/home";
}

// ===== MAIN FUNCTIONS =====

/**
 * Live list of my newest notifications.
 * @returns A function that stops listening
 */
export function watchMyNotifications(userId: string, onChange: (notifications: InAppNotification[]) => void): () => void {
  const newestQuery = query(collection(db, "users", userId, "notifications"), orderBy("createdAt", "desc"), limit(NOTIFICATIONS_PAGE_SIZE));
  return onSnapshot(
    newestQuery,
    (snapshot) => {
      const notifications = snapshot.docs.map((notificationDoc) => {
        const data = notificationDoc.data();
        const createdAt = data.createdAt as { toMillis?: () => number } | undefined;
        return {
          id: notificationDoc.id,
          title: String(data.title ?? ""),
          body: String(data.body ?? ""),
          link: readSafeLink(data.link),
          isRead: data.read === true,
          createdAtMs: typeof createdAt?.toMillis === "function" ? createdAt.toMillis() : 0,
        };
      });
      onChange(notifications);
    },
    () => onChange([])
  );
}

/**
 * Mark these notifications read.
 */
export async function markNotificationsRead(userId: string, notificationIds: string[]): Promise<void> {
  if (notificationIds.length === 0) return;
  const readBatch = writeBatch(db);
  notificationIds.forEach((notificationId) => {
    readBatch.update(doc(db, "users", userId, "notifications", notificationId), { read: true });
  });
  await readBatch.commit();
}
