// Blocking Auth functions — only Michigan school emails may create or sign in.
// Flow: beforeUserCreated / beforeUserSignedIn → assert email domain → allow or deny.
// Deploy with Firebase Functions. Keep domains aligned with client isUmichEmail().

import { beforeUserCreated, beforeUserSignedIn } from "firebase-functions/v2/identity";
import { HttpsError } from "firebase-functions/v2/https";

const UMICH_EMAIL_SUFFIX = "@umich.edu";
const UM_DEARBORN_EMAIL_SUFFIX = "@umd.umich.edu";

function assertUmichEmail(email: string | undefined): void {
  const normalized = email?.trim().toLowerCase() ?? "";
  const isAllowed =
    normalized.endsWith(UMICH_EMAIL_SUFFIX) ||
    normalized.endsWith(UM_DEARBORN_EMAIL_SUFFIX);

  if (!isAllowed) {
    throw new HttpsError(
      "permission-denied",
      "Only University of Michigan (@umich.edu or @umd.umich.edu) email addresses are allowed."
    );
  }
}

export const blockNonUmichSignUp = beforeUserCreated((event) => {
  assertUmichEmail(event.data?.email);
});

export const blockNonUmichSignIn = beforeUserSignedIn((event) => {
  assertUmichEmail(event.data?.email);
});

// =====================================================================
// PUSH NOTIFICATIONS
// Sends phone/browser notifications (Firebase Cloud Messaging) when:
//   1. someone sends you a connection request
//   2. someone accepts your request
//   3. someone messages you
// Device tokens live at users/{uid}/pushTokens/{token} (saved by the web app's
// push-notifications.ts). The web app's /devora-sw.js shows the notification.
// =====================================================================

import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { logger } from "firebase-functions/v2";

initializeApp();

// ===== NAMED CONSTANTS =====

// Manipulate here: longest message preview shown in a notification
const MAX_PREVIEW_LENGTH = 120;
// How long FCM keeps trying to deliver to an offline phone (seconds)
const DELIVERY_WINDOW_SECONDS = "86400";
// FCM errors that mean "this device token is dead — delete it"
const DEAD_TOKEN_ERROR_CODES = new Set([
  "messaging/registration-token-not-registered",
  "messaging/invalid-registration-token",
]);

type PushContent = {
  title: string;
  body: string;
  // A same-site path such as /connections or /messages?with=uid
  link: string;
  // Same tag = the newer notification replaces the older one
  tag: string;
};

// ===== HELPER FUNCTIONS =====

function shorten(text: unknown, maxLength: number): string {
  const cleanText = typeof text === "string" ? text.trim() : "";
  if (cleanText.length <= maxLength) return cleanText;
  return `${cleanText.slice(0, maxLength - 1)}…`;
}

function readPersonName(person: unknown): string {
  const name = (person as { name?: unknown } | undefined)?.name;
  return shorten(name, 60) || "A CECS classmate";
}

// Settings → Notifications switches (users/{uid}.preferences). Missing = on.
type PreferenceKey = "notifyMessages" | "notifyConnectionRequests";

async function studentWantsThis(userId: string, preferenceKey: PreferenceKey): Promise<boolean> {
  const profileSnapshot = await getFirestore().doc(`users/${userId}`).get();
  const preferences = profileSnapshot.get("preferences") as Record<string, unknown> | undefined;
  return preferences?.[preferenceKey] !== false;
}

// Send one notification to every device a student turned notifications on for
async function sendToStudent(userId: string, preferenceKey: PreferenceKey, content: PushContent): Promise<void> {
  // 0. Respect their Settings switch
  if (!(await studentWantsThis(userId, preferenceKey))) return;

  // 1. Their saved devices
  const tokensSnapshot = await getFirestore().collection(`users/${userId}/pushTokens`).get();
  const tokens = tokensSnapshot.docs.map((tokenDoc) => tokenDoc.id);
  if (tokens.length === 0) return;

  // 2. Data-only message: the service worker builds the notification from these fields
  const response = await getMessaging().sendEachForMulticast({
    tokens,
    data: { title: content.title, body: content.body, link: content.link, tag: content.tag },
    webpush: { headers: { Urgency: "high", TTL: DELIVERY_WINDOW_SECONDS } },
  });

  // 3. Forget devices that uninstalled / revoked permission
  const deadTokenDeletes = response.responses
    .map((sendResult, index) => ({ sendResult, token: tokens[index] }))
    .filter(({ sendResult }) => !sendResult.success && DEAD_TOKEN_ERROR_CODES.has(sendResult.error?.code ?? ""))
    .map(({ token }) => getFirestore().doc(`users/${userId}/pushTokens/${token}`).delete());
  await Promise.all(deadTokenDeletes);

  logger.info("push sent", { userId, devices: tokens.length, failed: response.failureCount });
}

// ===== TRIGGERS =====

// 1. New connection request → tell the recipient
export const notifyOnConnectionRequest = onDocumentCreated("connectionRequests/{requestId}", async (event) => {
  const request = event.data?.data();
  if (!request || request.status !== "pending" || typeof request.toUid !== "string") return;

  const senderName = readPersonName(request.from);
  const note = shorten(request.note, MAX_PREVIEW_LENGTH);
  await sendToStudent(request.toUid, "notifyConnectionRequests", {
    title: "New connection request",
    body: note ? `${senderName}: “${note}”` : `${senderName} wants to connect on Devora`,
    link: "/connections",
    tag: `request-${event.params.requestId}`,
  });
});

// 2. Request accepted → tell the person who sent it
export const notifyOnConnectionAccepted = onDocumentUpdated("connectionRequests/{requestId}", async (event) => {
  const before = event.data?.before.data();
  const after = event.data?.after.data();
  const justAccepted = before?.status === "pending" && after?.status === "accepted";
  if (!after || !justAccepted || typeof after.fromUid !== "string") return;

  const accepterName = readPersonName(after.to);
  await sendToStudent(after.fromUid, "notifyConnectionRequests", {
    title: "Request accepted 🎉",
    body: `${accepterName} accepted your connection request. Say hi!`,
    link: `/messages?with=${encodeURIComponent(String(after.toUid))}`,
    tag: `accepted-${event.params.requestId}`,
  });
});

// 3. New chat message → tell the other person in the chat
export const notifyOnDirectMessage = onDocumentCreated(
  "conversations/{conversationId}/messages/{messageId}",
  async (event) => {
    const message = event.data?.data();
    if (!message || typeof message.senderId !== "string") return;

    const conversationSnapshot = await getFirestore().doc(`conversations/${event.params.conversationId}`).get();
    const conversation = conversationSnapshot.data();
    const participantIds: unknown[] = Array.isArray(conversation?.participantIds) ? conversation.participantIds : [];
    const recipientId = participantIds.find((uid) => uid !== message.senderId);
    if (typeof recipientId !== "string") return;

    const senderName = readPersonName(conversation?.people?.[message.senderId]);
    await sendToStudent(recipientId, "notifyMessages", {
      title: senderName,
      body: shorten(message.text, MAX_PREVIEW_LENGTH) || "Sent you a message",
      link: `/messages?with=${encodeURIComponent(message.senderId)}`,
      tag: `chat-${event.params.conversationId}`,
    });
  }
);
