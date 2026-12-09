// While a signed-in student has Devora open, ping /presence/{uid} every couple of minutes so classmates see a green dot.
// Respects Settings → "Show when I'm online": when it's off, the presence doc is deleted instead.

"use client";

import { useEffect } from "react";

import { getUserProfile, resolveUserPreferences } from "@/backend/firebase/user-profile";
import { pingMyPresence, PRESENCE_PING_EVERY_MS } from "@/backend/firebase/presence";

/**
 * @param myUid - The signed-in student ("" = signed out, nothing happens)
 */
export function useOnlineHeartbeat(myUid: string): void {
  useEffect(() => {
    if (!myUid) return;
    let isSharing = true;
    let timer = 0;

    // 1. Read the Settings toggle once, then ping right away
    const startPinging = async () => {
      const myProfile = await getUserProfile(myUid).catch(() => null);
      isSharing = resolveUserPreferences(myProfile?.preferences).showOnlineStatus;
      await pingMyPresence(myUid, isSharing).catch(() => undefined);
      // 2. Keep pinging only while sharing is on and the tab is visible
      if (!isSharing) return;
      timer = window.setInterval(() => {
        if (document.visibilityState === "visible") void pingMyPresence(myUid, true).catch(() => undefined);
      }, PRESENCE_PING_EVERY_MS);
    };
    void startPinging();

    return () => window.clearInterval(timer);
  }, [myUid]);
}
