// Campus Hub → Posts. Students post text (and a picture); everyone sees and likes them.
// Two views: "Everyone" (all student posts) and "For you" (student posts mixed with posts from clubs you follow).
// Empty state invites the first post. Styles: posts.css (sp- classes) inside a .ch-root for colours.

"use client";

// ===== IMPORTS =====

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { ImagePlus, Send, X } from "lucide-react";

import { auth } from "@/backend/firebase/start-firebase";
import { readMyPublicCard } from "@/backend/firebase/my-public-card";
import {
  deleteStudentPost,
  publishStudentPost,
  watchStudentPosts,
  MAX_POST_LENGTH,
  type StudentPost,
} from "@/backend/firebase/student-posts";
import { uploadClubPostImage } from "@/backend/firebase/storage-upload";
import { watchLatestClubPosts } from "@/backend/firebase/club-posts";
import { fetchUserFollowedClubIds } from "@/backend/firebase/clubs";
import type { ClubFeedPost } from "@/types/clubs";
import { NB_FONT_CLASS_NAME } from "@/ui/shared/design-law/nb-fonts";
import StaggerList from "@/ui/shared/motion/StaggerList";
import ClubPostCard from "../clubs/ClubPostCard";
import HubTabHeader from "../shared/HubTabHeader";
import PostCard from "./PostCard";
import "../clubs/club-hub.css";
import "./posts.css";

// ===== NAMED CONSTANTS =====

const LOAD_ERROR_MESSAGE = "Couldn't load posts. Refresh to try again.";
const POST_ERROR_MESSAGE = "That didn't post. Check your connection and try again.";

type FeedView = "everyone" | "for-you";

// One row in the mixed "For you" list
type FeedItem =
  | { kind: "student"; sortMs: number; post: StudentPost }
  | { kind: "club"; sortMs: number; post: ClubFeedPost };

// ===== HELPER FUNCTIONS =====

function buildForYouList(studentPosts: StudentPost[], clubPosts: ClubFeedPost[], followedClubIds: string[]): FeedItem[] {
  const followedClubs = new Set(followedClubIds);
  const studentItems: FeedItem[] = studentPosts.map((post) => ({ kind: "student", sortMs: post.createdAtMs, post }));
  const clubItems: FeedItem[] = clubPosts
    .filter((post) => followedClubs.has(post.clubId))
    .map((post) => ({ kind: "club", sortMs: post.createdAt?.getTime() ?? 0, post }));
  return [...studentItems, ...clubItems].sort((first, second) => second.sortMs - first.sortMs);
}

// ===== MAIN COMPONENT =====

export default function PostsFeed() {
  const [myUid, setMyUid] = useState("");
  const [posts, setPosts] = useState<StudentPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [clubPosts, setClubPosts] = useState<ClubFeedPost[]>([]);
  const [followedClubIds, setFollowedClubIds] = useState<string[]>([]);
  const [view, setView] = useState<FeedView>("everyone");
  const [draft, setDraft] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const draftRef = useRef<HTMLTextAreaElement>(null);

  // 1. Who's signed in, and which clubs they follow
  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setMyUid(user?.uid ?? "");
      if (user) void fetchUserFollowedClubIds(user.uid).then(setFollowedClubIds).catch(() => undefined);
    });
  }, []);

  // 2. Live student posts + club posts (club posts only show under "For you")
  useEffect(() => {
    const stopStudentPosts = watchStudentPosts(
      (nextPosts) => {
        setPosts(nextPosts);
        setIsLoading(false);
      },
      () => {
        setErrorMessage(LOAD_ERROR_MESSAGE);
        setIsLoading(false);
      }
    );
    const stopClubPosts = watchLatestClubPosts(setClubPosts, () => undefined);
    return () => {
      stopStudentPosts();
      stopClubPosts();
    };
  }, []);

  // 3. Preview the picked picture
  useEffect(() => {
    if (!imageFile) {
      setImagePreviewUrl("");
      return;
    }
    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  const forYouItems = useMemo(() => buildForYouList(posts, clubPosts, followedClubIds), [posts, clubPosts, followedClubIds]);

  // 4. Publish
  const submitPost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const hasText = draft.trim().length > 0;
    if (!hasText || isPosting) return;
    setIsPosting(true);
    setErrorMessage("");
    try {
      const me = await readMyPublicCard();
      if (!me) throw new Error("Sign in to post.");
      const uploadedImageUrl = imageFile ? await uploadClubPostImage(me.uid, imageFile) : "";
      await publishStudentPost(me, draft, uploadedImageUrl);
      setDraft("");
      setImageFile(null);
    } catch (thrownValue) {
      const readableMessage = thrownValue instanceof Error && !thrownValue.message.includes("permission") ? thrownValue.message : POST_ERROR_MESSAGE;
      setErrorMessage(readableMessage);
    } finally {
      setIsPosting(false);
    }
  };

  const deletePost = async (postId: string) => {
    if (!window.confirm("Delete this post?")) return;
    await deleteStudentPost(postId).catch(() => setErrorMessage("Couldn't delete that post."));
  };

  const shownCount = view === "everyone" ? posts.length : forYouItems.length;
  const showEmptyState = !isLoading && shownCount === 0;

  return (
    <div className={`ch-root sp-root ${NB_FONT_CLASS_NAME}`}>
      <HubTabHeader
        eyebrow={`${posts.length} ${posts.length === 1 ? "post" : "posts"} from students`}
        title="Posts"
        description="Say what's up — wins, questions, study spots, lost & found. Every Michigan student on Devora sees it."
      />

      {/* 5. Composer */}
      <form className="sp-composer" onSubmit={(event) => void submitPost(event)}>
        <textarea
          ref={draftRef}
          className="sp-composer-field"
          value={draft}
          maxLength={MAX_POST_LENGTH}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="What's happening on campus?"
          aria-label="Write a post"
          rows={3}
        />
        {imagePreviewUrl ? (
          <div className="sp-composer-preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagePreviewUrl} alt="Your picture" />
            <button type="button" className="sp-icon-btn" aria-label="Remove picture" onClick={() => setImageFile(null)}>
              <X size={16} />
            </button>
          </div>
        ) : null}
        <div className="sp-composer-row">
          <label className="sp-icon-btn sp-attach" aria-label="Add a picture">
            <ImagePlus size={19} />
            <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} />
          </label>
          <span className="sp-count">{draft.length}/{MAX_POST_LENGTH}</span>
          <button type="submit" className="ch-btn ch-btn-primary ch-btn-small" disabled={!draft.trim() || isPosting}>
            <Send size={15} /> {isPosting ? "Posting…" : "Post"}
          </button>
        </div>
        {errorMessage ? <p className="ch-error" role="alert">{errorMessage}</p> : null}
      </form>

      {/* 6. Everyone / For you */}
      <div className="ch-pills sp-views" role="group" aria-label="Which posts">
        <button type="button" aria-pressed={view === "everyone"} className={`ch-pill ${view === "everyone" ? "is-selected" : ""}`} onClick={() => setView("everyone")}>
          Everyone
        </button>
        <button type="button" aria-pressed={view === "for-you"} className={`ch-pill ${view === "for-you" ? "is-selected" : ""}`} onClick={() => setView("for-you")}>
          For you
        </button>
      </div>

      {/* 7. Empty state */}
      {showEmptyState ? (
        <div className="sp-empty">
          <span className="ch-sticker">Fresh feed</span>
          <h3 className="sp-empty-title">{view === "everyone" ? "No posts yet" : "Nothing for you yet"}</h3>
          <p className="ch-muted">
            {view === "everyone"
              ? "Be the first. Say hi, share a win, or ask where the good study spots are."
              : "Follow a few clubs on the Clubs tab, or post something yourself — it all shows up here."}
          </p>
          <button type="button" className="ch-btn ch-btn-primary" onClick={() => draftRef.current?.focus()}>
            Write the first post
          </button>
        </div>
      ) : null}

      {/* 8. The feed */}
      {view === "everyone" ? (
        <StaggerList className="sp-list" itemSelector=".sp-card" itemCount={posts.length}>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} myUid={myUid} onDelete={(postId) => void deletePost(postId)} />
          ))}
        </StaggerList>
      ) : (
        <StaggerList className="sp-list" itemSelector=".sp-card, .ch-post" itemCount={forYouItems.length}>
          {forYouItems.map((item) =>
            item.kind === "student" ? (
              <PostCard key={`s-${item.post.id}`} post={item.post} myUid={myUid} onDelete={(postId) => void deletePost(postId)} />
            ) : (
              <ClubPostCard key={`c-${item.post.id}`} post={item.post} />
            )
          )}
        </StaggerList>
      )}
    </div>
  );
}
