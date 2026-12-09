// Study group chat pop-up — the same look as the Messages page (messages.css ms- classes),
// with the sender's name above each run of their messages. Only group members can open it.
// Layout pieces specific to the pop-up live in group-chat.css (gc- classes).

"use client";

// ===== IMPORTS =====

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowUp, X } from "lucide-react";

import { auth } from "@/backend/firebase/start-firebase";
import {
  sendGroupMessage,
  watchGroupMessages,
  MAX_GROUP_MESSAGE_LENGTH,
  type GroupMessageRecord,
} from "@/backend/firebase/study-group-chat";
import type { StudyGroup } from "@/types/activity-center";
import { usePopNewestBubble, usePopupMotion } from "@/ui/shared/motion/gsap-motion";
import MessageReactionChips, { heartOnDoubleClick } from "@/ui/messages/MessageReactions";
import "@/ui/messages/messages.css";
import "./group-chat.css";

// ===== NAMED CONSTANTS =====

// Messages from the same person within this gap stack into one group
const GROUP_GAP_MS = 5 * 60 * 1000;
const LOAD_ERROR_MESSAGE = "Couldn't load the chat. Close it and try again.";
const SEND_ERROR_MESSAGE = "That didn't send. Try again.";
const DEFAULT_SENDER_NAME = "Classmate";

// ===== TYPES =====

type GroupChatModalProps = {
  group: StudyGroup;
  onClose: () => void;
};

// ===== HELPER FUNCTIONS =====

function readMyName(): string {
  const currentUser = auth.currentUser;
  return currentUser?.displayName || currentUser?.email?.split("@")[0] || DEFAULT_SENDER_NAME;
}

function formatTime(sentAtMs: number): string {
  return new Date(sentAtMs).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

// Does this message start a new run (different sender, or a long pause)?
function startsNewRun(messages: GroupMessageRecord[], index: number): boolean {
  const previousMessage = messages[index - 1];
  if (!previousMessage) return true;
  const isDifferentSender = previousMessage.senderId !== messages[index].senderId;
  const isLongPause = messages[index].sentAtMs - previousMessage.sentAtMs > GROUP_GAP_MS;
  return isDifferentSender || isLongPause;
}

// ===== MAIN COMPONENT =====

export default function GroupChatModal({ group, onClose }: GroupChatModalProps) {
  const [messages, setMessages] = useState<GroupMessageRecord[]>([]);
  const [draft, setDraft] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const threadRef = useRef<HTMLOListElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  // Sheet springs up, header/thread/composer rise in; new bubbles pop from the sender's side
  const closeWithMotion = usePopupMotion(backdropRef, sheetRef, undefined, ".ms-chat-head, .ms-thread, .ms-composer");
  usePopNewestBubble(threadRef, messages.length, ".ms-bubble");
  const closeSmoothly = () => closeWithMotion(onClose);
  const myUid = auth.currentUser?.uid ?? "";

  // 1. Escape closes
  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") closeWithMotion(onClose);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, closeWithMotion]);

  // 2. Live messages
  useEffect(() => {
    return watchGroupMessages(group.id, setMessages, () => setErrorMessage(LOAD_ERROR_MESSAGE));
  }, [group.id]);

  // 3. Keep the newest message in view
  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [messages.length]);

  // 4. Send
  const sendDraft = async () => {
    const hasText = draft.trim().length > 0;
    if (!hasText || !myUid || isSending) return;
    setIsSending(true);
    setErrorMessage("");
    try {
      await sendGroupMessage(group.id, myUid, readMyName(), draft);
      setDraft("");
    } catch {
      setErrorMessage(SEND_ERROR_MESSAGE);
    } finally {
      setIsSending(false);
    }
  };

  // Enter sends, Shift+Enter adds a new line
  const sendOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    void sendDraft();
  };

  // Rendered on <body> so the card's entrance animation (CSS transforms) can't trap the fixed pop-up
  return createPortal(
    <div ref={backdropRef} className="gc-backdrop" onClick={closeSmoothly}>
      <section
        ref={sheetRef}
        className="ms-root gc-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`${group.course} group chat`}
        onClick={(event) => event.stopPropagation()}
      >
        {/* 5. Header */}
        <header className="ms-chat-head">
          <div className="gc-head-text">
            <p className="ms-chat-name">{group.course} · {group.topic}</p>
            <p className="ms-chat-sub">{group.members.length} {group.members.length === 1 ? "member" : "members"}</p>
          </div>
          <button type="button" className="ms-back gc-close" aria-label="Close chat" onClick={closeSmoothly}>
            <X size={20} />
          </button>
        </header>

        {/* 6. Thread */}
        <ol className="ms-thread" ref={threadRef}>
          {messages.length === 0 ? (
            <li className="ms-thread-empty">
              <p className="ms-thread-empty-name">Start the conversation</p>
              <p>Say hi, share notes, or plan your next session.</p>
            </li>
          ) : null}
          {messages.map((message, index) => {
            const isMine = message.senderId === myUid;
            const isRunStart = startsNewRun(messages, index);
            const showName = isRunStart && !isMine;
            return (
              <li key={message.id} className={`ms-line ${isMine ? "is-mine" : ""} ${isRunStart ? "is-group-start" : ""}`}>
                <div className={`gc-bubble-stack ${isMine ? "is-mine" : ""}`}>
                  {showName ? <span className="gc-sender">{message.senderName}</span> : null}
                  <p
                    className={`ms-bubble ${isMine ? "is-mine" : "is-theirs"}`}
                    title={`${formatTime(message.sentAtMs)} · double-click to ❤️`}
                    onDoubleClick={(event) => heartOnDoubleClick(event.currentTarget, "study-group", group.id, message.id, myUid, message.reactions)}
                  >
                    {message.text}
                  </p>
                  <MessageReactionChips chatKind="study-group" chatId={group.id} messageId={message.id} myUid={myUid} reactions={message.reactions} isMine={isMine} />
                </div>
              </li>
            );
          })}
        </ol>

        {errorMessage ? <p className="gc-error" role="alert">{errorMessage}</p> : null}

        {/* 7. Composer */}
        <div className="ms-composer">
          <textarea
            className="ms-field"
            rows={1}
            value={draft}
            maxLength={MAX_GROUP_MESSAGE_LENGTH}
            placeholder="Message the group"
            aria-label="Message the group"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={sendOnEnter}
          />
          <button
            type="button"
            className="ms-send"
            aria-label="Send"
            disabled={!draft.trim() || isSending}
            onClick={() => void sendDraft()}
          >
            <ArrowUp size={20} strokeWidth={2.6} />
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
}
