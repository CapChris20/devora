// Sticky navigation tab bar for Campus Hub sections.
// Displays the primary tabs: Posts, Events, Study Groups, Messages, Connections, Clubs, Faculty,
// Courses, Campus and Opportunities.
// (Connections and Messages live in their own dedicated top-level nav links: /connections and /messages).
// Every tab always shows: the row wraps onto a second line when the screen is narrow (no sideways scrolling).
// Sliding neo-brutalist gradient pill animates with GSAP back.out ease to track route changes (across lines too).

"use client";

// ===== IMPORTS =====

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

// ===== TAB DEFINITIONS =====

type TabDefinition = {
  key: string;
  label: string;
  href: string;
};

const TABS: TabDefinition[] = [
  { key: "posts", label: "Posts", href: "/activity-center/posts" },
  { key: "events", label: "Events", href: "/activity-center/events" },
  {
    key: "study-groups",
    label: "Study Groups",
    href: "/activity-center/study-groups",
  },
  { key: "messaging", label: "Messages", href: "/messages" },
  { key: "connections", label: "Connections", href: "/connections" },
  { key: "clubs", label: "Clubs", href: "/activity-center/clubs" },
  { key: "faculty", label: "Faculty", href: "/activity-center/faculty" },
  { key: "courses", label: "Courses", href: "/activity-center/courses" },
  { key: "campus", label: "Campus", href: "/activity-center/campus" },
  {
    key: "opportunities",
    label: "Opportunities",
    href: "/activity-center/opportunities",
  },
];

// ===== MAIN COMPONENT =====

export default function TabNav() {
  const pathname = usePathname();
  const navContainerRef = useRef<HTMLElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const tabButtonRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  // Determine active tab key from URL pathname
  const activeTabKey =
    TABS.find((t) => pathname.startsWith(t.href))?.key || "events";

  const movePill = useCallback(
    (instant: boolean = false) => {
      const activeEl = tabButtonRefs.current[activeTabKey];
      const pill = pillRef.current;
      if (!activeEl || !pill) return;

      // Position inside the wrapping row (offsetTop matters once tabs wrap onto a second line)
      const targetX = activeEl.offsetLeft;
      const targetY = activeEl.offsetTop;
      const targetWidth = activeEl.offsetWidth;
      const targetHeight = activeEl.offsetHeight;

      const isReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (instant || isReducedMotion) {
        gsap.set(pill, { x: targetX, y: targetY, width: targetWidth, height: targetHeight });
      } else {
        gsap.to(pill, {
          x: targetX,
          y: targetY,
          width: targetWidth,
          height: targetHeight,
          duration: 0.55,
          ease: "back.out(1.7)",
        });
      }
    },
    [activeTabKey]
  );

  // Animate pill whenever the active tab route changes
  useGSAP(
    () => {
      movePill(false);
    },
    { dependencies: [movePill], scope: navContainerRef }
  );

  // Resize handler for responsive recalculations
  // (watches the tab row itself, so it also catches fonts loading and tabs re-wrapping)
  useEffect(() => {
    const tabRow = scrollContainerRef.current;
    if (!tabRow) return;
    const rowSizeWatcher = new ResizeObserver(() => movePill(true));
    rowSizeWatcher.observe(tabRow);
    return () => rowSizeWatcher.disconnect();
  }, [movePill]);

  return (
    <nav
      ref={navContainerRef}
      aria-label="Campus Hub sections"
      className="tabbar sticky top-0 z-40 bg-nb-paper border-b-nb border-nb-ink"
    >
      <div className="mx-auto w-full max-w-[1180px] px-3 sm:px-4">
        <div
          ref={scrollContainerRef}
          role="tablist"
          className="tabs relative flex flex-wrap justify-center gap-1.5 xl:gap-2 py-3 sm:py-3.5"
        >
          {/* Animated sliding background pill */}
          <span
            ref={pillRef}
            aria-hidden="true"
            className="pill absolute top-0 left-0 h-0 w-0 rounded-full border-nb border-nb-ink bg-nb-brand shadow-nb pointer-events-none z-0 will-change-transform"
          />

          {TABS.map((tab) => {
            const isActive = activeTabKey === tab.key;

            return (
              <Link
                key={tab.key}
                ref={(el) => {
                  tabButtonRefs.current[tab.key] = el;
                }}
                href={tab.href}
                role="tab"
                aria-selected={isActive}
                className={`tab relative z-10 flex-shrink-0 inline-flex items-center gap-2 h-[42px] sm:h-[46px] px-2.5 xl:px-4 rounded-full border-nb border-nb-ink font-bold text-[14px] sm:text-[14.5px] whitespace-nowrap transition-transform duration-150 hover:-translate-y-0.5 ${
                  isActive
                    ? "!bg-transparent !border-transparent !text-[#0A0A0A] font-black"
                    : "bg-nb-white text-nb-ink font-bold"
                }`}
              >
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
