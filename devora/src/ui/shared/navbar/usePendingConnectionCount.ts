// Live number of connection requests waiting on the signed-in student, for the navbar badge.
// Signed out = 0. Follows sign-in/sign-out and stops listening when the navbar unmounts.

"use client";

// ===== IMPORTS =====

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

import { auth, watchPendingIncomingCount } from "@/backend/firebase";

// ===== MAIN HOOK =====

export function usePendingConnectionCount(): number {
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    let stopWatchingRequests: (() => void) | null = null;

    // 1. Each time the signed-in user changes, swap the Firestore listener
    const stopWatchingAuth = onAuthStateChanged(auth, (user) => {
      stopWatchingRequests?.();
      stopWatchingRequests = null;

      // 2. Signed out → no badge
      if (!user) {
        setPendingCount(0);
        return;
      }

      // 3. Signed in → keep the count live
      stopWatchingRequests = watchPendingIncomingCount(user.uid, setPendingCount);
    });

    return () => {
      stopWatchingAuth();
      stopWatchingRequests?.();
    };
  }, []);

  return pendingCount;
}
