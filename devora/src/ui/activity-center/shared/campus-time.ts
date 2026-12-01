// Campus clock for the Campus Hub: today's date, weekday and minute in Dearborn (America/Detroit),
// whatever time zone the viewer is in, plus small date helpers for deadlines and countdowns.
// useCampusNow() starts as null so server HTML and the first client paint match, then ticks each minute.

"use client";

// ===== IMPORTS =====

import { useEffect, useState } from "react";

// ===== NAMED CONSTANTS =====

const CAMPUS_TIME_ZONE = "America/Detroit";
// Manipulate here: how often "Open now" and countdowns refresh
const REFRESH_INTERVAL_MS = 60_000;
const MILLISECONDS_PER_DAY = 86_400_000;
const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

// ===== TYPES =====

export type CampusNow = {
  // "2026-12-01"
  dateKey: string;
  // 0 = Sunday … 6 = Saturday
  weekday: number;
  // Minutes since midnight, 0–1439
  minutes: number;
};

// ===== HELPER FUNCTIONS =====

/**
 * Read the campus date and time for a moment.
 * @param moment - The instant to read (defaults to now)
 * @returns Date key, weekday and minute of day in Dearborn
 */
export function readCampusNow(moment: Date = new Date()): CampusNow {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CAMPUS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(moment);
  const readPart = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";

  return {
    dateKey: `${readPart("year")}-${readPart("month")}-${readPart("day")}`,
    weekday: WEEKDAY_INDEX[readPart("weekday")] ?? 0,
    minutes: Number(readPart("hour")) * 60 + Number(readPart("minute")),
  };
}

// "2027-01-17" → milliseconds at UTC midnight, so day differences ignore daylight saving
function readDateKeyTime(dateKey: string): number {
  const [year, month, day] = dateKey.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

/**
 * Whole days from one date key to another (negative when `toKey` is earlier).
 */
export function daysBetween(fromKey: string, toKey: string): number {
  return Math.round((readDateKeyTime(toKey) - readDateKeyTime(fromKey)) / MILLISECONDS_PER_DAY);
}

/**
 * "2027-01-17" → "Sun, Jan 17" (or "Jan 17" without the weekday).
 */
export function formatDateKey(dateKey: string, withWeekday = true): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: withWeekday ? "short" : undefined,
    month: "short",
    day: "numeric",
  }).format(new Date(readDateKeyTime(dateKey)));
}

/**
 * Countdown words for a number of days away: "Today", "Tomorrow", "In 9 days", "Passed".
 */
export function formatDaysAway(daysAway: number): string {
  if (daysAway < 0) return "Passed";
  if (daysAway === 0) return "Today";
  if (daysAway === 1) return "Tomorrow";
  return `In ${daysAway} days`;
}

/**
 * 1260 → "9 PM", 570 → "9:30 AM".
 */
export function formatMinutesOfDay(minutesOfDay: number): string {
  const hours24 = Math.floor(minutesOfDay / 60) % 24;
  const minutes = minutesOfDay % 60;
  const suffix = hours24 < 12 ? "AM" : "PM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return minutes === 0 ? `${hours12} ${suffix}` : `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

// ===== HOOK =====

/**
 * Campus "now", refreshed every minute. Null until mounted (avoids a server/client mismatch).
 * @returns The current campus time, or null on the first render
 */
export function useCampusNow(): CampusNow | null {
  const [campusNow, setCampusNow] = useState<CampusNow | null>(null);

  useEffect(() => {
    setCampusNow(readCampusNow());
    const timerId = window.setInterval(() => setCampusNow(readCampusNow()), REFRESH_INTERVAL_MS);
    return () => window.clearInterval(timerId);
  }, []);

  return campusNow;
}
