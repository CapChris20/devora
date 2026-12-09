// The small "who is this" card (name, major, photo) copied onto things a student creates —
// posts, RSVPs, club member lists — because full profiles (users/{uid}) are private.

// ===== IMPORTS =====

import { auth } from "./start-firebase";
import { getUserProfile } from "./user-profile";

// ===== NAMED CONSTANTS =====

const MAX_CARD_TEXT_LENGTH = 120;
const MAX_PHOTO_URL_LENGTH = 1000;
const FALLBACK_NAME = "Classmate";

// ===== TYPES =====

export type PublicPersonCard = {
  uid: string;
  name: string;
  major: string;
  photoUrl: string;
};

// ===== MAIN FUNCTIONS =====

/**
 * The signed-in student's public card. Uses their profile, then their Google name, then "Classmate".
 */
export async function readMyPublicCard(): Promise<PublicPersonCard | null> {
  const currentUser = auth.currentUser;
  if (!currentUser) return null;

  const myProfile = await getUserProfile(currentUser.uid).catch(() => null);
  const typedName = `${myProfile?.firstName ?? ""} ${myProfile?.lastName ?? ""}`.trim();
  const bestName = myProfile?.displayName || typedName || currentUser.displayName || FALLBACK_NAME;
  return {
    uid: currentUser.uid,
    name: bestName.slice(0, MAX_CARD_TEXT_LENGTH),
    major: (myProfile?.major ?? "").slice(0, MAX_CARD_TEXT_LENGTH),
    photoUrl: (myProfile?.photoURL || currentUser.photoURL || "").slice(0, MAX_PHOTO_URL_LENGTH),
  };
}
