// "Get notified on your phone" prompt + the Settings on/off control for push notifications.
// variant="card": a dismissable card on Messages / Connections. Only shows when there's something to do
//   (notifications can be turned on, or an iPhone needs "Add to Home Screen" first).
// variant="settings": always shows this device's state with the right button or instructions.
// Data: push-notifications.ts (permission, device token).

"use client";

// ===== IMPORTS =====

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

import {
  auth,
  readPushStatus,
  turnOffPushNotifications,
  turnOnPushNotifications,
  type PushStatus,
} from "@/backend/firebase";
import { NbButton, NbCard } from "@/ui/shared/design-law/nb-parts";

// ===== NAMED CONSTANTS =====

const CARD_DISMISSED_STORAGE_KEY = "devora-push-card-dismissed";
const TURN_ON_ERROR_MESSAGE = "Couldn't turn on notifications. Try again in a moment.";

// Words for each state. Manipulate here to change what students read.
const COPY_FOR_STATUS: Record<PushStatus, { title: string; body: string }> = {
  off: {
    title: "Get notified on your phone",
    body: "Know right away when a classmate sends you a connection request or a message.",
  },
  "needs-install": {
    title: "Want Devora notifications on your iPhone?",
    body: "Tap the Share button in Safari, choose “Add to Home Screen”, then open Devora from the new icon and turn notifications on.",
  },
  on: {
    title: "Notifications are on",
    body: "This device gets alerts for new connection requests and messages.",
  },
  blocked: {
    title: "Notifications are blocked",
    body: "Your browser is blocking Devora. Allow notifications for this site in your browser settings, then reload.",
  },
  unsupported: {
    title: "Notifications aren't available here",
    body: "This browser can't show Devora notifications. Try Chrome, Edge, Firefox or Safari.",
  },
  "not-configured": {
    title: "Notifications are coming soon",
    body: "Phone notifications aren't switched on for Devora yet.",
  },
};

// ===== HELPER FUNCTIONS =====

function readCardDismissed(): boolean {
  try {
    return window.localStorage.getItem(CARD_DISMISSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberCardDismissed(): void {
  try {
    window.localStorage.setItem(CARD_DISMISSED_STORAGE_KEY, "1");
  } catch {
    // Can't remember — the card just shows again next visit
  }
}

// The card only appears when the student can actually do something useful
function shouldShowCard(status: PushStatus | null, isDismissed: boolean): boolean {
  if (!status || isDismissed) return false;
  return status === "off" || status === "needs-install";
}

// ===== MAIN COMPONENT =====

export default function PushNotificationPrompt({ variant }: { variant: "card" | "settings" }) {
  const [userId, setUserId] = useState("");
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isDismissed, setIsDismissed] = useState(true);

  // 1. Who's signed in, and what this device can do
  useEffect(() => {
    setIsDismissed(readCardDismissed());
    return onAuthStateChanged(auth, (user) => {
      setUserId(user?.uid ?? "");
      if (!user) {
        setStatus(null);
        return;
      }
      readPushStatus(user.uid)
        .then(setStatus)
        .catch(() => setStatus("unsupported"));
    });
  }, []);

  // 2. Button actions
  const turnOn = async () => {
    if (!userId) return;
    setIsWorking(true);
    setErrorMessage("");
    try {
      setStatus(await turnOnPushNotifications(userId));
    } catch {
      setErrorMessage(TURN_ON_ERROR_MESSAGE);
    } finally {
      setIsWorking(false);
    }
  };

  const turnOff = async () => {
    if (!userId) return;
    setIsWorking(true);
    try {
      setStatus(await turnOffPushNotifications(userId));
    } finally {
      setIsWorking(false);
    }
  };

  const dismissCard = () => {
    rememberCardDismissed();
    setIsDismissed(true);
  };

  // 3. Card variant: hide unless useful
  if (variant === "card" && !shouldShowCard(status, isDismissed)) return null;
  if (!status) return null;

  const copy = COPY_FOR_STATUS[status];
  const isCard = variant === "card";

  return (
    <NbCard className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5 ${isCard ? "mb-8" : ""}`}>
      <span
        aria-hidden="true"
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-nb-ink bg-nb-brand text-[#0a0a0a]"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      </span>

      <div className="min-w-0 flex-1">
        <p className="m-0 text-base font-bold">{isCard ? copy.title : `This device: ${copy.title.toLowerCase()}`}</p>
        <p className="mt-1 text-sm leading-relaxed text-nb-muted">{copy.body}</p>
        {errorMessage ? <p className="mt-1 text-sm font-semibold text-[#b91c1c]">{errorMessage}</p> : null}
      </div>

      <div className="flex shrink-0 flex-wrap gap-2">
        {status === "off" ? (
          <NbButton tone="brand" disabled={isWorking} onClick={() => void turnOn()}>
            Turn on notifications
          </NbButton>
        ) : null}
        {status === "on" && !isCard ? (
          <NbButton tone="white" disabled={isWorking} onClick={() => void turnOff()}>
            Turn off on this device
          </NbButton>
        ) : null}
        {isCard ? (
          <NbButton tone="white" onClick={dismissCard}>
            {status === "needs-install" ? "Got it" : "Not now"}
          </NbButton>
        ) : null}
      </div>
    </NbCard>
  );
}
