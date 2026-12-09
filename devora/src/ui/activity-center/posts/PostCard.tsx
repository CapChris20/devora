// One student post: face + name + major, the text, an optional picture, a heart (like) and Delete for the author.
// Double-click the picture or text to like it (with a GSAP heart pop). Styles: posts.css (sp- classes).

"use client";

// ===== IMPORTS =====

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Heart, Trash2 } from "lucide-react";

import { didILikePost, setPostLiked, type StudentPost } from "@/backend/firebase/student-posts";
import PersonFace from "@/ui/shared/people/PersonFace";

// ===== NAMED CONSTANTS =====

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

// ===== HELPER FUNCTIONS =====

// "now", "5m", "3h", "2d", then "Dec 3"
export function formatTimeAgo(createdAtMs: number): string {
  const ageMs = Date.now() - createdAtMs;
  if (ageMs < MINUTE_MS) return "now";
  if (ageMs < HOUR_MS) return `${Math.floor(ageMs / MINUTE_MS)}m`;
  if (ageMs < DAY_MS) return `${Math.floor(ageMs / HOUR_MS)}h`;
  if (ageMs < 7 * DAY_MS) return `${Math.floor(ageMs / DAY_MS)}d`;
  return new Date(createdAtMs).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// ===== MAIN COMPONENT =====

export default function PostCard({
  post,
  myUid,
  onDelete,
}: {
  post: StudentPost;
  myUid: string;
  onDelete: (postId: string) => void;
}) {
  const [isLiked, setIsLiked] = useState(false);
  const [isSavingLike, setIsSavingLike] = useState(false);
  const heartRef = useRef<HTMLSpanElement>(null);
  const isMine = post.authorUid === myUid;

  // 1. Did I already like it?
  useEffect(() => {
    if (!myUid) return;
    let isStillShown = true;
    void didILikePost(post.id, myUid).then((liked) => {
      if (isStillShown) setIsLiked(liked);
    });
    return () => {
      isStillShown = false;
    };
  }, [post.id, myUid]);

  // 2. Heart pops when liked
  const popHeart = () => {
    if (!heartRef.current || prefersReducedMotion()) return;
    gsap.fromTo(heartRef.current, { scale: 0.4, rotation: -18 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(3)" });
  };

  // 3. Like / unlike (the counter updates live from Firestore)
  const toggleLike = async () => {
    if (!myUid || isSavingLike) return;
    const willLike = !isLiked;
    setIsLiked(willLike);
    setIsSavingLike(true);
    if (willLike) popHeart();
    try {
      await setPostLiked(post.id, myUid, willLike);
    } catch {
      setIsLiked(!willLike);
    } finally {
      setIsSavingLike(false);
    }
  };

  // Double-click likes (never unlikes), like Instagram
  const likeOnDoubleClick = () => {
    if (!isLiked) void toggleLike();
  };

  return (
    <article className="sp-card">
      {/* 4. Who posted */}
      <header className="sp-card-head">
        <PersonFace name={post.authorName} photoUrl={post.authorPhotoUrl} uid={post.authorUid} size="md" showOnlineDot />
        <div className="sp-card-who">
          <p className="sp-card-name">{post.authorName}</p>
          <p className="sp-card-meta">
            {post.authorMajor ? `${post.authorMajor} · ` : ""}
            {formatTimeAgo(post.createdAtMs)}
          </p>
        </div>
        {isMine ? (
          <button type="button" className="sp-icon-btn" aria-label="Delete post" onClick={() => onDelete(post.id)}>
            <Trash2 size={17} />
          </button>
        ) : null}
      </header>

      {/* 5. What they said, and their picture */}
      <p className="sp-card-text" onDoubleClick={likeOnDoubleClick}>{post.text}</p>
      {post.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="sp-card-image" src={post.imageUrl} alt={`Picture from ${post.authorName}`} loading="lazy" onDoubleClick={likeOnDoubleClick} />
      ) : null}

      {/* 6. Like */}
      <footer className="sp-card-foot">
        <button
          type="button"
          className={`sp-like ${isLiked ? "is-liked" : ""}`}
          aria-pressed={isLiked}
          aria-label={isLiked ? "Unlike" : "Like"}
          onClick={() => void toggleLike()}
        >
          <span ref={heartRef} className="sp-like-heart"><Heart size={18} fill={isLiked ? "currentColor" : "none"} /></span>
          <span>{post.likeCount}</span>
        </button>
      </footer>
    </article>
  );
}
