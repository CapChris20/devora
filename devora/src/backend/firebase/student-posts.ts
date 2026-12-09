// Student posts — the Posts tab on Campus Hub. Any Michigan student can post text and an optional picture;
// everyone can like a post once. Authors can delete their own posts.
// Collections:
//   /posts/{postId}                → { authorUid, author: {name, major, photoUrl}, text, imageUrl, likeCount, createdAt }
//   /posts/{postId}/likes/{uid}    → { likedAt }   (one per student, so a like can't be counted twice)
// Rules (firestore.rules → posts): author must be me, text 1–1000 characters, picture only from our Storage,
// likeCount may only move by one.

// ===== IMPORTS =====

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";

import { db } from "./start-firebase";
import type { PublicPersonCard } from "./my-public-card";

// ===== NAMED CONSTANTS =====

const POSTS_COLLECTION = "posts";
const LIKES_SUBCOLLECTION = "likes";
// Manipulate here: longest post (must match firestore.rules)
export const MAX_POST_LENGTH = 1000;
// How many recent posts the tab shows
const POSTS_PAGE_SIZE = 50;
const STORAGE_IMAGE_URL_PREFIX = "https://firebasestorage.googleapis.com/";
const MAX_IMAGE_URL_LENGTH = 1000;

// ===== TYPES =====

export type StudentPost = {
  id: string;
  authorUid: string;
  authorName: string;
  authorMajor: string;
  authorPhotoUrl: string;
  text: string;
  imageUrl: string | null;
  likeCount: number;
  createdAtMs: number;
};

// ===== HELPER FUNCTIONS =====

function readText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function readMillis(value: unknown): number {
  const timestamp = value as { toMillis?: () => number } | null;
  if (timestamp && typeof timestamp.toMillis === "function") return timestamp.toMillis();
  return Date.now();
}

function readStorageImageUrl(value: unknown): string | null {
  const url = readText(value);
  const isOurStorage = url.startsWith(STORAGE_IMAGE_URL_PREFIX) && url.length <= MAX_IMAGE_URL_LENGTH;
  return isOurStorage ? url : null;
}

function likeDoc(postId: string, userId: string) {
  return doc(db, POSTS_COLLECTION, postId, LIKES_SUBCOLLECTION, userId);
}

// ===== MAIN FUNCTIONS =====

/**
 * Live list of the newest posts, newest first.
 * @returns A function that stops listening
 */
export function watchStudentPosts(onChange: (posts: StudentPost[]) => void, onError: () => void): () => void {
  const newestPostsQuery = query(collection(db, POSTS_COLLECTION), orderBy("createdAt", "desc"), limit(POSTS_PAGE_SIZE));
  return onSnapshot(
    newestPostsQuery,
    (snapshot) => {
      const posts = snapshot.docs.map((postDoc) => {
        const data = postDoc.data();
        const author = (data.author ?? {}) as Record<string, unknown>;
        return {
          id: postDoc.id,
          authorUid: readText(data.authorUid),
          authorName: readText(author.name) || "Classmate",
          authorMajor: readText(author.major),
          authorPhotoUrl: readText(author.photoUrl),
          text: readText(data.text),
          imageUrl: readStorageImageUrl(data.imageUrl),
          likeCount: typeof data.likeCount === "number" ? Math.max(0, data.likeCount) : 0,
          createdAtMs: readMillis(data.createdAt),
        };
      });
      onChange(posts);
    },
    onError
  );
}

/**
 * Publish a post as the signed-in student.
 */
export async function publishStudentPost(author: PublicPersonCard, text: string, imageUrl: string): Promise<void> {
  const cleanedText = text.trim().slice(0, MAX_POST_LENGTH);
  if (!cleanedText) throw new Error("Write something first.");

  await addDoc(collection(db, POSTS_COLLECTION), {
    authorUid: author.uid,
    author: { name: author.name, major: author.major, photoUrl: author.photoUrl },
    text: cleanedText,
    imageUrl: readStorageImageUrl(imageUrl),
    likeCount: 0,
    createdAt: serverTimestamp(),
  });
}

/**
 * Delete one of my posts.
 */
export async function deleteStudentPost(postId: string): Promise<void> {
  await deleteDoc(doc(db, POSTS_COLLECTION, postId));
}

/**
 * Have I liked this post?
 */
export async function didILikePost(postId: string, userId: string): Promise<boolean> {
  const likeSnapshot = await getDoc(likeDoc(postId, userId)).catch(() => null);
  return Boolean(likeSnapshot?.exists());
}

/**
 * Like or unlike a post. The like doc and the counter change together (rules check both).
 */
export async function setPostLiked(postId: string, userId: string, isLiked: boolean): Promise<void> {
  const likeAndCountBatch = writeBatch(db);
  if (isLiked) {
    likeAndCountBatch.set(likeDoc(postId, userId), { likedAt: serverTimestamp() });
    likeAndCountBatch.update(doc(db, POSTS_COLLECTION, postId), { likeCount: increment(1) });
  } else {
    likeAndCountBatch.delete(likeDoc(postId, userId));
    likeAndCountBatch.update(doc(db, POSTS_COLLECTION, postId), { likeCount: increment(-1) });
  }
  await likeAndCountBatch.commit();
}
