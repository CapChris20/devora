// "I'm a member" button + faces of the club's members, on each club's page.
// Members add themselves (clubs/{clubId}/members/{uid}); no approval needed. Styles: club-hub.css.

"use client";

// ===== IMPORTS =====

import { useEffect, useState } from "react";
import { Check, UserPlus } from "lucide-react";

import { auth } from "@/backend/firebase/start-firebase";
import { setMyClubMembership, watchClubMembers, type ClubPerson } from "@/backend/firebase/club-people";
import { readMyPublicCard } from "@/backend/firebase/my-public-card";
import { FaceStack } from "@/ui/shared/people/PersonFace";

// ===== MAIN COMPONENT =====

export default function ClubMembersRow({ clubId }: { clubId: string }) {
  const [members, setMembers] = useState<ClubPerson[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const myUid = auth.currentUser?.uid ?? "";
  const amMember = members.some((member) => member.uid === myUid);

  // 1. Live member list
  useEffect(() => watchClubMembers(clubId, setMembers), [clubId]);

  // 2. Join / leave
  const toggleMembership = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const me = await readMyPublicCard();
      if (me) await setMyClubMembership(clubId, me, !amMember);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="ch-members">
      <button
        type="button"
        className={`ch-going-btn ${amMember ? "is-going" : ""}`}
        aria-pressed={amMember}
        disabled={!myUid || isSaving}
        onClick={() => void toggleMembership()}
      >
        {amMember ? <><Check size={14} aria-hidden="true" /> Member</> : <><UserPlus size={14} aria-hidden="true" /> I&apos;m a member</>}
      </button>
      <FaceStack people={members} maxFaces={8} />
      <span className="ch-members-count">
        {members.length === 0 ? "No members on Devora yet" : `${members.length} ${members.length === 1 ? "member" : "members"} on Devora`}
      </span>
    </div>
  );
}
