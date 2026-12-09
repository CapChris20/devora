// A quick GSAP confetti burst (used when you accept a connection request).
// Pieces are plain divs on document.body that remove themselves when they land. Skipped for "reduce motion".

"use client";

// ===== IMPORTS =====

import gsap from "gsap";

// ===== NAMED CONSTANTS =====

const PIECE_COUNT = 70;
const PIECE_COLORS = ["#ff6b9d", "#fb923c", "#a78bfa", "#7dd3fc", "#facc15", "#22c55e"];
const BURST_SECONDS = 1.6;

// ===== HELPER FUNCTIONS =====

// Random spread for decoration only (not security related)
function randomBetween(lowest: number, highest: number): number {
  return lowest + Math.random() * (highest - lowest);
}

function makePiece(pieceIndex: number, startX: number, startY: number): HTMLDivElement {
  const piece = document.createElement("div");
  const isRound = pieceIndex % 3 === 0;
  Object.assign(piece.style, {
    position: "fixed",
    left: `${startX}px`,
    top: `${startY}px`,
    width: `${isRound ? 9 : 7}px`,
    height: `${isRound ? 9 : 13}px`,
    borderRadius: isRound ? "50%" : "2px",
    background: PIECE_COLORS[pieceIndex % PIECE_COLORS.length],
    border: "1.5px solid #0a0a0a",
    pointerEvents: "none",
    zIndex: "9999",
  });
  return piece;
}

// ===== MAIN FUNCTION =====

/**
 * Throw confetti up from a point on screen (defaults to the middle).
 */
export function burstConfetti(startX: number = window.innerWidth / 2, startY: number = window.innerHeight / 2): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // 1. Make the pieces
  const pieces = Array.from({ length: PIECE_COUNT }, (_, pieceIndex) => makePiece(pieceIndex, startX, startY));
  pieces.forEach((piece) => document.body.appendChild(piece));

  // 2. Fling each one up and out, then let it fall and fade
  pieces.forEach((piece) => {
    const flingX = randomBetween(-320, 320);
    const flingY = randomBetween(-380, -120);
    gsap.timeline({ onComplete: () => piece.remove() })
      .to(piece, { x: flingX, y: flingY, rotation: randomBetween(-360, 360), duration: BURST_SECONDS * 0.4, ease: "power3.out" })
      .to(piece, { y: flingY + randomBetween(320, 520), x: flingX * 1.2, rotation: "+=240", autoAlpha: 0, duration: BURST_SECONDS * 0.6, ease: "power1.in" });
  });
}
