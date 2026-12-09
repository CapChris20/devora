// Little achievement stickers on a student's profile pop-up, worked out from public data:
//   "Club admin"     — runs at least one club on Devora
//   "Poster"         — has posted on the Posts tab
//   "Study buddy"    — in 2+ study groups
// Each check is one small query; a failed check just means no badge.

// ===== IMPORTS =====

import { collection, getDocs, limit, query, where } from "firebase/firestore";

import { db } from "./start-firebase";

// ===== NAMED CONSTANTS =====

const STUDY_BUDDY_GROUP_COUNT = 2;

// ===== TYPES =====

export type StudentBadge = { key: string; label: string };

// ===== HELPER FUNCTIONS =====

async function countMatches(collectionName: string, fieldName: string, operator: "==" | "array-contains", value: string, maxCount: number): Promise<number> {
  try {
    const snapshot = await getDocs(query(collection(db, collectionName), where(fieldName, operator, value), limit(maxCount)));
    return snapshot.size;
  } catch {
    return 0;
  }
}

// ===== MAIN FUNCTIONS =====

/**
 * Which badges this student has earned.
 */
export async function fetchStudentBadges(userId: string): Promise<StudentBadge[]> {
  const [clubsRun, postsMade, groupsJoined] = await Promise.all([
    countMatches("clubs", "managerUids", "array-contains", userId, 1),
    countMatches("posts", "authorUid", "==", userId, 1),
    countMatches("studyGroups", "members", "array-contains", userId, STUDY_BUDDY_GROUP_COUNT),
  ]);

  const badges: StudentBadge[] = [];
  if (clubsRun > 0) badges.push({ key: "club-admin", label: "Club admin" });
  if (postsMade > 0) badges.push({ key: "poster", label: "Poster" });
  if (groupsJoined >= STUDY_BUDDY_GROUP_COUNT) badges.push({ key: "study-buddy", label: "Study buddy" });
  return badges;
}
