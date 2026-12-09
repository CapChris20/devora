// "Club board" at the top of the Clubs tab: newest events, promos and updates from every club,
// plus the officer buttons — "Register your club" for everyone, "New post" once you run a club.
// Styles: club-hub.css (ch- classes).

"use client";

// ===== IMPORTS =====

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { Megaphone, PenSquare } from "lucide-react";

import { auth } from "@/backend/firebase/start-firebase";
import { deleteClubFeedPost, watchLatestClubPosts } from "@/backend/firebase/club-posts";
import { fetchClubsIManage } from "@/backend/firebase/club-registration";
import type { Club, ClubFeedPost, ClubPostKind } from "@/types/clubs";
import { NB_FONT_CLASS_NAME } from "@/ui/shared/design-law/nb-fonts";
import ClubFormModal from "./ClubFormModal";
import StaggerList from "@/ui/shared/motion/StaggerList";
import ClubPostCard from "./ClubPostCard";
import ClubPostComposer from "./ClubPostComposer";
import "./club-hub.css";

// ===== NAMED CONSTANTS =====

const CLUB_PAGE_PATH = "/activity-center/clubs";
const LOGIN_PATH = "/auth/login";
const KIND_FILTERS: Array<{ key: ClubPostKind | "all"; label: string }> = [
  { key: "all", label: "Everything" },
  { key: "event", label: "Events" },
  { key: "promo", label: "Promos" },
  { key: "update", label: "Updates" },
];

// ===== TYPES =====

type ManagedClub = Pick<Club, "id" | "name" | "shortName">;
type OpenModal = "none" | "register" | "compose";

type ClubPostsBoardProps = {
  directoryClubs: Club[];
  // Called after a club is claimed/registered so the directory reloads
  onClubsChanged: () => void;
};

// ===== MAIN COMPONENT =====

export default function ClubPostsBoard({ directoryClubs, onClubsChanged }: ClubPostsBoardProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [managedClubs, setManagedClubs] = useState<ManagedClub[]>([]);
  const [posts, setPosts] = useState<ClubFeedPost[]>([]);
  const [kindFilter, setKindFilter] = useState<ClubPostKind | "all">("all");
  const [openModal, setOpenModal] = useState<OpenModal>("none");

  const loadManagedClubs = useCallback(async (uid: string) => {
    try {
      setManagedClubs(await fetchClubsIManage(uid));
    } catch {
      setManagedClubs([]);
    }
  }, []);

  // 1. Who's signed in + which clubs they run
  useEffect(() => {
    return onAuthStateChanged(auth, (signedInUser) => {
      setUser(signedInUser);
      if (signedInUser) void loadManagedClubs(signedInUser.uid);
      else setManagedClubs([]);
    });
  }, [loadManagedClubs]);

  // 2. Live newest posts (signed-in Michigan students only — the rules hide them otherwise)
  useEffect(() => {
    if (!user) {
      setPosts([]);
      return;
    }
    return watchLatestClubPosts(setPosts, () => setPosts([]));
  }, [user]);

  const visiblePosts = kindFilter === "all" ? posts : posts.filter((post) => post.kind === kindFilter);
  const managedClubIds = new Set(managedClubs.map((club) => club.id));
  const runsAClub = managedClubs.length > 0;

  const openRegister = () => {
    if (!user) {
      router.push(LOGIN_PATH);
      return;
    }
    setOpenModal("register");
  };

  // 3. After registering: reload, then go to the club's page so they can post right away
  const finishRegistering = (clubId: string) => {
    setOpenModal("none");
    onClubsChanged();
    router.push(`${CLUB_PAGE_PATH}/${encodeURIComponent(clubId)}`);
  };

  const deletePost = async (postId: string) => {
    if (!window.confirm("Delete this post for everyone?")) return;
    await deleteClubFeedPost(postId).catch(() => {});
  };

  const canDeletePost = (post: ClubFeedPost): boolean =>
    Boolean(user) && (post.authorUid === user?.uid || managedClubIds.has(post.clubId));

  return (
    <section className={`ch-root mb-12 ${NB_FONT_CLASS_NAME}`} aria-label="Club board">
      {/* 4. Heading + officer buttons */}
      <div className="ch-board-head">
        <div>
          <span className="ch-sticker"><Megaphone size={14} aria-hidden="true" /> Club board</span>
          <h2 className="ch-title">What clubs are up to</h2>
          <p className="ch-muted">Events, promos and updates straight from club officers.</p>
        </div>
        <div className="ch-board-actions">
          <button type="button" className="ch-btn" onClick={openRegister}>Register your club</button>
          {runsAClub ? (
            <button type="button" className="ch-btn ch-btn-primary" onClick={() => setOpenModal("compose")}>
              <PenSquare size={16} aria-hidden="true" /> New post
            </button>
          ) : null}
        </div>
      </div>

      {/* 5. Kind filter */}
      {posts.length > 0 ? (
        <div className="ch-pills mb-5" role="group" aria-label="Filter club posts">
          {KIND_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              aria-pressed={kindFilter === filter.key}
              className={`ch-pill ${kindFilter === filter.key ? "is-selected" : ""}`}
              onClick={() => setKindFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      ) : null}

      {/* 6. Posts, or an empty state that tells officers what to do */}
      {visiblePosts.length > 0 ? (
        <StaggerList className="ch-posts" itemSelector=".ch-post" itemCount={posts.length}>
          {visiblePosts.map((post) => (
            <ClubPostCard key={post.id} post={post} onDelete={canDeletePost(post) ? (postId) => void deletePost(postId) : undefined} />
          ))}
        </StaggerList>
      ) : (
        <div className="ch-empty">
          <h3 className="ch-title">{posts.length > 0 ? "Nothing in this filter yet" : "No club posts yet"}</h3>
          <p className="ch-muted">
            {runsAClub
              ? "Be the first — post your next meeting or a recruiting promo."
              : "Run a club? Register it and your events and promos show up here for every student."}
          </p>
        </div>
      )}

      {/* 7. Pop-ups */}
      {openModal === "register" && user ? (
        <ClubFormModal
          directoryClubs={directoryClubs}
          uid={user.uid}
          onClose={() => setOpenModal("none")}
          onSaved={finishRegistering}
        />
      ) : null}
      {openModal === "compose" ? (
        <ClubPostComposer
          managedClubs={managedClubs}
          onClose={() => setOpenModal("none")}
          onPosted={() => setOpenModal("none")}
        />
      ) : null}
    </section>
  );
}
