// Public "is this account deactivated?" flag, so classmates' Connections and Messages can hide it.
// Collection: /accountStatus/{uid} → { isDeactivated, updatedAt }.
// Any Michigan student can read it; only the owner can write their own (firestore.rules).
// The full profile (users/{uid}) stays private, which is why this tiny public copy exists.

// ===== IMPORTS =====

import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

import { db } from "./start-firebase";

// ===== NAMED CONSTANTS =====

const ACCOUNT_STATUS_COLLECTION = "accountStatus";

// ===== MAIN FUNCTIONS =====

/**
 * Publish whether my account is deactivated.
 */
export async function publishMyAccountStatus(userId: string, isDeactivated: boolean): Promise<void> {
  await setDoc(doc(db, ACCOUNT_STATUS_COLLECTION, userId), { isDeactivated, updatedAt: serverTimestamp() });
}

/**
 * Which of these students have deactivated their account.
 * @returns A set of uids that are deactivated (missing status = active)
 */
export async function findDeactivatedAccounts(userIds: string[]): Promise<Set<string>> {
  const uniqueUserIds = Array.from(new Set(userIds.filter(Boolean)));
  const statusSnapshots = await Promise.all(
    uniqueUserIds.map((userId) => getDoc(doc(db, ACCOUNT_STATUS_COLLECTION, userId)).catch(() => null))
  );

  const deactivatedUserIds = new Set<string>();
  statusSnapshots.forEach((statusSnapshot, index) => {
    if (statusSnapshot?.get("isDeactivated") === true) deactivatedUserIds.add(uniqueUserIds[index]);
  });
  return deactivatedUserIds;
}

/**
 * Drop connection requests whose other student has deactivated.
 */
export async function hideRequestsWithDeactivatedPeople<RequestShape extends { fromUid: string; toUid: string }>(
  requests: RequestShape[],
  myUserId: string
): Promise<RequestShape[]> {
  const readOtherUid = (request: RequestShape) => (request.fromUid === myUserId ? request.toUid : request.fromUid);
  const deactivatedUserIds = await findDeactivatedAccounts(requests.map(readOtherUid));
  return requests.filter((request) => !deactivatedUserIds.has(readOtherUid(request)));
}

/**
 * Drop chats whose other student has deactivated.
 */
export async function hideConversationsWithDeactivatedPeople<ConversationShape extends { participantIds: string[] }>(
  conversations: ConversationShape[],
  myUserId: string
): Promise<ConversationShape[]> {
  const readOtherUid = (conversation: ConversationShape) =>
    conversation.participantIds.find((participantId) => participantId !== myUserId) ?? "";
  const deactivatedUserIds = await findDeactivatedAccounts(conversations.map(readOtherUid));
  return conversations.filter((conversation) => !deactivatedUserIds.has(readOtherUid(conversation)));
}
