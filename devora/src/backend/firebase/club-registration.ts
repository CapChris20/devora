// Club registration — lets student officers put their club "on Devora" so they can post for it.
// Two ways in:
//   1. Claim a club that is already in the directory (first officer to claim it becomes its admin).
//      No proof needed, but they must type the club's official name exactly as the directory lists it
//      (full name or short name; case and punctuation don't matter) and give their own name and role.
//   2. Register a brand-new club that isn't listed yet
// Either way the student's uid goes into clubs/{clubId}.managerUids. Only managers can post or edit info.
// Rules (firestore.rules → clubs): a club can only be claimed while it has no managers, info has length caps,
// and links must be https. A wrong claim is fixed by the Devora team in the Firebase console.

// ===== IMPORTS =====

import {
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "./start-firebase";
import { sanitizeSafeHttpsUrl } from "./safe-http-url";
import type { Club, ClubCategory } from "@/types/clubs";

// ===== NAMED CONSTANTS =====

const CLUBS_COLLECTION = "clubs";

// Manipulate here: length caps (must match firestore.rules → clubInfoIsValid)
export const CLUB_NAME_MAX_LENGTH = 120;
export const CLUB_SHORT_NAME_MAX_LENGTH = 40;
export const CLUB_DESCRIPTION_MAX_LENGTH = 1500;
export const CLUB_MEETING_MAX_LENGTH = 160;
export const CLUB_LINK_MAX_LENGTH = 300;
export const CLUB_INSTAGRAM_MAX_LENGTH = 60;
const CLUB_ID_MAX_LENGTH = 60;

export const CLUB_CATEGORIES: ClubCategory[] = ["Professional", "Academic", "Social", "Competitive"];

// Manipulate here: officer name / role caps (must match firestore.rules → clubInfoIsValid)
export const OFFICER_NAME_MAX_LENGTH = 80;
export const OFFICER_ROLE_MAX_LENGTH = 40;
export const OFFICER_ROLE_SUGGESTIONS = ["President", "Vice President", "Treasurer", "Secretary", "Officer"];

const NAME_MISMATCH_MESSAGE =
  "That name doesn't match how this club is listed. Type the club's official name (or its short name) exactly as it appears.";
const MISSING_OFFICER_NAME_MESSAGE = "Add your name so students know who runs the club.";
const MISSING_OFFICER_ROLE_MESSAGE = "Add your role in the club (President, Treasurer…).";

const ALREADY_CLAIMED_MESSAGE =
  "Someone already runs this club on Devora. If that's wrong, tell us on the Contact page.";

// ===== TYPES =====

// What an officer fills in on the register / edit form
export type ClubInfoInput = {
  name: string;
  shortName: string;
  description: string;
  category: ClubCategory;
  meetingFrequency: string;
  link: string;
  instagram: string;
};

// Who is claiming / registering the club (shown on the club page as "Run by …")
export type ClubOfficerInput = {
  officerName: string;
  officerRole: string;
};

// ===== HELPER FUNCTIONS =====

// "Society of Women Engineers (SWE)" -> "societyofwomenengineersswe" so case, spaces and punctuation don't matter
function simplifyClubName(name: string): string {
  return name
    .slice(0, CLUB_NAME_MAX_LENGTH)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/^the\s+/, "")
    .replace(/[^a-z0-9]/g, "");
}

function checkOfficerInfo(officer: ClubOfficerInput): void {
  if (!officer.officerName.trim()) throw new Error(MISSING_OFFICER_NAME_MESSAGE);
  if (!officer.officerRole.trim()) throw new Error(MISSING_OFFICER_ROLE_MESSAGE);
}

function cleanOfficerInfo(officer: ClubOfficerInput): ClubOfficerInput {
  return {
    officerName: officer.officerName.trim().slice(0, OFFICER_NAME_MAX_LENGTH),
    officerRole: officer.officerRole.trim().slice(0, OFFICER_ROLE_MAX_LENGTH),
  };
}

// Trim every field, cap its length, and make the link safe (https only) — matches the rules' checks
function cleanClubInfo(input: ClubInfoInput) {
  const cleanedName = input.name.trim().slice(0, CLUB_NAME_MAX_LENGTH);
  const cleanedShortName = input.shortName.trim().slice(0, CLUB_SHORT_NAME_MAX_LENGTH) || cleanedName.slice(0, CLUB_SHORT_NAME_MAX_LENGTH);
  const safeLink = sanitizeSafeHttpsUrl(input.link).slice(0, CLUB_LINK_MAX_LENGTH);
  const cleanedInstagram = input.instagram.trim().replace(/^@/, "").slice(0, CLUB_INSTAGRAM_MAX_LENGTH);

  return {
    name: cleanedName,
    shortName: cleanedShortName,
    description: input.description.trim().slice(0, CLUB_DESCRIPTION_MAX_LENGTH),
    category: input.category,
    meetingFrequency: input.meetingFrequency.trim().slice(0, CLUB_MEETING_MAX_LENGTH),
    link: safeLink || null,
    instagram: cleanedInstagram || null,
  };
}

function checkClubInfo(input: ClubInfoInput): void {
  if (input.name.trim().length < 2) throw new Error("Give your club a name.");
  if (input.description.trim().length < 20) throw new Error("Write at least a sentence about what your club does.");
  if (!CLUB_CATEGORIES.includes(input.category)) throw new Error("Pick a category.");
  if (input.link.trim() && !sanitizeSafeHttpsUrl(input.link)) throw new Error("The link has to be a normal https:// web address.");
}

// "Robotics Club!" -> "robotics-club"
function makeClubIdFromName(clubName: string): string {
  return clubName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, CLUB_ID_MAX_LENGTH);
}

// ===== MAIN FUNCTIONS =====

/**
 * Is this student one of the club's managers?
 */
export function isClubManager(club: Pick<Club, "managerUids"> | null, uid: string | null | undefined): boolean {
  if (!club || !uid) return false;
  return (club.managerUids ?? []).includes(uid);
}

/**
 * Is anyone running this club on Devora yet?
 */
export function isClubClaimed(club: Pick<Club, "managerUids"> | null): boolean {
  return (club?.managerUids ?? []).length > 0;
}

/**
 * Claim a club from the directory and update its info in the same step.
 * @param existingClub - The club as the app shows it (it may not have a Firestore doc yet)
 * @returns Nothing; throws when someone already manages it
 */
export async function claimExistingClub(
  existingClub: Club,
  uid: string,
  input: ClubInfoInput,
  officer: ClubOfficerInput,
  typedOfficialName: string
): Promise<void> {
  // 1. Check the form: the typed name must match the directory listing, and the officer must say who they are
  if (!doesTypedNameMatchClub(typedOfficialName, existingClub)) throw new Error(NAME_MISMATCH_MESSAGE);
  checkOfficerInfo(officer);
  checkClubInfo(input);
  const cleanedInfo = { ...cleanClubInfo(input), ...cleanOfficerInfo(officer) };
  const clubRef = doc(db, CLUBS_COLLECTION, existingClub.id);

  // 2. In one transaction: make sure nobody claimed it first, then write
  await runTransaction(db, async (transaction) => {
    const clubSnapshot = await transaction.get(clubRef);
    const claimFields = {
      ...cleanedInfo,
      managerUids: [uid],
      registeredBy: uid,
      registeredAt: serverTimestamp(),
    };

    // 2a. The club only lives in the built-in directory so far: create its doc
    if (!clubSnapshot.exists()) {
      transaction.set(clubRef, {
        ...claimFields,
        logoUrl: existingClub.logoUrl || null,
        followerCount: 0,
        memberCount: 0,
        latestPost: null,
        createdAt: serverTimestamp(),
      });
      return;
    }

    // 2b. The doc exists: only claim it when nobody runs it yet
    const currentManagers = clubSnapshot.data().managerUids;
    const hasManagers = Array.isArray(currentManagers) && currentManagers.length > 0;
    if (hasManagers) throw new Error(ALREADY_CLAIMED_MESSAGE);
    transaction.update(clubRef, claimFields);
  });
}

/**
 * Add a club that isn't in the directory yet. The student becomes its manager.
 * @returns The new club's id (for linking to its page)
 */
export async function registerNewClub(uid: string, input: ClubInfoInput, officer: ClubOfficerInput): Promise<string> {
  // 1. Check the form
  checkOfficerInfo(officer);
  checkClubInfo(input);
  const cleanedInfo = { ...cleanClubInfo(input), ...cleanOfficerInfo(officer) };

  // 2. Pick an id from the name; add a short random tail if that id is taken
  const baseClubId = makeClubIdFromName(cleanedInfo.name) || "club";
  const randomTail = crypto.randomUUID().slice(0, 6);

  // 3. Create it (the transaction makes sure we never overwrite another club)
  return runTransaction(db, async (transaction) => {
    const plainRef = doc(db, CLUBS_COLLECTION, baseClubId);
    const plainSnapshot = await transaction.get(plainRef);
    const clubId = plainSnapshot.exists() ? `${baseClubId}-${randomTail}` : baseClubId;

    transaction.set(doc(db, CLUBS_COLLECTION, clubId), {
      ...cleanedInfo,
      logoUrl: null,
      followerCount: 0,
      memberCount: 0,
      latestPost: null,
      managerUids: [uid],
      registeredBy: uid,
      registeredAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });
    return clubId;
  });
}

/**
 * Does what the officer typed match the club's listed full name or short name?
 * Case, spaces and punctuation are ignored ("acm" matches "ACM", "Society of Women Engineers" matches "society of women engineers").
 */
export function doesTypedNameMatchClub(typedName: string, club: Pick<Club, "name" | "shortName">): boolean {
  const simplifiedTypedName = simplifyClubName(typedName);
  if (!simplifiedTypedName) return false;
  const matchesFullName = simplifiedTypedName === simplifyClubName(club.name);
  const matchesShortName = simplifiedTypedName === simplifyClubName(club.shortName);
  return matchesFullName || matchesShortName;
}

/**
 * A manager edits their club's info.
 */
export async function updateClubInfo(clubId: string, input: ClubInfoInput): Promise<void> {
  checkClubInfo(input);
  await updateDoc(doc(db, CLUBS_COLLECTION, clubId), cleanClubInfo(input));
}

/**
 * Clubs this student runs (for the "New post" club picker).
 */
export async function fetchClubsIManage(uid: string): Promise<Array<Pick<Club, "id" | "name" | "shortName">>> {
  if (!uid) return [];
  const managedQuery = query(collection(db, CLUBS_COLLECTION), where("managerUids", "array-contains", uid));
  const snapshot = await getDocs(managedQuery);
  return snapshot.docs.map((clubDoc) => ({
    id: clubDoc.id,
    name: String(clubDoc.data().name ?? clubDoc.id),
    shortName: String(clubDoc.data().shortName ?? clubDoc.data().name ?? clubDoc.id),
  }));
}
