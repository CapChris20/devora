// Club posts — updates, events and promos that club officers publish.
// Collection: /clubPosts/{postId} (one flat collection so the Clubs tab can show the newest posts from every club).
// Only a club's managers can create posts (firestore.rules checks clubs/{clubId}.managerUids).
// Older posts in /clubs/{clubId}/posts still show on each club's page (see fetchClubPosts in clubs.ts).

// ===== IMPORTS =====

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

import { db } from "./start-firebase";
import { sanitizeSafeHttpsUrl } from "./safe-http-url";
import type { ClubFeedPost, ClubPostKind } from "@/types/clubs";

// ===== NAMED CONSTANTS =====

const CLUB_POSTS_COLLECTION = "clubPosts";
const CLUBS_COLLECTION = "clubs";

// Manipulate here: length caps (must match firestore.rules → clubPosts)
export const CLUB_POST_TITLE_MAX_LENGTH = 120;
export const CLUB_POST_TEXT_MAX_LENGTH = 2000;
export const CLUB_POST_LOCATION_MAX_LENGTH = 160;
export const CLUB_POST_TIME_MAX_LENGTH = 60;
const CLUB_POST_LINK_MAX_LENGTH = 300;
// Post pictures must come from our Firebase Storage bucket (must match firestore.rules)
const STORAGE_IMAGE_URL_PREFIX = "https://firebasestorage.googleapis.com/";
const CLUB_POST_IMAGE_URL_MAX_LENGTH = 1000;
const LATEST_POST_PREVIEW_LENGTH = 200;
// Manipulate here: how many posts the Clubs tab feed loads
const CLUBS_TAB_FEED_SIZE = 24;

export const CLUB_POST_KINDS: Array<{ key: ClubPostKind; label: string; hint: string }> = [
  { key: "event", label: "Event", hint: "Meeting, workshop, social — with a date and place" },
  { key: "promo", label: "Promo", hint: "Recruiting, merch, sign-ups, sponsors" },
  { key: "update", label: "Update", hint: "Quick news for followers" },
];

// ===== TYPES =====

export type ClubPostInput = {
  clubId: string;
  clubName: string;
  clubShortName: string;
  kind: ClubPostKind;
  title: string;
  text: string;
  link: string;
  // From uploadClubPostImage, or "" for no picture
  imageUrl: string;
  eventDate: string;
  eventTime: string;
  location: string;
  authorUid: string;
  authorName: string;
};

// ===== HELPER FUNCTIONS =====

function readTextOrNull(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

// Only pictures from our own Firebase Storage bucket are shown (must match firestore.rules)
function readStorageImageUrl(value: unknown): string | null {
  const safeUrl = sanitizeSafeHttpsUrl(typeof value === "string" ? value : "");
  if (!safeUrl.startsWith(STORAGE_IMAGE_URL_PREFIX)) return null;
  return safeUrl.length <= CLUB_POST_IMAGE_URL_MAX_LENGTH ? safeUrl : null;
}

function readKind(value: unknown): ClubPostKind {
  if (value === "event" || value === "promo") return value;
  return "update";
}

// Firestore doc -> ClubFeedPost (fills safe defaults for anything missing)
function toClubFeedPost(postDoc: QueryDocumentSnapshot<DocumentData>): ClubFeedPost {
  const data = postDoc.data();
  const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : null;
  return {
    id: postDoc.id,
    clubId: String(data.clubId ?? ""),
    clubName: String(data.clubName ?? ""),
    clubShortName: String(data.clubShortName ?? data.clubName ?? ""),
    kind: readKind(data.kind),
    title: String(data.title ?? ""),
    text: String(data.text ?? ""),
    link: sanitizeSafeHttpsUrl(data.link) || null,
    imageUrl: readStorageImageUrl(data.imageUrl),
    eventDate: readTextOrNull(data.eventDate),
    eventTime: readTextOrNull(data.eventTime),
    location: readTextOrNull(data.location),
    authorUid: String(data.authorUid ?? ""),
    authorName: String(data.authorName ?? "Club officer"),
    createdAt,
  };
}

function checkPostInput(input: ClubPostInput): void {
  if (!input.title.trim()) throw new Error("Give your post a title.");
  if (!input.text.trim()) throw new Error("Write a few words for your post.");
  if (input.kind === "event" && !input.eventDate) throw new Error("Events need a date.");
  if (input.kind === "event" && !input.location.trim()) throw new Error("Events need a place (room, building or Zoom).");
  if (input.link.trim() && !sanitizeSafeHttpsUrl(input.link)) throw new Error("The link has to be a normal https:// web address.");
}

// ===== MAIN FUNCTIONS =====

/**
 * Publish a club post and refresh the club's "latest post" preview.
 * @returns The new post's id
 */
export async function publishClubPost(input: ClubPostInput): Promise<string> {
  // 1. Check the form
  checkPostInput(input);
  const isEvent = input.kind === "event";
  const cleanedTitle = input.title.trim().slice(0, CLUB_POST_TITLE_MAX_LENGTH);
  const cleanedText = input.text.trim().slice(0, CLUB_POST_TEXT_MAX_LENGTH);

  // 2. Save the post (event-only fields are null on updates and promos)
  const postRef = await addDoc(collection(db, CLUB_POSTS_COLLECTION), {
    clubId: input.clubId,
    clubName: input.clubName.slice(0, 120),
    clubShortName: input.clubShortName.slice(0, 40),
    kind: input.kind,
    title: cleanedTitle,
    text: cleanedText,
    link: sanitizeSafeHttpsUrl(input.link).slice(0, CLUB_POST_LINK_MAX_LENGTH) || null,
    imageUrl: readStorageImageUrl(input.imageUrl),
    eventDate: isEvent ? input.eventDate : null,
    eventTime: isEvent ? input.eventTime.trim().slice(0, CLUB_POST_TIME_MAX_LENGTH) || null : null,
    location: isEvent ? input.location.trim().slice(0, CLUB_POST_LOCATION_MAX_LENGTH) : null,
    authorUid: input.authorUid,
    authorName: input.authorName.slice(0, 120),
    createdAt: serverTimestamp(),
  });

  // 3. Update the preview on the club card (best effort — the post is already saved)
  await updateDoc(doc(db, CLUBS_COLLECTION, input.clubId), {
    latestPost: {
      text: `${cleanedTitle} — ${cleanedText}`.slice(0, LATEST_POST_PREVIEW_LENGTH),
      authorName: input.clubShortName.slice(0, 40),
      timestamp: "Just now",
    },
  }).catch(() => {});

  return postRef.id;
}

/**
 * Live list of the newest posts from every club (Clubs tab).
 * @returns Unsubscribe function
 */
export function watchLatestClubPosts(
  onPosts: (posts: ClubFeedPost[]) => void,
  onError: (error: Error) => void
): () => void {
  const latestQuery = query(collection(db, CLUB_POSTS_COLLECTION), orderBy("createdAt", "desc"), limit(CLUBS_TAB_FEED_SIZE));
  return onSnapshot(
    latestQuery,
    (snapshot) => onPosts(snapshot.docs.map(toClubFeedPost)),
    (error) => onError(error)
  );
}

/**
 * Every post for one club, newest first (sorted here so no extra Firestore index is needed).
 */
export async function fetchPostsForClub(clubId: string): Promise<ClubFeedPost[]> {
  const clubQuery = query(collection(db, CLUB_POSTS_COLLECTION), where("clubId", "==", clubId));
  const snapshot = await getDocs(clubQuery);
  const posts = snapshot.docs.map(toClubFeedPost);
  return posts.sort((first, second) => (second.createdAt?.getTime() ?? 0) - (first.createdAt?.getTime() ?? 0));
}

/**
 * Delete a post (its author or any manager of the club).
 */
export async function deleteClubFeedPost(postId: string): Promise<void> {
  await deleteDoc(doc(db, CLUB_POSTS_COLLECTION, postId));
}
