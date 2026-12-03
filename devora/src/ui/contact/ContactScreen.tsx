// Contact page content (/contact-page) in the rounded poster style.
// Signed-in Michigan students send a message from the form (saved to Firestore → contactMessages).
// Everyone also gets the team email with Copy and "Open in Gmail" — those work even when
// the device has no mail app (a plain mailto: link does nothing there).
// Styles: contact.css (ct- classes).

"use client";

// ===== IMPORTS =====

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { onAuthStateChanged, type User } from "firebase/auth";
import { Check, Copy, Mail, Send } from "lucide-react";

import {
  auth,
  sendContactMessage,
  CONTACT_TOPICS,
  MAX_CONTACT_MESSAGE_LENGTH,
  MIN_CONTACT_MESSAGE_LENGTH,
  type ContactTopic,
} from "@/backend/firebase";
import { BUSINESS_CONTACT_EMAIL } from "@/ui/legal/legal-document-copy";
import { NB_FONT_CLASS_NAME } from "@/ui/shared/design-law/nb-fonts";
import "./contact.css";

// ===== NAMED CONSTANTS =====

const LOGIN_PATH = "/auth/login";
const FAQS_PATH = "/faqs-page";
const COPIED_RESET_MS = 2000;
const SEND_ERROR_MESSAGE = "That didn't send. Try again, or email us instead.";
// Gmail's compose screen in the browser — works without a mail app
const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(BUSINESS_CONTACT_EMAIL)}&su=${encodeURIComponent("Devora")}`;

type SendState = "idle" | "sending" | "sent";

// ===== HELPER FUNCTIONS =====

function readDisplayName(user: User | null): string {
  return user?.displayName ?? "";
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Email card: address, Copy, Open in Gmail, Open mail app
function EmailCard() {
  const [isCopied, setIsCopied] = useState(false);

  const copyEmail = async () => {
    const didCopy = await copyTextToClipboard(BUSINESS_CONTACT_EMAIL);
    if (!didCopy) return;
    setIsCopied(true);
    window.setTimeout(() => setIsCopied(false), COPIED_RESET_MS);
  };

  return (
    <aside className="ct-email-card" aria-label="Email the Devora team">
      <span className="ct-email-icon" aria-hidden="true">
        <Mail size={22} strokeWidth={2.6} />
      </span>
      <p className="ct-label">Or email us</p>
      <p className="ct-email-address">{BUSINESS_CONTACT_EMAIL}</p>
      <div className="ct-email-actions">
        <button type="button" className="ct-btn" onClick={() => void copyEmail()}>
          {isCopied ? <Check size={16} strokeWidth={3} /> : <Copy size={16} strokeWidth={2.6} />}
          {isCopied ? "Copied" : "Copy email"}
        </button>
        <a className="ct-btn" href={GMAIL_COMPOSE_URL} target="_blank" rel="noopener noreferrer">
          Open in Gmail
        </a>
        <a className="ct-link" href={`mailto:${BUSINESS_CONTACT_EMAIL}`}>
          Use my mail app
        </a>
      </div>
      <p className="ct-small">
        Quick answers might already be in the <Link href={FAQS_PATH}>FAQs</Link>.
      </p>
    </aside>
  );
}

// ===== MAIN COMPONENT =====

export default function ContactScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [name, setName] = useState("");
  const [topic, setTopic] = useState<ContactTopic | "">("");
  const [message, setMessage] = useState("");
  const [sendState, setSendState] = useState<SendState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  // 1. Who's signed in (the form needs a Michigan account; the email card doesn't)
  useEffect(() => {
    return onAuthStateChanged(auth, (signedInUser) => {
      setUser(signedInUser);
      setName((currentName) => currentName || readDisplayName(signedInUser));
      setIsCheckingAuth(false);
    });
  }, []);

  const trimmedLength = message.trim().length;
  const isMessageLongEnough = trimmedLength >= MIN_CONTACT_MESSAGE_LENGTH;
  const canSend = Boolean(user) && Boolean(topic) && isMessageLongEnough && sendState !== "sending";

  // 2. Send
  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !topic || !canSend) return;
    setErrorMessage("");
    setSendState("sending");
    try {
      await sendContactMessage({ uid: user.uid, email: user.email ?? "", name, topic, message });
      setSendState("sent");
      setMessage("");
      setTopic("");
    } catch (thrownValue) {
      const readableError = thrownValue instanceof Error && thrownValue.message.startsWith("Write at least")
        ? thrownValue.message
        : SEND_ERROR_MESSAGE;
      setErrorMessage(readableError);
      setSendState("idle");
    }
  };

  return (
    <div className={`ct-root ${NB_FONT_CLASS_NAME}`}>
      {/* 3. Header */}
      <header className="ct-header">
        <span className="ct-sticker">We read every message</span>
        <h1 className="ct-headline">
          <span className="ct-word">Get in</span>{" "}
          <span className="ct-band-word">
            <span className="ct-band" aria-hidden="true" />
            <span className="ct-word">touch.</span>
          </span>
        </h1>
        <p className="ct-sub">
          Found a bug, have an idea, need help with your account, or want to report someone? Tell the Devora team.
        </p>
      </header>

      <div className="ct-grid">
        {/* 4. Form card */}
        <section className="ct-card" aria-label="Send a message">
          {sendState === "sent" ? (
            <div className="ct-sent" role="status">
              <span className="ct-sent-badge" aria-hidden="true">
                <Check size={34} strokeWidth={3.2} />
              </span>
              <h2 className="ct-card-title">Message sent</h2>
              <p className="ct-sub">Thanks. We&apos;ll reply to {user?.email ?? "your school email"} if it needs an answer.</p>
              <button type="button" className="ct-btn" onClick={() => setSendState("idle")}>
                Send another
              </button>
            </div>
          ) : (
            <form className="ct-form" onSubmit={(event) => void submitMessage(event)}>
              <h2 className="ct-card-title">Send us a message</h2>

              {!isCheckingAuth && !user ? (
                <p className="ct-notice">
                  <Link href={LOGIN_PATH}>Log in with your Michigan account</Link> to send from here — or use the
                  email card.
                </p>
              ) : null}

              <fieldset className="ct-fieldset" disabled={!user}>
                <legend className="ct-label">What&apos;s it about?</legend>
                <div className="ct-pills">
                  {CONTACT_TOPICS.map((option) => {
                    const isSelected = topic === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={isSelected}
                        className={`ct-pill ${isSelected ? "is-selected" : ""}`}
                        onClick={() => setTopic(option.key)}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <label className="ct-label" htmlFor="contact-name">Your name</label>
              <input
                id="contact-name"
                className="ct-input"
                value={name}
                maxLength={120}
                disabled={!user}
                onChange={(event) => setName(event.target.value)}
                placeholder="Optional"
                autoComplete="name"
              />

              <label className="ct-label" htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                className="ct-input ct-textarea"
                value={message}
                maxLength={MAX_CONTACT_MESSAGE_LENGTH}
                disabled={!user}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="What happened, what you expected, and the page you were on helps a ton."
              />
              <p className={`ct-count ${isMessageLongEnough ? "is-ok" : ""}`}>
                {trimmedLength}/{MAX_CONTACT_MESSAGE_LENGTH}
                {isMessageLongEnough ? "" : ` · at least ${MIN_CONTACT_MESSAGE_LENGTH}`}
              </p>

              {errorMessage ? <p className="ct-error" role="alert">{errorMessage}</p> : null}

              <button type="submit" className="ct-btn ct-btn-primary" disabled={!canSend}>
                <Send size={17} strokeWidth={2.8} />
                {sendState === "sending" ? "Sending…" : "Send message"}
              </button>
              {user ? <p className="ct-small">Sent from {user.email}. Only the Devora team sees it.</p> : null}
            </form>
          )}
        </section>

        {/* 5. Email card */}
        <EmailCard />
      </div>
    </div>
  );
}
