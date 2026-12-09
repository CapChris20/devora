// Extra buttons on the right side of the top bar: ⌘K search and the notification bell.
// Also keeps the signed-in student's "online" green dot fresh (useOnlineHeartbeat).

"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "@/backend/firebase/start-firebase";
import GlobalSearch from "./GlobalSearch";
import NotificationBell from "./NotificationBell";
import { useOnlineHeartbeat } from "./useOnlineHeartbeat";
import "./nav-extras.css";

export default function NavExtras() {
  const [myUid, setMyUid] = useState("");

  // 1. Who's signed in
  useEffect(() => onAuthStateChanged(auth, (user) => setMyUid(user?.uid ?? "")), []);

  // 2. Tell classmates I'm online (respects Settings)
  useOnlineHeartbeat(myUid);

  // 3. Search + bell, only for signed-in students
  if (!myUid) return null;
  return (
    <>
      <GlobalSearch />
      <NotificationBell myUid={myUid} />
    </>
  );
}
