// Shared GSAP motion for Devora's pop-ups, lists and chat bubbles, so they all move the same way.
// - usePopupMotion: backdrop fades in, the card springs up with a slight tilt, its [data-pop-in] parts rise in one by one,
//   and closeWithMotion() plays a quick drop-away before the pop-up unmounts.
// - useStaggerIn: cards in a list rise in with a stagger the first time each one appears.
// - usePopNewestBubble: the newest chat bubble pops in from its sender's side.
// Everything skips straight to the end for people who turned on "reduce motion".

"use client";

// ===== IMPORTS =====

import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";

// ===== NAMED CONSTANTS =====

const MOTION_OK_QUERY = "(prefers-reduced-motion: no-preference)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// Pop-up entrance
const BACKDROP_FADE_IN_SECONDS = 0.22;
const CARD_SPRING_SECONDS = 0.55;
const CARD_SPRING_EASE = "back.out(1.6)";
const CARD_START_OFFSET_Y = 42;
const CARD_START_SCALE = 0.92;
const CARD_START_TILT_DEGREES = -1.5;
// Parts inside the card
export const POP_IN_PART_SELECTOR = "[data-pop-in]";
const PART_RISE_PIXELS = 14;
const PART_RISE_SECONDS = 0.38;
const PART_STAGGER_SECONDS = 0.045;
const PARTS_START_AFTER_SECONDS = 0.12;

// Pop-up exit
const CARD_DROP_SECONDS = 0.17;
const CARD_DROP_OFFSET_Y = 22;
const CARD_DROP_SCALE = 0.95;

// Lists
const LIST_ITEM_RISE_PIXELS = 30;
const LIST_ITEM_TILT_DEGREES = 1.2;
const LIST_ITEM_SECONDS = 0.5;
const LIST_ITEM_STAGGER_SECONDS = 0.06;
const ALREADY_ANIMATED_ATTRIBUTE = "data-motion-done";

// Chat bubbles
const BUBBLE_POP_SECONDS = 0.42;
const BUBBLE_POP_EASE = "back.out(2.2)";
const BUBBLE_START_SCALE = 0.55;

// useLayoutEffect warns during server rendering; useEffect is fine there because nothing paints
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// ===== HELPER FUNCTIONS =====

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

// Each part inside a pop-up rises in, one after another
function riseInParts(container: HTMLElement, partsSelector: string, startDelaySeconds: number): void {
  const parts = container.querySelectorAll<HTMLElement>(partsSelector);
  if (parts.length === 0) return;
  gsap.fromTo(
    parts,
    { y: PART_RISE_PIXELS, autoAlpha: 0 },
    {
      y: 0,
      autoAlpha: 1,
      duration: PART_RISE_SECONDS,
      ease: "power3.out",
      stagger: PART_STAGGER_SECONDS,
      delay: startDelaySeconds,
      clearProps: "transform,opacity,visibility",
    }
  );
}

// ===== MAIN FUNCTIONS =====

/**
 * Play the pop-up entrance by hand (for pop-ups that stay mounted and open/close with a flag).
 * Same motion as usePopupMotion: backdrop fades, card springs up, parts rise in.
 */
export function playPopupEntrance(backdrop: HTMLElement, card: HTMLElement, partsSelector: string = POP_IN_PART_SELECTOR): void {
  if (prefersReducedMotion()) return;
  gsap.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: BACKDROP_FADE_IN_SECONDS, ease: "power1.out" });
  gsap.fromTo(
    card,
    { y: CARD_START_OFFSET_Y, scale: CARD_START_SCALE, rotation: CARD_START_TILT_DEGREES, autoAlpha: 0 },
    { y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: CARD_SPRING_SECONDS, ease: CARD_SPRING_EASE, clearProps: "transform" }
  );
  riseInParts(card, partsSelector, PARTS_START_AFTER_SECONDS);
}

/**
 * Spring a pop-up in when it mounts, and give back closeWithMotion() for a smooth exit.
 * @param backdropRef - The dimmed full-screen layer
 * @param cardRef - The pop-up card itself
 * @param contentKey - Change this (e.g. the current step) to replay the parts' rise-in
 * @param partsSelector - Which pieces inside the card rise in one by one (default: [data-pop-in])
 */
export function usePopupMotion(
  backdropRef: RefObject<HTMLElement | null>,
  cardRef: RefObject<HTMLElement | null>,
  contentKey?: string,
  partsSelector: string = POP_IN_PART_SELECTOR
): (whenClosed: () => void) => void {
  const isClosingRef = useRef(false);
  const hasEnteredRef = useRef(false);

  // 1. Entrance: backdrop fades, card springs up and straightens, parts rise in
  useBrowserLayoutEffect(() => {
    const backdrop = backdropRef.current;
    const card = cardRef.current;
    if (!backdrop || !card) return;

    const motionContext = gsap.matchMedia();
    motionContext.add(MOTION_OK_QUERY, () => {
      gsap.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: BACKDROP_FADE_IN_SECONDS, ease: "power1.out" });
      gsap.fromTo(
        card,
        { y: CARD_START_OFFSET_Y, scale: CARD_START_SCALE, rotation: CARD_START_TILT_DEGREES, autoAlpha: 0 },
        {
          y: 0,
          scale: 1,
          rotation: 0,
          autoAlpha: 1,
          duration: CARD_SPRING_SECONDS,
          ease: CARD_SPRING_EASE,
          clearProps: "transform",
        }
      );
      riseInParts(card, partsSelector, PARTS_START_AFTER_SECONDS);
    });
    hasEnteredRef.current = true;
    return () => motionContext.revert();
    // Entrance runs once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. A new step inside the same pop-up: replay just the parts
  useBrowserLayoutEffect(() => {
    const card = cardRef.current;
    if (!card || !hasEnteredRef.current || contentKey === undefined) return;
    if (prefersReducedMotion()) return;
    riseInParts(card, partsSelector, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentKey]);

  // 3. Exit: card drops away and fades, then the caller unmounts it
  return useCallback(
    (whenClosed: () => void) => {
      const backdrop = backdropRef.current;
      const card = cardRef.current;
      const canAnimate = Boolean(backdrop && card) && !prefersReducedMotion();
      if (!canAnimate) {
        whenClosed();
        return;
      }
      if (isClosingRef.current) return;
      isClosingRef.current = true;

      gsap.to(card, { y: CARD_DROP_OFFSET_Y, scale: CARD_DROP_SCALE, autoAlpha: 0, duration: CARD_DROP_SECONDS, ease: "power2.in" });
      gsap.to(backdrop, {
        autoAlpha: 0,
        duration: CARD_DROP_SECONDS,
        ease: "power1.in",
        onComplete: () => {
          isClosingRef.current = false;
          whenClosed();
        },
      });
    },
    [backdropRef, cardRef]
  );
}

/**
 * Cards in a list rise in with a stagger the first time each one shows up
 * (new posts arriving later animate too; ones already shown stay still).
 * @param containerRef - The list's wrapper
 * @param itemSelector - Which children count as cards, e.g. ".ch-post"
 * @param itemCount - Pass the list length so new items are noticed
 */
export function useStaggerIn(containerRef: RefObject<HTMLElement | null>, itemSelector: string, itemCount: number): void {
  useBrowserLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const newItems = Array.from(container.querySelectorAll<HTMLElement>(itemSelector)).filter(
      (item) => !item.hasAttribute(ALREADY_ANIMATED_ATTRIBUTE)
    );
    if (newItems.length === 0) return;
    newItems.forEach((item) => item.setAttribute(ALREADY_ANIMATED_ATTRIBUTE, "true"));
    if (prefersReducedMotion()) return;

    gsap.fromTo(
      newItems,
      {
        y: LIST_ITEM_RISE_PIXELS,
        autoAlpha: 0,
        rotation: (itemIndex: number) => (itemIndex % 2 === 0 ? LIST_ITEM_TILT_DEGREES : -LIST_ITEM_TILT_DEGREES),
      },
      {
        y: 0,
        autoAlpha: 1,
        rotation: 0,
        duration: LIST_ITEM_SECONDS,
        ease: "back.out(1.4)",
        stagger: LIST_ITEM_STAGGER_SECONDS,
        clearProps: "transform,opacity,visibility",
      }
    );
  }, [containerRef, itemSelector, itemCount]);
}

/**
 * Pop the newest chat bubble in from its sender's side whenever a new message arrives.
 * The first batch (opening the chat) does not animate.
 * @param threadRef - The list holding the bubbles
 * @param messageCount - Number of messages shown
 * @param bubbleSelector - The bubble element inside each row
 */
export function usePopNewestBubble(
  threadRef: RefObject<HTMLElement | null>,
  messageCount: number,
  bubbleSelector: string
): void {
  const previousCountRef = useRef<number | null>(null);

  useBrowserLayoutEffect(() => {
    const previousCount = previousCountRef.current;
    previousCountRef.current = messageCount;
    const isFirstBatch = previousCount === null || previousCount === 0;
    const gotNewMessage = previousCount !== null && messageCount > previousCount;
    if (isFirstBatch || !gotNewMessage || prefersReducedMotion()) return;

    const bubbles = threadRef.current?.querySelectorAll<HTMLElement>(bubbleSelector);
    const newestBubble = bubbles?.[bubbles.length - 1];
    if (!newestBubble) return;

    const isMine = newestBubble.classList.contains("is-mine");
    gsap.fromTo(
      newestBubble,
      { scale: BUBBLE_START_SCALE, y: 10, autoAlpha: 0, transformOrigin: isMine ? "100% 100%" : "0% 100%" },
      { scale: 1, y: 0, autoAlpha: 1, duration: BUBBLE_POP_SECONDS, ease: BUBBLE_POP_EASE, clearProps: "transform,opacity,visibility" }
    );
  }, [messageCount, threadRef, bubbleSelector]);
}
