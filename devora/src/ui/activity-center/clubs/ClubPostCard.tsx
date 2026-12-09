// One club post (event, promo or update) as a poster card.
// Coloured band with the club name + kind sticker, then title, text, event facts, link and time.
// Styles: club-hub.css (ch- classes). Needs a .ch-root ancestor for colours.

"use client";

// ===== IMPORTS =====

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, CalendarPlus, Check, Clock, ExternalLink, MapPin } from "lucide-react";

import { auth } from "@/backend/firebase/start-firebase";
import { setMyEventGoing, watchEventGoing, type ClubPerson } from "@/backend/firebase/club-people";
import { readMyPublicCard } from "@/backend/firebase/my-public-card";
import type { ClubFeedPost, ClubPostKind } from "@/types/clubs";
import { buildGoogleCalendarUrl } from "@/ui/shared/dates/event-start";
import { FaceStack } from "@/ui/shared/people/PersonFace";

// ===== NAMED CONSTANTS =====

const KIND_LABELS: Record<ClubPostKind, string> = { event: "Event", promo: "Promo", update: "Update" };
const CLUB_PAGE_PATH = "/activity-center/clubs";

// ===== TYPES =====

type ClubPostCardProps = {
  post: ClubFeedPost;
  // Shown only to the post's author / club managers
  onDelete?: (postId: string) => void;
};

// ===== HELPER FUNCTIONS =====

// "2026-12-12" -> "Sat, Dec 12" (noon avoids time-zone day shifts)
function formatEventDate(isoDate: string): string {
  const parsedDate = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsedDate.getTime())) return isoDate;
  return parsedDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function formatPostedAt(createdAt: Date | null): string {
  if (!createdAt) return "Just now";
  return createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

// "Going" button + faces of who's going + Add to Calendar, for club event posts
function EventGoingRow({ post }: { post: ClubFeedPost }) {
  const [goingPeople, setGoingPeople] = useState<ClubPerson[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const myUid = auth.currentUser?.uid ?? "";
  const amGoing = goingPeople.some((person) => person.uid === myUid);
  const calendarUrl = buildGoogleCalendarUrl({
    title: `${post.clubShortName}: ${post.title}`,
    date: post.eventDate ?? "",
    time: post.eventTime,
    location: post.location,
    details: post.text,
  });

  // 1. Live list of who's going
  useEffect(() => watchEventGoing(post.id, setGoingPeople), [post.id]);

  // 2. Going / not going
  const toggleGoing = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const me = await readMyPublicCard();
      if (me) await setMyEventGoing(post.id, me, !amGoing);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="ch-going">
      <button type="button" className={`ch-going-btn ${amGoing ? "is-going" : ""}`} aria-pressed={amGoing} disabled={!myUid || isSaving} onClick={() => void toggleGoing()}>
        {amGoing ? <><Check size={14} aria-hidden="true" /> Going</> : "I'm going"}
      </button>
      <FaceStack people={goingPeople} />
      {goingPeople.length > 0 ? <span className="ch-going-count">{goingPeople.length} going</span> : null}
      {calendarUrl ? (
        <a className="ch-going-cal" href={calendarUrl} target="_blank" rel="noopener noreferrer">
          <CalendarPlus size={14} aria-hidden="true" /> Calendar
        </a>
      ) : null}
    </div>
  );
}

// ===== MAIN COMPONENT =====

export default function ClubPostCard({ post, onDelete }: ClubPostCardProps) {
  const isEvent = post.kind === "event";

  return (
    <article className="ch-post" data-kind={post.kind}>
      {/* 1. Band: club + kind */}
      <div className="ch-post-band">
        <Link className="ch-post-club" href={`${CLUB_PAGE_PATH}/${encodeURIComponent(post.clubId)}`}>
          {post.clubShortName || post.clubName}
        </Link>
        <span className="ch-post-kind">{KIND_LABELS[post.kind]}</span>
      </div>

      {/* 2. Flyer / poster */}
      {post.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="ch-post-image" src={post.imageUrl} alt={`${post.clubShortName || post.clubName}: ${post.title}`} loading="lazy" />
      ) : null}

      <div className="ch-post-body">
        {/* 3. Title + text */}
        <h3 className="ch-post-title">{post.title}</h3>
        <p className="ch-post-text">{post.text}</p>

        {/* 4. Event facts */}
        {isEvent ? (
          <div className="ch-post-facts">
            {post.eventDate ? <span className="ch-fact"><Calendar size={14} aria-hidden="true" />{formatEventDate(post.eventDate)}</span> : null}
            {post.eventTime ? <span className="ch-fact"><Clock size={14} aria-hidden="true" />{post.eventTime}</span> : null}
            {post.location ? <span className="ch-fact"><MapPin size={14} aria-hidden="true" />{post.location}</span> : null}
          </div>
        ) : null}

        {/* RSVP: who's going + Add to Calendar */}
        {isEvent ? <EventGoingRow post={post} /> : null}

        {/* 5. Footer: link, time, delete */}
        <div className="ch-post-foot">
          <span>{formatPostedAt(post.createdAt)}</span>
          {post.link ? (
            <a className="ch-post-link" href={post.link} target="_blank" rel="noopener noreferrer">
              {isEvent ? "RSVP / details" : "Open link"} <ExternalLink size={13} aria-hidden="true" />
            </a>
          ) : null}
          {onDelete ? (
            <button type="button" className="ch-link-button" onClick={() => onDelete(post.id)}>Delete</button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
