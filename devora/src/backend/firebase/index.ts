// Re-exports every Firebase helper so the rest of the app can import from one file.

// ===== MAIN EXPORTS =====

export { app, auth, db, storage } from "./start-firebase";
export { getFirebaseAnalytics } from "./usage-tracking";
export { firebaseConfig } from "./env-keys";
export { getAuthErrorMessage } from "./auth-errors";
export {
  ALLOWED_EMAIL_DOMAIN,
  UMICH_ONLY_ERROR,
  isUmichEmail,
  signInWithGoogle,
  signOutUser,
  reauthenticateWithGoogle,
} from "./auth";
export {
  deactivateAccount,
  deleteOwnAccount,
  reactivateAccount,
} from "./account-lifecycle";
export { uploadProfilePhoto, uploadClubPostImage } from "./storage-upload";
export {
  findDeactivatedAccounts,
  hideConversationsWithDeactivatedPeople,
  hideRequestsWithDeactivatedPeople,
  publishMyAccountStatus,
} from "./account-status";
export {
  copyLocalSavedEventsToAccount,
  setEventSavedOnAccount,
  watchSavedEventIds,
  LOCAL_SAVED_EVENTS_KEY,
  type SavedEventIds,
} from "./saved-events";
export {
  sendContactMessage,
  deleteContactMessage,
  fetchContactInbox,
  isDevoraTeamEmail,
  CONTACT_TOPICS,
  DEVORA_TEAM_EMAIL,
  type ContactMessageRecord,
  MIN_CONTACT_MESSAGE_LENGTH,
  MAX_CONTACT_MESSAGE_LENGTH,
  type ContactTopic,
} from "./contact-messages";
export {
  readPushStatus,
  turnOffPushNotifications,
  turnOnPushNotifications,
  type PushStatus,
} from "./push-notifications";
export {
  answerConnectionRequest,
  listIncomingConnectionRequests,
  listOutgoingConnectionRequests,
  removeConnectionRequest,
  sendConnectionRequest,
  watchPendingIncomingCount,
  MAX_CONNECTION_NOTE_LENGTH,
  type ConnectionPersonSummary,
  type ConnectionRequestRecord,
  type ConnectionRequestStatus,
} from "./connection-requests";
export {
  conversationIdFor,
  isConversationUnread,
  markConversationRead,
  openConversationWith,
  sendDirectMessage,
  setTypingStatus,
  watchConversationMessages,
  watchMyConversations,
  MAX_MESSAGE_LENGTH,
  type ConversationPerson,
  type ConversationRecord,
  type DirectMessageRecord,
} from "./conversations";
export {
  getUserProfile,
  listPublicProfiles,
  saveOnboardingProfile,
  saveSignupProfile,
  updateAccountProfile,
  updateUserSettings,
  type AccountProfileUpdate,
  type MessagePolicy,
  type OnboardingPayload,
  type PublicProfileRecord,
  type SignupNames,
  type UserPreferences,
  type UserProfile,
  type UserSettingsUpdate,
  DEFAULT_USER_PREFERENCES,
  resolveUserPreferences,
} from "./user-profile";

export {
  sanitizeSafeHttpsUrl,
  sanitizeSocialProfileUrl,
  type SocialLinkKind,
} from "./safe-http-url";
