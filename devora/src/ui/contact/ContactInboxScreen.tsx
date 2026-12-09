// Devora team inbox (/contact-page/inbox): every Contact form message, newest first.
// Only the team account (DEVORA_TEAM_EMAIL) can read it — firestore.rules enforces that, this screen just explains it.
// Each message has "Reply in Gmail" and "Done" (removes it from the inbox).
// Styles: contact.css (ct- classes).

"use client";

// ===== IMPORTS =====

import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { Check, Mail, RefreshCw } from "lucide-react";

import {
  auth,
  deleteContactMessage,
  fetchContactInbox,
  isDevoraTeamEmail,
  CONTACT_TOPICS,
  type ContactMessageRecord,
} from "@/backend/firebase";
import { NB_FONT_CLASS_NAME } from "@/ui/shared/design-law/nb-fonts";
import StaggerList from "@/ui/shared/motion/StaggerList";
import "./contact.css";

// ===== NAMED CONSTANTS =====

const LOAD_ERROR_MESSAGE = "Couldn't load the inbox. Refresh to try again.";
const DELETE_ERROR_MESSAGE = "Couldn't clear that message. Try again.";

type InboxState = "checking" | "signed-out" | "not-team" | "ready";

// ===== HELPER FUNCTIONS =====

function readTopicLabel(topicKey: string): string {
  const matchingTopic = CONTACT_TOPICS.find((topic) => topic.key === topicKey);
  return matchingTopic?.label ?? "Something else";
}

function formatSentAt(sentAtMs: number): string {
  if (!sentAtMs) return "Just now";
  return new Date(sentAtMs).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

// Gmail compose already addressed to the student, with the topic in the subject
function buildGmailReplyUrl(message: ContactMessageRecord): string {
  const subject = `Re: Devora — ${readTopicLabel(message.topic)}`;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(message.email)}&su=${encodeURIComponent(subject)}`;
}

function readInboxState(user: User | null): InboxState {
  if (!user) return "signed-out";
  if (!isDevoraTeamEmail(user.email)) return "not-team";
  return "ready";
}

// One message card
function InboxMessageCard({
  message,
  isClearing,
  onDone,
}: {
  message: ContactMessageRecord;
  isClearing: boolean;
  onDone: (messageId: string) => void;
}) {
  return (
    <article className="ct-card ct-inbox-card">
      <div className="ct-inbox-meta">
        <span className="ct-pill is-selected">{readTopicLabel(message.topic)}</span>
        <span className="ct-small">{formatSentAt(message.sentAtMs)}</span>
      </div>
      <h2 className="ct-card-title">{message.name || "No name given"}</h2>
      <p className="ct-small">{message.email}</p>
      <p className="ct-inbox-text">{message.message}</p>
      <div className="ct-email-actions">
        <a className="ct-btn" href={buildGmailReplyUrl(message)} target="_blank" rel="noopener noreferrer">
          <Mail size={16} aria-hidden="true" /> Reply in Gmail
        </a>
        <button type="button" className="ct-btn" disabled={isClearing} onClick={() => onDone(message.id)}>
          <Check size={16} aria-hidden="true" /> {isClearing ? "Clearing…" : "Done"}
        </button>
      </div>
    </article>
  );
}

// ===== MAIN COMPONENT =====

export default function ContactInboxScreen() {
  const [inboxState, setInboxState] = useState<InboxState>("checking");
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [clearingMessageId, setClearingMessageId] = useState("");

  // 1. Load the newest messages
  const loadInbox = useCallback(async () => {
    try {
      setMessages(await fetchContactInbox());
      setErrorMessage("");
    } catch {
      setErrorMessage(LOAD_ERROR_MESSAGE);
    }
  }, []);

  // 2. Only the team account gets past the gate
  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      const nextState = readInboxState(user);
      setInboxState(nextState);
      if (nextState === "ready") void loadInbox();
    });
  }, [loadInbox]);

  // 3. "Done" removes the message
  const markDone = async (messageId: string) => {
    setClearingMessageId(messageId);
    try {
      await deleteContactMessage(messageId);
      setMessages((current) => current.filter((message) => message.id !== messageId));
    } catch {
      setErrorMessage(DELETE_ERROR_MESSAGE);
    } finally {
      setClearingMessageId("");
    }
  };

  // 4. Gate screens
  if (inboxState === "checking") return null;
  if (inboxState !== "ready") {
    return (
      <section className={`ct-root ${NB_FONT_CLASS_NAME}`}>
        <div className="ct-card">
          <h1 className="ct-card-title">Team inbox</h1>
          <p className="ct-small">This page is only for the Devora team. Use the Contact page to send us a message.</p>
        </div>
      </section>
    );
  }

  // 5. The inbox
  return (
    <section className={`ct-root ${NB_FONT_CLASS_NAME}`}>
      <header className="ct-header">
        <span className="ct-sticker">Team only</span>
        <h1 className="ct-card-title ct-inbox-title">Contact inbox · {messages.length}</h1>
        <button type="button" className="ct-btn" onClick={() => void loadInbox()}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh
        </button>
      </header>

      {errorMessage ? <p className="ct-error" role="alert">{errorMessage}</p> : null}
      {messages.length === 0 && !errorMessage ? <p className="ct-small">Inbox zero. Nothing new from students.</p> : null}

      <StaggerList className="ct-inbox-list" itemSelector=".ct-inbox-card" itemCount={messages.length}>
        {messages.map((message) => (
          <InboxMessageCard
            key={message.id}
            message={message}
            isClearing={clearingMessageId === message.id}
            onDone={(messageId) => void markDone(messageId)}
          />
        ))}
      </StaggerList>
    </section>
  );
}
