// "Happening now" strip at the top of Campus Hub: campus events and club events that are live
// or start in the next few hours — "LIVE · ACM workshop · ELB 1030" or "In 25 min · …", each with Add to Calendar.
// Hidden when nothing is coming up. Chips slide in with GSAP; the live dot pulses (CSS).

"use client";

// ===== IMPORTS =====

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { CalendarPlus, MapPin } from "lucide-react";

import { watchLatestClubPosts } from "@/backend/firebase/club-posts";
import type { ClubFeedPost } from "@/types/clubs";
import { buildGoogleCalendarUrl, readEventStart } from "@/ui/shared/dates/event-start";
import { useActivityCenter } from "../ActivityCenterContext";
import "./happening-now.css";

// ===== NAMED CONSTANTS =====

const MINUTE_MS = 60 * 1000;
// Manipulate here: how long after starting an event still counts as "live", and how far ahead we look
const STILL_LIVE_FOR_MS = 90 * MINUTE_MS;
const LOOK_AHEAD_MS = 6 * 60 * MINUTE_MS;
const MAX_CHIPS = 4;
// Re-check the clock every minute so "in 25 min" counts down
const CLOCK_TICK_MS = MINUTE_MS;

// ===== TYPES =====

type UpcomingItem = {
  key: string;
  title: string;
  location: string;
  startMs: number;
  calendarUrl: string;
};

// ===== HELPER FUNCTIONS =====

function readWhenLabel(startMs: number, nowMs: number): string {
  const minutesAway = Math.round((startMs - nowMs) / MINUTE_MS);
  if (minutesAway <= 0) return "Live";
  if (minutesAway < 60) return `In ${minutesAway} min`;
  return new Date(startMs).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function isInWindow(startMs: number, nowMs: number): boolean {
  const startedRecently = startMs <= nowMs && nowMs - startMs < STILL_LIVE_FOR_MS;
  const startsSoon = startMs > nowMs && startMs - nowMs < LOOK_AHEAD_MS;
  return startedRecently || startsSoon;
}

function clubPostToItem(post: ClubFeedPost): UpcomingItem | null {
  if (post.kind !== "event" || !post.eventDate) return null;
  const eventStart = readEventStart({ date: post.eventDate, time: post.eventTime });
  if (!eventStart) return null;
  const title = `${post.clubShortName}: ${post.title}`;
  return {
    key: `club-${post.id}`,
    title,
    location: post.location ?? "",
    startMs: eventStart.getTime(),
    calendarUrl: buildGoogleCalendarUrl({ title, date: post.eventDate, time: post.eventTime, location: post.location, details: post.text }),
  };
}

// ===== MAIN COMPONENT =====

export default function HappeningNow() {
  const { events } = useActivityCenter();
  const [clubPosts, setClubPosts] = useState<ClubFeedPost[]>([]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const stripRef = useRef<HTMLDivElement>(null);

  // 1. Club event posts (campus events already come from the Campus Hub context)
  useEffect(() => watchLatestClubPosts(setClubPosts, () => undefined), []);

  // 2. Tick the clock
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), CLOCK_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  // 3. What's live or starting soon
  const upcomingItems = useMemo(() => {
    const campusItems: UpcomingItem[] = events.flatMap((event) => {
      const eventStart = readEventStart(event);
      if (!eventStart) return [];
      return [{
        key: `event-${event.id}`,
        title: event.title,
        location: event.location,
        startMs: eventStart.getTime(),
        calendarUrl: buildGoogleCalendarUrl({ ...event, details: event.description }),
      }];
    });
    const clubItems = clubPosts.map(clubPostToItem).filter((item): item is UpcomingItem => item !== null);
    return [...campusItems, ...clubItems]
      .filter((item) => isInWindow(item.startMs, nowMs))
      .sort((first, second) => first.startMs - second.startMs)
      .slice(0, MAX_CHIPS);
  }, [events, clubPosts, nowMs]);

  // 4. Chips slide in when the list changes
  const itemKeys = upcomingItems.map((item) => item.key).join("|");
  useEffect(() => {
    const chips = stripRef.current?.querySelectorAll(".hn-chip");
    const canAnimate = chips && chips.length > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canAnimate) return;
    gsap.fromTo(chips, { x: -24, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity,visibility" });
  }, [itemKeys]);

  if (upcomingItems.length === 0) return null;

  return (
    <section className="hn-strip" aria-label="Happening now on campus">
      <div ref={stripRef} className="hn-inner">
        <span className="hn-label"><span className="hn-live-dot" aria-hidden="true" />Happening now</span>
        {upcomingItems.map((item) => {
          const whenLabel = readWhenLabel(item.startMs, nowMs);
          const isLive = whenLabel === "Live";
          return (
            <div key={item.key} className={`hn-chip ${isLive ? "is-live" : ""}`}>
              <span className="hn-when">{whenLabel}</span>
              <span className="hn-title">{item.title}</span>
              {item.location ? <span className="hn-where"><MapPin size={12} aria-hidden="true" />{item.location}</span> : null}
              {item.calendarUrl ? (
                <a className="hn-cal" href={item.calendarUrl} target="_blank" rel="noopener noreferrer" aria-label={`Add ${item.title} to Google Calendar`}>
                  <CalendarPlus size={15} />
                </a>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
