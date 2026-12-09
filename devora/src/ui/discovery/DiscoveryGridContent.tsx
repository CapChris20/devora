// Discovery Grid Content per DISCOVERY_GRID.md.
// Toolbar (filters ghost button, search pill, tabular count, active chips)
// 3-column .dgrid (max 3 cols, 1fr rows), no-match state, empty state,
// animated filters drawer and profile peek. Connect saves a real request (connection-requests.ts).

"use client";

// ===== IMPORTS =====

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { onAuthStateChanged, type User } from "firebase/auth";
import { Search, SlidersHorizontal, X } from "lucide-react";

import {
  auth,
  getUserProfile,
  listIncomingConnectionRequests,
  listOutgoingConnectionRequests,
  listPublicProfiles,
  sendConnectionRequest,
  type UserProfile,
} from "@/backend/firebase";

import DiscoveryProfileCard from "./cards/DiscoveryProfileCard";
import DiscoveryProfilePeek from "./cards/DiscoveryProfilePeek";
import DiscoveryEmptyState from "./DiscoveryEmptyState";
import DiscoveryFilterSidebar from "./filters/DiscoveryFilterSidebar";
import {
  countActiveFilters,
  emptyFilterSelection,
  profilePassesSelectedSections,
  type FilterSectionId,
  type FilterSelection,
} from "./filter-options";
import { buildDiscoveryBrowseList } from "./map-discovery-profile";
import { MOCK_PROFILES, type DiscoveryProfile } from "./mock-profiles";

// ===== NAMED CONSTANTS =====

const LOGIN_PATH = "/auth/login";
const ONBOARDING_PATH = "/onboarding";
const TOAST_DURATION_MS = 3200;

// ===== TYPES =====

type OverlayPortalProps = {
  children: ReactNode;
};

// ===== HELPER FUNCTIONS =====

function OverlayPortal({ children }: OverlayPortalProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;
  return createPortal(children, document.body);
}

function matchesSearch(profile: DiscoveryProfile, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;
  const words = trimmed.split(/\s+/).filter(Boolean);
  const haystack = [
    profile.displayName,
    profile.major,
    profile.majorShort,
    profile.concentration,
    profile.classRank,
    ...(profile.courses || []),
    ...(profile.careerNiche || []),
    ...(profile.casualInterests || []),
    ...(profile.clubs || []),
    ...(profile.lookingFor || []),
    profile.bio,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return words.every((w) => haystack.includes(w));
}

function matchesFilters(profile: DiscoveryProfile, selected: FilterSelection): boolean {
  // vocab: profilePassesSelectedSections = loop every sidebar section that has pills on
  return profilePassesSelectedSections(profile, selected);
}

// "Same major", then shared interests and career paths — shown on each card as "✦ Same major · Hiking"
function findWhatWeShare(viewerProfile: UserProfile | null, profile: DiscoveryProfile): string[] {
  if (!viewerProfile) return [];
  const sharedThings: string[] = [];
  const sameMajor = Boolean(viewerProfile.major) && viewerProfile.major === profile.major;
  if (sameMajor) sharedThings.push("Same major");
  const myInterests = new Set([...(viewerProfile.casualInterests ?? []), ...(viewerProfile.careerNiche ?? [])]);
  const theirInterests = [...(profile.casualInterests ?? []), ...(profile.careerNiche ?? [])];
  theirInterests.filter((interest) => myInterests.has(interest)).forEach((interest) => sharedThings.push(interest));
  return Array.from(new Set(sharedThings));
}

// ===== MAIN COMPONENT =====

export default function DiscoveryGridContent() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  // Search with 120ms debounce per § 4.3
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 120);
    return () => clearTimeout(timer);
  }, [query]);

  // Selected filters
  const [selectedFilters, setSelectedFilters] = useState(emptyFilterSelection);
  const [areFiltersOpen, setAreFiltersOpen] = useState(false);

  // Data fetching
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [browseProfiles, setBrowseProfiles] = useState<DiscoveryProfile[]>([]);
  const [viewerProfile, setViewerProfile] = useState<UserProfile | null>(null);

  // Selection & Interactions
  const [selectedProfileId, setSelectedProfileId] = useState("");
  // Pending requests this viewer sent ("Request sent")
  const [requestedProfileIds, setRequestedProfileIds] = useState<string[]>([]);
  // Students with an accepted request in either direction (peek shows Message instead of Connect)
  const [connectedIds, setConnectedIds] = useState<Set<string>>(() => new Set());
  const [toastText, setToastText] = useState("");
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const activeFilterCount = countActiveFilters(selectedFilters);
  const hasActiveFilters = activeFilterCount > 0;

  // Filter computation
  const filteredProfiles = useMemo(() => {
    return browseProfiles.filter(
      (p) => matchesSearch(p, debouncedQuery) && matchesFilters(p, selectedFilters)
    );
  }, [browseProfiles, debouncedQuery, selectedFilters]);

  const selectedProfile =
    filteredProfiles.find((p) => p.id === selectedProfileId) ??
    MOCK_PROFILES.find((p) => p.id === selectedProfileId) ??
    null;

  // Stale peek guard per DISCOVERY_GRID.md § 4.9:
  // "Do not open peek from a stale id after filters change."
  useEffect(() => {
    if (selectedProfileId && !selectedProfile) {
      setSelectedProfileId("");
    }
  }, [selectedProfileId, selectedProfile]);

  function showToast(message: string) {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastText(message);
    toastTimeoutRef.current = setTimeout(() => {
      setToastText("");
    }, TOAST_DURATION_MS);
  }

  function toggleSelectedFilter(sectionId: FilterSectionId, option: string) {
    setSelectedFilters((prev) => {
      const current = prev[sectionId] ?? [];
      const next = current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option];
      return { ...prev, [sectionId]: next };
    });
  }

  function clearSearchAndFilters() {
    setQuery("");
    setDebouncedQuery("");
    setSelectedFilters(emptyFilterSelection());
  }

  // Connect = save a real request in Firestore so the other student sees it on /connections.
  async function handleConnect(profile: DiscoveryProfile, note: string) {
    // 1. Need a signed-in viewer to send from
    const signedInUser = auth.currentUser;
    if (!signedInUser || !viewerProfile) {
      showToast("Sign in to send connection requests.");
      return;
    }

    // 2. Mark it requested right away so the button responds instantly
    setRequestedProfileIds((prev) => (prev.includes(profile.id) ? prev : [...prev, profile.id]));

    // 3. Save the request with a small "who is this" card for each side
    try {
      const sender = {
        uid: signedInUser.uid,
        name: viewerProfile.displayName || `${viewerProfile.firstName} ${viewerProfile.lastName}`.trim(),
        major: viewerProfile.major ?? "",
        year: viewerProfile.classRank ?? "",
        photoUrl: viewerProfile.photoURL ?? "",
      };
      const recipient = {
        uid: profile.id,
        name: profile.displayName,
        major: profile.major,
        year: profile.classRank,
        photoUrl: profile.photoUrl ?? "",
      };
      const result = await sendConnectionRequest(sender, recipient, note);
      if (result === "already-sent") {
        showToast(`You already sent ${profile.displayName} a request.`);
        return;
      }
      showToast(`Connect request sent to ${profile.displayName}.`);
    } catch {
      // 4. Undo the optimistic "Requested" if the save failed
      setRequestedProfileIds((prev) => prev.filter((id) => id !== profile.id));
      showToast("Couldn't send the request. Try again.");
    }
  }

  // Load public students from Firestore
  useEffect(() => {
    let isCancelled = false;

    async function loadBrowseProfiles(signedInUser: User) {
      const viewer = await getUserProfile(signedInUser.uid);
      if (isCancelled) return;
      if (!viewer?.onboardingComplete) {
        router.replace(ONBOARDING_PATH);
        return;
      }
      setViewerProfile(viewer);

      // Only PENDING requests this viewer sent keep the "Request sent" state after a refresh;
      // ACCEPTED requests in either direction mean the two students are connected.
      try {
        const [outgoingRequests, incomingRequests] = await Promise.all([
          listOutgoingConnectionRequests(signedInUser.uid),
          listIncomingConnectionRequests(signedInUser.uid),
        ]);
        if (!isCancelled) {
          setRequestedProfileIds(
            outgoingRequests.filter((request) => request.status === "pending").map((request) => request.toUid)
          );
          setConnectedIds(
            new Set([
              ...outgoingRequests.filter((request) => request.status === "accepted").map((request) => request.toUid),
              ...incomingRequests.filter((request) => request.status === "accepted").map((request) => request.fromUid),
            ])
          );
        }
      } catch {
        // Not fatal: the grid still loads, buttons just start as "Connect"
      }

      try {
        const records = await listPublicProfiles();
        if (isCancelled) return;
        setBrowseProfiles(buildDiscoveryBrowseList(records, signedInUser.uid));
        setErrorMessage("");
      } catch {
        if (isCancelled) return;
        setBrowseProfiles([]);
        setErrorMessage("Could not load students. Try again.");
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    setIsLoading(true);
    const unsubscribe = onAuthStateChanged(auth, (signedInUser) => {
      if (!signedInUser) {
        router.replace(LOGIN_PATH);
        return;
      }
      void loadBrowseProfiles(signedInUser);
    });

    return () => {
      isCancelled = true;
      unsubscribe();
    };
  }, [loadAttempt, router]);

  // Escape key closes peek first, then filters drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedProfileId) {
          setSelectedProfileId("");
          return;
        }
        setAreFiltersOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProfileId]);

  // ⌘K search links here as /find-students?profile={uid}: open that student's profile once the grid has loaded
  const openedFromLinkRef = useRef(false);
  useEffect(() => {
    if (openedFromLinkRef.current || browseProfiles.length === 0) return;
    const linkedProfileId = new URLSearchParams(window.location.search).get("profile") ?? "";
    const isOnGrid = browseProfiles.some((profile) => profile.id === linkedProfileId);
    if (!isOnGrid) return;
    openedFromLinkRef.current = true;
    setSelectedProfileId(linkedProfileId);
  }, [browseProfiles]);

  // Flatten active filter chips for easy pill display
  const activeChips: Array<{ sectionId: FilterSectionId; option: string }> = [];
  (Object.keys(selectedFilters) as FilterSectionId[]).forEach((sec) => {
    selectedFilters[sec].forEach((opt) => {
      activeChips.push({ sectionId: sec, option: opt });
    });
  });

  return (
    <div className="discovery-container">
      {/* ── 4.3 High-Finish Toolbar Deck ── */}
      <div className="dtools-dock">
        {/* Filters ghost button */}
        <button
          type="button"
          id="filtersBtn"
          className={`dtools-filter-btn ${activeFilterCount > 0 ? "has-active" : ""}`}
          aria-expanded={areFiltersOpen}
          aria-controls="discovery-filters-drawer"
          onClick={() => setAreFiltersOpen(true)}
        >
          <SlidersHorizontal size={18} className="dtools-icon" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="dtools-badge">{activeFilterCount}</span>
          )}
        </button>

        {/* Search input pill */}
        <div className="dtools-search-pill">
          <span className="dtools-search-icon" aria-hidden="true">
            <Search size={18} />
          </span>
          <input
            type="search"
            aria-label="Search by name, course (e.g. CIS 350), major, or niche"
            placeholder="Search by name, course (e.g. CIS 350), major, or niche…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="dtools-clear-query"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Student Count Chip */}
        <div className="dtools-count-chip tnum" aria-live="polite">
          <span className="live-dot" aria-hidden="true" />
          <span>
            {isLoading
              ? "Loading…"
              : `${filteredProfiles.length} student${filteredProfiles.length === 1 ? "" : "s"}`}
          </span>
        </div>
      </div>

      {/* ── Active filter chips ── */}
      {activeChips.length > 0 && (
        <div className="active-filters-bar" aria-label="Active filters">
          <div className="active-chips-scroll">
            {activeChips.map(({ sectionId, option }) => (
              <button
                key={`${sectionId}-${option}`}
                type="button"
                className="fchip-elevated"
                onClick={() => toggleSelectedFilter(sectionId, option)}
                aria-label={`Remove filter ${option}`}
              >
                <span>{option}</span>
                <X size={14} className="fchip-x" />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="clear-all-btn"
            onClick={clearSearchAndFilters}
          >
            Clear all
          </button>
        </div>
      )}

      {/* ── Results / Conditional States ── */}
      {isLoading ? (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <p className="mono text-[var(--text-muted)]">Loading students…</p>
        </div>
      ) : errorMessage ? (
        <div className="no-match">
          <h3 className="t-card text-[var(--danger)]">{errorMessage}</h3>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setLoadAttempt((prev) => prev + 1)}
          >
            Try again
          </button>
        </div>
      ) : browseProfiles.length === 0 ? (
        /* 4.10 Empty state when no public students exist yet */
        <DiscoveryEmptyState
          hasPublicStudents={false}
          onClearFilters={clearSearchAndFilters}
          viewerProfile={viewerProfile}
          onToast={showToast}
          onViewProfile={(profile) => setSelectedProfileId(profile.id)}
          requestedProfileIds={requestedProfileIds}
        />
      ) : filteredProfiles.length === 0 ? (
        /* 4.7 No match when search or filters return 0 results */
        <div className="no-match">
          <h3 className="t-card text-[var(--text)]">
            No students match these filters
          </h3>
          <p className="text-[var(--text-body)]">
            Try removing a filter or searching a shorter word.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={clearSearchAndFilters}
          >
            Clear filters
          </button>
        </div>
      ) : (
        /* 4.4 / 4.5 3-column discovery grid */
        <div className="dgrid">
          {filteredProfiles.map((profile, i) => (
            <DiscoveryProfileCard
              key={profile.id}
              profile={profile}
              index={i}
              isRequested={requestedProfileIds.includes(profile.id)}
              onView={(p) => setSelectedProfileId(p.id)}
              inCommon={findWhatWeShare(viewerProfile, profile)}
            />
          ))}
        </div>
      )}

      {/* ── Overlays: Filters Drawer & Profile Peek ── */}
      <OverlayPortal>
        <AnimatePresence>
          {/* 4.8 Filters Drawer */}
          {areFiltersOpen && (
            <motion.div
              className="drawer-backdrop"
              onClick={() => setAreFiltersOpen(false)}
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <motion.div
                id="discovery-filters-drawer"
                className="drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Filters"
                onClick={(e) => e.stopPropagation()}
                initial={shouldReduceMotion ? false : { x: -60 }}
                animate={{ x: 0 }}
                exit={shouldReduceMotion ? undefined : { x: -60 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="drawer-head">
                  <h2 className="t-card" style={{ margin: 0, color: "var(--text)" }}>
                    Filters
                  </h2>
                  <button
                    type="button"
                    className="round-btn"
                    aria-label="Close filters"
                    onClick={() => setAreFiltersOpen(false)}
                  >
                    <X size={20} />
                  </button>
                </div>

                <DiscoveryFilterSidebar
                  selected={selectedFilters}
                  onToggle={toggleSelectedFilter}
                />

                <div className="drawer-foot">
                  <button
                    type="button"
                    className="font-mono text-xs font-bold underline underline-offset-4 cursor-pointer text-[#0a0a0a] dark:text-[#b3a7be] hover:text-[#ff5ca8] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    onClick={clearSearchAndFilters}
                    disabled={!hasActiveFilters}
                  >
                    Clear filters
                  </button>
                  <button
                    type="button"
                    className="h-10 px-5 rounded-lg font-mono text-xs font-extrabold uppercase tracking-[0.08em] cursor-pointer bg-gradient-to-r from-[#FF6B9D] to-[#FB923C] text-[#0a0a0a] border-2 border-[#0a0a0a] shadow-[2px_2px_0px_#0a0a0a] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_#0a0a0a] active:translate-x-0.5 active:translate-y-0.5"
                    onClick={() => setAreFiltersOpen(false)}
                  >
                    Show {filteredProfiles.length} student{filteredProfiles.length === 1 ? "" : "s"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* 4.9 Profile Peek */}
          {selectedProfile && (
            <DiscoveryProfilePeek
              key={selectedProfile.id}
              profile={selectedProfile}
              requested={requestedProfileIds.includes(selectedProfile.id)}
              connected={connectedIds.has(selectedProfile.id)}
              onClose={() => setSelectedProfileId("")}
              onConnect={(note) => void handleConnect(selectedProfile, note)}
            />
          )}
        </AnimatePresence>

        {/* 4.6 Toast notification */}
        <div
          className={`toast ${toastText ? "show" : ""}`}
          role="status"
          aria-live="polite"
        >
          {toastText}
        </div>
      </OverlayPortal>

      <style jsx>{`
        .dtools-dock {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px 12px;
          padding: 4px 10px;
          border-radius: 10px;
          background: #0d0a11;
          border: 2px solid rgba(255, 255, 255, 0.3);
          box-shadow: 3px 3px 0px #000000;
          /* Manipulate here: breathing room between the search bar and the first row of cards */
          margin-bottom: 32px;
        }

        @media (max-width: 640px) {
          .dtools-dock {
            border-radius: 10px;
            padding: 8px;
          }
        }

        .dtools-filter-btn {
          height: 34px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 0 14px;
          border-radius: 8px;
          background: #18131f;
          border: 1.5px solid #362a3f;
          color: #ffffff;
          font-family: var(--f-body, sans-serif);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .dtools-filter-btn:hover {
          background: #251b2f;
          border-color: rgba(255, 255, 255, 0.4);
          transform: translateY(-1px);
        }

        .dtools-filter-btn.has-active {
          background: #1f1826;
          border-color: #fb923c;
          box-shadow: 0 0 12px rgba(251, 146, 60, 0.25);
        }

        :global(.dtools-icon) {
          color: #fb923c;
        }

        .dtools-badge {
          display: inline-grid;
          place-items: center;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          border-radius: 999px;
          background: var(--grad, linear-gradient(120deg, #ff9a3d 0%, #ff5ca8 52%, #ff2bd6 100%));
          color: #0d0b0e;
          font-family: var(--f-mono);
          font-size: 10px;
          font-weight: 800;
        }

        .dtools-search-pill {
          flex: 1 1 240px;
          position: relative;
          display: flex;
          align-items: center;
          min-height: 34px;
          border-radius: 8px;
          background: #120e17;
          border: 1.5px solid #362a3f;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .dtools-search-pill:focus-within {
          border-color: rgba(255, 255, 255, 0.5);
          box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
        }

        .dtools-search-icon {
          position: absolute;
          left: 10px;
          color: #fb923c;
          display: flex;
          align-items: center;
          pointer-events: none;
        }

        .dtools-search-pill input {
          width: 100%;
          height: 32px;
          background: transparent;
          border: none;
          outline: none;
          padding-left: 32px;
          padding-right: 30px;
          color: #ffffff;
          font-family: var(--f-body, sans-serif);
          font-size: 12.5px;
          font-weight: 500;
        }

        .dtools-search-pill input::placeholder {
          color: #b5aab3;
          font-size: 12px;
        }

        .dtools-clear-query {
          position: absolute;
          right: 8px;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #251b2f;
          border: 1px solid #4a3858;
          color: #ffffff;
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        .dtools-clear-query:hover {
          background: #ffffff;
          color: #0d0b0e;
        }

        .dtools-count-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 8px;
          background: #18131f;
          border: 1.5px solid #362a3f;
          color: #ffffff;
          font-family: var(--f-mono);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          white-space: nowrap;
          height: 34px;
        }

        .live-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #fb923c;
          box-shadow: 0 0 6px #fb923c;
        }

        .active-filters-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin-bottom: 24px;
        }

        .active-chips-scroll {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .fchip-elevated {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 36px;
          padding: 0 10px 0 14px;
          border-radius: 999px;
          background: #18121f;
          border: 1.5px solid rgba(255, 255, 255, 0.25);
          color: white;
          font-weight: 600;
          font-size: 13.5px;
          cursor: pointer;
          transition: all 0.18s ease;
          box-shadow: 0 2px 8px rgba(0,0,0,0.4);
        }

        .fchip-elevated:hover {
          background: #231b2e;
          border-color: rgba(255, 255, 255, 0.45);
          transform: translateY(-1px);
        }

        :global(.fchip-x) {
          color: #fb923c;
        }

        .clear-all-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-family: var(--f-mono);
          font-size: 12.5px;
          font-weight: 700;
          text-decoration: underline;
          text-underline-offset: 3px;
          cursor: pointer;
          padding: 4px 8px;
          transition: color 0.15s ease;
        }

        .clear-all-btn:hover {
          color: #ff5ca8;
        }

        :global(html[data-theme="light"]) .dtools-dock {
          background: #ffffff;
          border: 2.5px solid #0a0a0a;
          box-shadow: 6px 6px 0px #0a0a0a;
        }

        :global(html[data-theme="light"]) .dtools-filter-btn {
          background: #f4f4f2;
          border: 2px solid #0a0a0a;
          color: #0a0a0a;
          box-shadow: 2px 2px 0px #0a0a0a;
        }

        :global(html[data-theme="light"]) .dtools-filter-btn:hover {
          background: #fee2e2;
          border-color: #0a0a0a;
        }

        :global(html[data-theme="light"]) .dtools-filter-btn.has-active {
          background: #fee2e2;
          border-color: #0a0a0a;
          box-shadow: 3px 3px 0px #0a0a0a;
        }

        :global(html[data-theme="light"]) :global(.dtools-icon) {
          color: #0a0a0a;
        }

        :global(html[data-theme="light"]) .dtools-search-pill {
          background: #ffffff;
          border: 2px solid #0a0a0a;
          box-shadow: 2px 2px 0px #0a0a0a;
        }

        :global(html[data-theme="light"]) .dtools-search-pill:focus-within {
          border-color: #0a0a0a;
          box-shadow: 3px 3px 0px #0a0a0a;
        }

        :global(html[data-theme="light"]) .dtools-search-icon {
          color: #0a0a0a;
        }

        :global(html[data-theme="light"]) .dtools-search-pill input {
          color: #0a0a0a;
          font-weight: 600;
        }

        :global(html[data-theme="light"]) .dtools-search-pill input::placeholder {
          color: #6b7280;
        }

        :global(html[data-theme="light"]) .dtools-clear-query {
          background: #f4f4f2;
          border: 1.5px solid #0a0a0a;
          color: #0a0a0a;
        }

        :global(html[data-theme="light"]) .dtools-count-chip {
          background: #f4f4f2;
          border: 2px solid #0a0a0a;
          color: #0a0a0a;
          box-shadow: 2px 2px 0px #0a0a0a;
        }

        :global(html[data-theme="light"]) .fchip-elevated {
          background: #ffffff;
          border: 2px solid #0a0a0a;
          color: #0a0a0a;
          box-shadow: 3px 3px 0px #0a0a0a;
          font-weight: 700;
        }

        :global(html[data-theme="light"]) .fchip-elevated:hover {
          background: #fee2e2;
          border-color: #0a0a0a;
        }

        :global(html[data-theme="light"]) :global(.fchip-x) {
          color: #0a0a0a;
        }

        :global(html[data-theme="light"]) .clear-all-btn {
          color: #0a0a0a;
          font-weight: 800;
        }

        :global(html[data-theme="light"]) .clear-all-btn:hover {
          color: #c2185b;
        }
      `}</style>
    </div>
  );
}
