// Is this classmate online right now? (green dot). Reads /presence/{uid} once per mount — see presence.ts.

"use client";

import { useEffect, useState } from "react";

import { isStudentOnline } from "@/backend/firebase/presence";

/**
 * @param userId - The classmate's uid ("" = don't check)
 * @returns true while their last ping is recent
 */
export function useIsOnline(userId: string): boolean {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let isStillShown = true;
    void isStudentOnline(userId).then((online) => {
      if (isStillShown) setIsOnline(online);
    });
    return () => {
      isStillShown = false;
    };
  }, [userId]);

  return isOnline;
}
