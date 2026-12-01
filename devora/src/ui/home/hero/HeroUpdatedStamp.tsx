// Small "Updated Nov 30, 8:21 PM · abc1234" pill in the hero footer.
// Shows when the version you're looking at was deployed, so it's easy to confirm a phone
// (or the Home Screen app) picked up the latest deploy. Values are stamped at build time in next.config.mjs.
// Rendered in the browser only: Next computes the build time in more than one build process,
// so printing it in the server HTML too would make the two copies disagree (hydration error).

"use client";

import { useEffect, useState } from "react";

// ===== NAMED CONSTANTS =====

// Campus time zone, fixed so the server and the browser print the exact same text
const CAMPUS_TIME_ZONE = "America/Detroit";

// ===== HELPER FUNCTIONS =====

function formatBuildTime(isoTime: string | undefined): string {
  if (!isoTime) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: CAMPUS_TIME_ZONE,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(isoTime));
}

// ===== MAIN COMPONENT =====

export default function HeroUpdatedStamp() {
  const [updatedAt, setUpdatedAt] = useState("");
  const commit = process.env.NEXT_PUBLIC_BUILD_COMMIT ?? "";

  useEffect(() => {
    setUpdatedAt(formatBuildTime(process.env.NEXT_PUBLIC_BUILD_TIME));
  }, []);

  if (!updatedAt) return null;

  return (
    <p className="hp-updated" title="When this version of Devora went live">
      <span className="hp-updated-dot" aria-hidden="true" />
      <span>Updated {updatedAt}</span>
      {commit ? <span className="hp-updated-commit">· {commit}</span> : null}
    </p>
  );
}
