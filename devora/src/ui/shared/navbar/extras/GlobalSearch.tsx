// ⌘K / Ctrl+K search over people, clubs, study groups and Devora's pages, from anywhere on the site.
// Data loads the first time the box opens (public profiles, clubs, study groups), then filters as you type.
// Styles: nav-extras.css (nx- classes).

"use client";

// ===== IMPORTS =====

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { Search } from "lucide-react";

import { db } from "@/backend/firebase/start-firebase";
import { listPublicProfiles } from "@/backend/firebase/user-profile";
import { fetchClubsFromFirestore } from "@/backend/firebase/clubs";
import { usePopupMotion } from "@/ui/shared/motion/gsap-motion";

// ===== NAMED CONSTANTS =====

const MAX_QUERY_LENGTH = 60;
const MAX_RESULTS_PER_KIND = 5;
const STUDY_GROUP_LOAD_LIMIT = 100;

// Pages you can jump to by name
const PAGE_RESULTS: SearchResult[] = [
  { key: "page-posts", kind: "Page", title: "Posts", subtitle: "Campus Hub", href: "/activity-center/posts" },
  { key: "page-events", kind: "Page", title: "Events", subtitle: "Campus Hub", href: "/activity-center/events" },
  { key: "page-clubs", kind: "Page", title: "Clubs", subtitle: "Campus Hub", href: "/activity-center/clubs" },
  { key: "page-groups", kind: "Page", title: "Study groups", subtitle: "Campus Hub", href: "/activity-center/study-groups" },
  { key: "page-discovery", kind: "Page", title: "Discovery", subtitle: "Find classmates", href: "/find-students" },
  { key: "page-messages", kind: "Page", title: "Messages", subtitle: "Your chats", href: "/messages" },
  { key: "page-connections", kind: "Page", title: "Connections", subtitle: "Requests and your people", href: "/connections" },
  { key: "page-settings", kind: "Page", title: "Settings", subtitle: "Privacy and notifications", href: "/settings" },
];

// ===== TYPES =====

type SearchResult = {
  key: string;
  kind: "Person" | "Club" | "Study group" | "Page";
  title: string;
  subtitle: string;
  href: string;
};

// ===== HELPER FUNCTIONS =====

async function loadSearchableThings(): Promise<SearchResult[]> {
  const [profiles, clubs, groupsSnapshot] = await Promise.all([
    listPublicProfiles().catch(() => []),
    fetchClubsFromFirestore().catch(() => []),
    getDocs(query(collection(db, "studyGroups"), limit(STUDY_GROUP_LOAD_LIMIT))).catch(() => null),
  ]);

  const people: SearchResult[] = profiles.map(({ userId, profile }) => ({
    key: `person-${userId}`,
    kind: "Person",
    title: profile.displayName || `${profile.firstName} ${profile.lastName}`.trim() || "Classmate",
    subtitle: [profile.major, profile.classRank].filter(Boolean).join(" · "),
    href: `/find-students?profile=${encodeURIComponent(userId)}`,
  }));
  const clubResults: SearchResult[] = clubs.map((club) => ({
    key: `club-${club.id}`,
    kind: "Club",
    title: club.name,
    subtitle: club.shortName,
    href: `/activity-center/clubs/${encodeURIComponent(club.id)}`,
  }));
  const groups: SearchResult[] = (groupsSnapshot?.docs ?? []).map((groupDoc) => ({
    key: `group-${groupDoc.id}`,
    kind: "Study group",
    title: String(groupDoc.data().name ?? "Study group"),
    subtitle: String(groupDoc.data().course ?? ""),
    href: "/activity-center/study-groups",
  }));
  return [...people, ...clubResults, ...groups, ...PAGE_RESULTS];
}

function matchesSearch(result: SearchResult, lowerQuery: string): boolean {
  return `${result.title} ${result.subtitle}`.toLowerCase().includes(lowerQuery);
}

// Top few of each kind, people first
function pickTopResults(allResults: SearchResult[], typedQuery: string): SearchResult[] {
  const lowerQuery = typedQuery.trim().slice(0, MAX_QUERY_LENGTH).toLowerCase();
  if (!lowerQuery) return PAGE_RESULTS;
  const matching = allResults.filter((result) => matchesSearch(result, lowerQuery));
  const kindsInOrder: SearchResult["kind"][] = ["Person", "Club", "Study group", "Page"];
  return kindsInOrder.flatMap((kind) => matching.filter((result) => result.kind === kind).slice(0, MAX_RESULTS_PER_KIND));
}

// ===== SEARCH POP-UP =====

function SearchPopup({ allResults, isLoading, onClose }: { allResults: SearchResult[]; isLoading: boolean; onClose: () => void }) {
  const router = useRouter();
  const [typedQuery, setTypedQuery] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(0);
  const backdropRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeWithMotion = usePopupMotion(backdropRef, cardRef);
  const shownResults = useMemo(() => pickTopResults(allResults, typedQuery), [allResults, typedQuery]);

  const openResult = (result: SearchResult) => {
    closeWithMotion(onClose);
    router.push(result.href);
  };

  // Arrow keys move the highlight, Enter opens it, Escape closes
  const handleKeys = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") closeWithMotion(onClose);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightIndex((index) => Math.min(index + 1, shownResults.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightIndex((index) => Math.max(index - 1, 0));
    }
    const highlighted = shownResults[highlightIndex];
    if (event.key === "Enter" && highlighted) openResult(highlighted);
  };

  return createPortal(
    <div ref={backdropRef} className="nx-search-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closeWithMotion(onClose)}>
      <div ref={cardRef} className="nx-search" role="dialog" aria-label="Search Devora" onKeyDown={handleKeys}>
        <label className="nx-search-field" data-pop-in>
          <Search size={19} aria-hidden="true" />
          <input
            autoFocus
            value={typedQuery}
            maxLength={MAX_QUERY_LENGTH}
            onChange={(event) => {
              setTypedQuery(event.target.value);
              setHighlightIndex(0);
            }}
            placeholder="Search people, clubs, study groups…"
            aria-label="Search Devora"
          />
          <kbd>Esc</kbd>
        </label>
        <ul className="nx-results" data-pop-in>
          {isLoading && typedQuery ? <li className="nx-empty">Loading…</li> : null}
          {!isLoading && shownResults.length === 0 ? <li className="nx-empty">Nothing matches “{typedQuery}”.</li> : null}
          {shownResults.map((result, resultIndex) => (
            <li key={result.key}>
              <button
                type="button"
                className={`nx-result ${resultIndex === highlightIndex ? "is-highlighted" : ""}`}
                onMouseEnter={() => setHighlightIndex(resultIndex)}
                onClick={() => openResult(result)}
              >
                <span className="nx-result-kind">{result.kind}</span>
                <span className="nx-result-title">{result.title}</span>
                {result.subtitle ? <span className="nx-result-sub">{result.subtitle}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body
  );
}

// ===== MAIN COMPONENT =====

export default function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [allResults, setAllResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const hasLoadedRef = useRef(false);

  // 1. Load everything once, the first time search opens
  const openSearch = useCallback(() => {
    setIsOpen(true);
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    setIsLoading(true);
    void loadSearchableThings().then((results) => {
      setAllResults(results);
      setIsLoading(false);
    });
  }, []);

  // 2. ⌘K / Ctrl+K opens it from anywhere
  useEffect(() => {
    const openOnShortcut = (event: KeyboardEvent) => {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (!isShortcut) return;
      event.preventDefault();
      openSearch();
    };
    window.addEventListener("keydown", openOnShortcut);
    return () => window.removeEventListener("keydown", openOnShortcut);
  }, [openSearch]);

  return (
    <>
      <button type="button" className="nav-icon-btn touch-manipulation" aria-label="Search (⌘K)" title="Search (⌘K)" onClick={openSearch}>
        <Search size={19} />
      </button>
      {isOpen ? <SearchPopup allResults={allResults} isLoading={isLoading} onClose={() => setIsOpen(false)} /> : null}
    </>
  );
}
