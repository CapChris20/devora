// Michigan-only accounts — only @umich.edu and @umd.umich.edu emails may keep a Devora account.
// Flow: a new Firebase Auth account is created → check its email → delete it right away if it isn't Michigan.
// Why not beforeUserCreated / beforeUserSignedIn? Those "blocking" functions need Identity Platform (GCIP),
// and this project uses standard Firebase Auth, so they fail to deploy. firestore.rules (isUmichUser) still
// blocks every read/write from a non-Michigan account in the moment before it's removed.
// Keep domains aligned with the web app's ALLOWED_EMAIL_DOMAINS (src/backend/firebase/auth.ts).

import * as authFunctionsV1 from "firebase-functions/v1";

const UMICH_EMAIL_SUFFIX = "@umich.edu";
const UM_DEARBORN_EMAIL_SUFFIX = "@umd.umich.edu";

function isUmichEmail(email: string | undefined): boolean {
  const normalizedEmail = email?.trim().toLowerCase() ?? "";
  return normalizedEmail.endsWith(UMICH_EMAIL_SUFFIX) || normalizedEmail.endsWith(UM_DEARBORN_EMAIL_SUFFIX);
}

export const removeNonUmichAccount = authFunctionsV1.auth.user().onCreate(async (newUser) => {
  // 1. Michigan email → nothing to do
  if (isUmichEmail(newUser.email)) return;
  // 2. Anyone else → delete the account they just made
  logger.warn("Removing non-Michigan account", { uid: newUser.uid });
  await getAuth().deleteUser(newUser.uid);
});

// =====================================================================
// PUSH NOTIFICATIONS
// Sends phone/browser notifications (Firebase Cloud Messaging) when:
//   1. someone sends you a connection request
//   2. someone accepts your request
//   3. someone messages you
//   4. a club you follow posts an event, promo or update
//   6. someone posts in a study group chat you're in
//   5. (Devora team only) a student sends a Contact form message
// Device tokens live at users/{uid}/pushTokens/{token} (saved by the web app's
// push-notifications.ts). The web app's /devora-sw.js shows the notification.
// =====================================================================

import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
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
// Manipulate here: the Devora team inbox that gets a push for every Contact form message
// (keep in sync with BUSINESS_CONTACT_EMAIL in src/ui/legal/legal-document-copy.ts and firestore.rules)
const DEVORA_TEAM_EMAIL = "chrishin@umich.edu";
// Most followers one club post can alert at once (keeps a single post from fanning out forever)
const MAX_FOLLOWERS_PER_POST = 2000;
const CLUB_POST_KIND_LABELS: Record<string, string> = { event: "New event", promo: "Promo", update: "Update" };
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
// notifyEventInvites is the "Events & posts from clubs you follow" switch.
type PreferenceKey = "notifyMessages" | "notifyConnectionRequests" | "notifyEventInvites";

async function studentWantsThis(userId: string, preferenceKey: PreferenceKey): Promise<boolean> {
  const profileSnapshot = await getFirestore().doc(`users/${userId}`).get();
  const preferences = profileSnapshot.get("preferences") as Record<string, unknown> | undefined;
  return preferences?.[preferenceKey] !== false;
}

// Send one notification to every device a student turned notifications on for.
// preferenceKey null = always send (only used for the Devora team inbox).
async function sendToStudent(userId: string, preferenceKey: PreferenceKey | null, content: PushContent): Promise<void> {
  // 0. Respect their Settings switch
  if (preferenceKey && !(await studentWantsThis(userId, preferenceKey))) return;

  // 1. Keep a copy for the in-app notification bell (users/{uid}/notifications)
  await getFirestore()
    .collection(`users/${userId}/notifications`)
    .add({ title: content.title, body: content.body, link: content.link, read: false, createdAt: FieldValue.serverTimestamp() })
    .catch(() => undefined);

  // 1b. Their saved devices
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

// Everyone following a club. Follows live at users/{uid}/followedClubs/{clubId}
// (older follow docs have no fields, so we match on the document id).
async function findClubFollowerIds(clubId: string): Promise<string[]> {
  const everyFollow = await getFirestore().collectionGroup("followedClubs").select().get();
  const followerIds = everyFollow.docs
    .filter((followDoc) => followDoc.id === clubId)
    .map((followDoc) => followDoc.ref.parent.parent?.id ?? "")
    .filter(Boolean);
  return Array.from(new Set(followerIds)).slice(0, MAX_FOLLOWERS_PER_POST);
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

// 4. A club posted → tell everyone who follows it (not the officer who posted)
export const notifyFollowersOnClubPost = onDocumentCreated("clubPosts/{postId}", async (event) => {
  const post = event.data?.data();
  if (!post || typeof post.clubId !== "string") return;

  const followerIds = await findClubFollowerIds(post.clubId);
  const recipientIds = followerIds.filter((followerId) => followerId !== post.authorUid);
  const clubName = shorten(post.clubShortName || post.clubName, 60) || "A club you follow";
  const kindLabel = CLUB_POST_KIND_LABELS[String(post.kind)] ?? "Update";

  const content: PushContent = {
    title: `${clubName} · ${kindLabel}`,
    body: shorten(post.title, MAX_PREVIEW_LENGTH) || "Posted something new",
    link: `/activity-center/clubs/${encodeURIComponent(post.clubId)}`,
    tag: `club-post-${event.params.postId}`,
  };
  await Promise.all(recipientIds.map((recipientId) => sendToStudent(recipientId, "notifyEventInvites", content).catch(() => undefined)));
  logger.info("club post alerts", { clubId: post.clubId, followers: recipientIds.length });
});

// 5. Contact form message → push to the Devora team (they read it at /contact-page/inbox)
export const notifyTeamOnContactMessage = onDocumentCreated("contactMessages/{messageId}", async (event) => {
  const message = event.data?.data();
  if (!message) return;

  const teamAccount = await getAuth().getUserByEmail(DEVORA_TEAM_EMAIL).catch(() => null);
  if (!teamAccount) {
    logger.warn("contact alert skipped: team account has not signed in to Devora yet");
    return;
  }

  const senderName = shorten(message.name, 60) || shorten(message.email, 60) || "A student";
  await sendToStudent(teamAccount.uid, null, {
    title: `Contact: ${shorten(message.topic, 20) || "message"} from ${senderName}`,
    body: shorten(message.message, MAX_PREVIEW_LENGTH),
    link: "/contact-page/inbox",
    tag: `contact-${event.params.messageId}`,
  });
});

// 6. New study group chat message → tell the other members
export const notifyOnStudyGroupMessage = onDocumentCreated(
  "studyGroups/{groupId}/messages/{messageId}",
  async (event) => {
    const message = event.data?.data();
    if (!message || typeof message.senderId !== "string") return;

    const groupSnapshot = await getFirestore().doc(`studyGroups/${event.params.groupId}`).get();
    const group = groupSnapshot.data();
    const memberIds: unknown[] = Array.isArray(group?.members) ? group.members : [];
    const recipientIds = memberIds.filter((uid): uid is string => typeof uid === "string" && uid !== message.senderId);
    const groupName = shorten(group?.course, 30) || "Study group";

    const content: PushContent = {
      title: `${groupName} · ${shorten(message.senderName, 40) || "Classmate"}`,
      body: shorten(message.text, MAX_PREVIEW_LENGTH) || "Sent a message",
      link: `/activity-center/study-groups?chat=${encodeURIComponent(event.params.groupId)}`,
      tag: `group-${event.params.groupId}`,
    };
    await Promise.all(recipientIds.map((recipientId) => sendToStudent(recipientId, "notifyMessages", content).catch(() => undefined)));
  }
);
