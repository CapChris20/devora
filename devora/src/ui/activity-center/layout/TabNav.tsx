// Sticky navigation tab bar for Campus Hub sections.
// Displays the primary tabs: Posts, Events, Study Groups, Messages, Connections, Clubs, Faculty,
// Courses, Campus and Opportunities.
// (Connections and Messages live in their own dedicated top-level nav links: /connections and /messages).
// Sliding neo-brutalist gradient pill animates with GSAP back.out ease to track route changes.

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

      const targetX = activeEl.offsetLeft;
      const targetWidth = activeEl.offsetWidth;

      const isReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (instant || isReducedMotion) {
        gsap.set(pill, { x: targetX, width: targetWidth });
      } else {
        gsap.to(pill, {
          x: targetX,
          width: targetWidth,
          duration: 0.55,
          ease: "back.out(1.7)",
        });
      }

      // Auto-scroll the tab bar on mobile if tab is partially out of view
      const scrollContainer = scrollContainerRef.current;
      if (
        scrollContainer &&
        scrollContainer.scrollWidth > scrollContainer.clientWidth
      ) {
        scrollContainer.scrollTo({
          left: Math.max(0, targetX - 24),
          behavior: isReducedMotion ? "auto" : "smooth",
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
  useEffect(() => {
    const onResize = () => movePill(true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [movePill]);

  return (
    <nav
      ref={navContainerRef}
      aria-label="Campus Hub sections"
      className="tabbar sticky top-0 z-40 bg-nb-paper border-b-nb border-nb-ink"
    >
      <div className="mx-auto w-full max-w-[1180px] px-4 sm:px-6 lg:px-8">
        <div
          ref={scrollContainerRef}
          role="tablist"
          className="tabs relative flex gap-2.5 overflow-x-auto py-3.5 sm:py-4 pr-2 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* Animated sliding background pill */}
          <span
            ref={pillRef}
            aria-hidden="true"
            className="pill absolute top-3.5 sm:top-4 left-0 h-[50px] w-0 rounded-full border-nb border-nb-ink bg-nb-brand shadow-nb pointer-events-none z-0 will-change-transform"
          />

          {TABS.map((tab, tabIndex) => {
            const isActive = activeTabKey === tab.key;
            // Centering: auto margins on the first and last tab push the row to the middle when it fits,
            // and collapse to 0 when it overflows, so phones still scroll from the first tab.
            const isFirstTab = tabIndex === 0;
            const isLastTab = tabIndex === TABS.length - 1;
            const centeringClass = `${isFirstTab ? "ml-auto" : ""} ${isLastTab ? "mr-auto" : ""}`;

            return (
              <Link
                key={tab.key}
                ref={(el) => {
                  tabButtonRefs.current[tab.key] = el;
                }}
                href={tab.href}
                role="tab"
                aria-selected={isActive}
                className={`${centeringClass} tab relative z-10 flex-shrink-0 inline-flex items-center gap-2 h-[50px] px-5 sm:px-5.5 rounded-full border-nb border-nb-ink font-bold text-[15px] whitespace-nowrap transition-transform duration-150 hover:-translate-y-0.5 ${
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
