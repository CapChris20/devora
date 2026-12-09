// Reactions under a chat bubble ("❤️ 2"), plus the double-click handler that hearts a message.
// Used by Messages (DMs) and the study group chat. Styles: messages.css (ms-react classes).

"use client";

// ===== IMPORTS =====

import gsap from "gsap";

import { countReactions, toggleMyReaction, type ChatKind, type MessageReactions } from "@/backend/firebase/message-reactions";

// ===== HELPER FUNCTIONS =====

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// A heart floats up from the bubble that was double-clicked
function floatHeartFrom(bubble: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const floatingHeart = document.createElement("span");
  floatingHeart.className = "ms-float-heart";
  floatingHeart.textContent = "❤️";
  bubble.appendChild(floatingHeart);
  gsap.fromTo(
    floatingHeart,
    { scale: 0.3, y: 0, autoAlpha: 1 },
    { scale: 1.4, y: -38, autoAlpha: 0, duration: 0.8, ease: "power2.out", onComplete: () => floatingHeart.remove() }
  );
}

// ===== MAIN FUNCTIONS =====

/**
 * Double-click a bubble to heart it (or un-heart it).
 */
export function heartOnDoubleClick(
  bubble: HTMLElement,
  chatKind: ChatKind,
  chatId: string,
  messageId: string,
  myUid: string,
  reactions: MessageReactions
): void {
  if (!myUid || !chatId) return;
  // 1. Show the heart right away
  floatHeartFrom(bubble);
  // 2. Save it (a failed save just leaves things as they were)
  void toggleMyReaction(chatKind, chatId, messageId, myUid, reactions).catch(() => undefined);
}

/**
 * The little "❤️ 2" chip under a bubble. Click it to add/remove your own.
 */
export default function MessageReactionChips({
  chatKind,
  chatId,
  messageId,
  myUid,
  reactions,
  isMine,
}: {
  chatKind: ChatKind;
  chatId: string;
  messageId: string;
  myUid: string;
  reactions: MessageReactions;
  isMine: boolean;
}) {
  const reactionCounts = countReactions(reactions);
  if (reactionCounts.length === 0) return null;

  return (
    <span className={`ms-react-row ${isMine ? "is-mine" : ""}`}>
      {reactionCounts.map(({ emoji, count }) => {
        const iReactedWithThis = reactions[myUid] === emoji;
        return (
          <button
            key={emoji}
            type="button"
            className={`ms-react ${iReactedWithThis ? "is-mine" : ""}`}
            aria-pressed={iReactedWithThis}
            aria-label={`${emoji} ${count}`}
            onClick={() => void toggleMyReaction(chatKind, chatId, messageId, myUid, reactions, emoji).catch(() => undefined)}
          >
            {emoji}
            {count > 1 ? <span>{count}</span> : null}
          </button>
        );
      })}
    </span>
  );
}
