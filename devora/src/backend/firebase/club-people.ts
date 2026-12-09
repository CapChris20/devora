// The people around a club: who's GOING to a club event, and who says they're a MEMBER of a club.
// Collections (each doc id = the student's uid, so nobody is counted twice):
//   /clubPosts/{postId}/going/{uid}   → { name, photoUrl, savedAt }
//   /clubs/{clubId}/members/{uid}     → { name, photoUrl, savedAt }
// Rules: any Michigan student reads; a student can only add or remove themselves.

// ===== IMPORTS =====

import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";

import { db } from "./start-firebase";
import type { PublicPersonCard } from "./my-public-card";

// ===== NAMED CONSTANTS =====

const CLUB_POSTS_COLLECTION = "clubPosts";
const CLUBS_COLLECTION = "clubs";
const GOING_SUBCOLLECTION = "going";
const MEMBERS_SUBCOLLECTION = "members";

// ===== TYPES =====

export type ClubPerson = {
  uid: string;
  name: string;
  photoUrl: string;
};

type PeopleFolder = { parentCollection: string; parentId: string; subcollection: string };

// ===== HELPER FUNCTIONS =====

function watchPeopleIn(folder: PeopleFolder, onChange: (people: ClubPerson[]) => void): () => void {
  const peopleCollection = collection(db, folder.parentCollection, folder.parentId, folder.subcollection);
  return onSnapshot(
    peopleCollection,
    (snapshot) => {
      const people = snapshot.docs.map((personDoc) => ({
        uid: personDoc.id,
        name: String(personDoc.get("name") ?? "Classmate"),
        photoUrl: String(personDoc.get("photoUrl") ?? ""),
      }));
      onChange(people);
    },
    () => onChange([])
  );
}

async function setPersonIn(folder: PeopleFolder, me: PublicPersonCard, isIn: boolean): Promise<void> {
  const myDoc = doc(db, folder.parentCollection, folder.parentId, folder.subcollection, me.uid);
  if (!isIn) {
    await deleteDoc(myDoc);
    return;
  }
  await setDoc(myDoc, { name: me.name, photoUrl: me.photoUrl, savedAt: serverTimestamp() });
}

// ===== MAIN FUNCTIONS =====

/** Live list of who's going to a club event post. */
export function watchEventGoing(postId: string, onChange: (people: ClubPerson[]) => void): () => void {
  return watchPeopleIn({ parentCollection: CLUB_POSTS_COLLECTION, parentId: postId, subcollection: GOING_SUBCOLLECTION }, onChange);
}

/** Mark me going / not going to a club event post. */
export function setMyEventGoing(postId: string, me: PublicPersonCard, isGoing: boolean): Promise<void> {
  return setPersonIn({ parentCollection: CLUB_POSTS_COLLECTION, parentId: postId, subcollection: GOING_SUBCOLLECTION }, me, isGoing);
}

/** Live list of a club's members. */
export function watchClubMembers(clubId: string, onChange: (people: ClubPerson[]) => void): () => void {
  return watchPeopleIn({ parentCollection: CLUBS_COLLECTION, parentId: clubId, subcollection: MEMBERS_SUBCOLLECTION }, onChange);
}

/** Say I'm a member of a club (or not any more). */
export function setMyClubMembership(clubId: string, me: PublicPersonCard, isMember: boolean): Promise<void> {
  return setPersonIn({ parentCollection: CLUBS_COLLECTION, parentId: clubId, subcollection: MEMBERS_SUBCOLLECTION }, me, isMember);
}
