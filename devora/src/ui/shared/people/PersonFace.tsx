// A student's round face: their photo, or initials on a Devora gradient. Optional green "online" dot.
// FaceStack shows a few overlapping faces plus "+N" (used for "12 going" and club members).
// Styles: people.css (pf- classes).

"use client";

// ===== IMPORTS =====

import { useState } from "react";

import { useIsOnline } from "./useIsOnline";
import "./people.css";

// ===== NAMED CONSTANTS =====

const TONE_COUNT = 4;
const DEFAULT_STACK_SIZE = 5;

type FaceSize = "xs" | "sm" | "md" | "lg";

// ===== HELPER FUNCTIONS =====

function readInitials(name: string): string {
  const nameParts = name.trim().split(/\s+/).filter(Boolean);
  if (nameParts.length === 0) return "?";
  if (nameParts.length === 1) return nameParts[0].slice(0, 2).toUpperCase();
  return `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase();
}

// Same name → same colour every time
function readToneIndex(name: string): number {
  let letterTotal = 0;
  for (const letter of name) letterTotal += letter.charCodeAt(0);
  return letterTotal % TONE_COUNT;
}

// ===== MAIN COMPONENTS =====

/**
 * One face. Pass uid + showOnlineDot to check whether they're online right now.
 */
export default function PersonFace({
  name,
  photoUrl,
  size = "md",
  uid,
  showOnlineDot = false,
}: {
  name: string;
  photoUrl?: string;
  size?: FaceSize;
  uid?: string;
  showOnlineDot?: boolean;
}) {
  const isOnline = useIsOnline(showOnlineDot && uid ? uid : "");
  const [photoFailed, setPhotoFailed] = useState(false);
  const showPhoto = Boolean(photoUrl) && !photoFailed;


  return (
    <span className={`pf-face pf-${size} pf-tone-${readToneIndex(name)}`} title={name}>
      {showPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl} alt="" onError={() => setPhotoFailed(true)} />
      ) : (
        <span aria-hidden="true">{readInitials(name)}</span>
      )}
      {isOnline ? <span className="pf-online" aria-label="Online now" /> : null}
    </span>
  );
}

/**
 * A few overlapping faces and "+N" for the rest.
 */
export function FaceStack({
  people,
  maxFaces = DEFAULT_STACK_SIZE,
}: {
  people: Array<{ uid: string; name: string; photoUrl?: string }>;
  maxFaces?: number;
}) {
  const shownPeople = people.slice(0, maxFaces);
  const hiddenCount = people.length - shownPeople.length;
  if (people.length === 0) return null;

  return (
    <span className="pf-stack">
      {shownPeople.map((person) => (
        <PersonFace key={person.uid} name={person.name} photoUrl={person.photoUrl} size="xs" />
      ))}
      {hiddenCount > 0 ? <span className="pf-more">+{hiddenCount}</span> : null}
    </span>
  );
}
