// A wrapper that makes its cards rise in with a stagger (see useStaggerIn in gsap-motion.ts).
// Use it around any list of cards: <StaggerList className="ch-posts" itemSelector=".ch-post" itemCount={posts.length}>…</StaggerList>

"use client";

// ===== IMPORTS =====

import { useRef, type ReactNode } from "react";

import { useStaggerIn } from "./gsap-motion";

// ===== MAIN COMPONENT =====

export default function StaggerList({
  className,
  itemSelector,
  itemCount,
  children,
}: {
  className?: string;
  itemSelector: string;
  itemCount: number;
  children: ReactNode;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  useStaggerIn(listRef, itemSelector, itemCount);
  return (
    <div ref={listRef} className={className}>
      {children}
    </div>
  );
}
