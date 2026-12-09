// When does an event START? Turns the free-text time students type ("6:00 PM", "6–7:30 PM", "18:00", "noon")
// plus the event's day into a real Date. Also builds "Add to Google Calendar" links.

// ===== IMPORTS =====

import { readEventDay } from "./event-dates";

// ===== NAMED CONSTANTS =====

// Only the start of the time text matters, and the regex never sees more than this many characters
const MAX_TIME_TEXT_LENGTH = 40;
const NOON_MINUTES = 12 * 60;
const DEFAULT_EVENT_LENGTH_MINUTES = 60;
const GOOGLE_CALENDAR_URL = "https://calendar.google.com/calendar/render";
const MAX_CALENDAR_DETAILS_LENGTH = 800;

// ===== TYPES =====

type EventTimingFields = { date?: string; mon?: string; day?: string; time?: string | null };

export type CalendarEventInput = EventTimingFields & {
  title: string;
  location?: string | null;
  details?: string;
};

// ===== HELPER FUNCTIONS =====

function padTwo(someNumber: number): string {
  return String(someNumber).padStart(2, "0");
}

// 2026-12-08 18:30 → "20261208T183000" (no "Z": Google reads it in the student's own time zone)
function toCalendarTimeText(someDate: Date): string {
  return `${someDate.getFullYear()}${padTwo(someDate.getMonth() + 1)}${padTwo(someDate.getDate())}T${padTwo(someDate.getHours())}${padTwo(someDate.getMinutes())}00`;
}

function toCalendarDayText(someDate: Date): string {
  return `${someDate.getFullYear()}${padTwo(someDate.getMonth() + 1)}${padTwo(someDate.getDate())}`;
}

// ===== MAIN FUNCTIONS =====

/**
 * Minutes after midnight that a time text starts at, or null when there's no clock time ("TBA", "All day").
 * "6:00 PM" → 1080, "6–7:30 PM" → 1080 (the PM carries back), "18:00" → 1080, "noon" → 720.
 */
export function readStartMinutes(timeText: string | null | undefined): number | null {
  const cappedText = (timeText ?? "").slice(0, MAX_TIME_TEXT_LENGTH).toLowerCase();
  if (cappedText.includes("noon")) return NOON_MINUTES;

  const firstClockTime = cappedText.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  if (!firstClockTime) return null;

  const hourNumber = Number(firstClockTime[1]);
  const minuteNumber = Number(firstClockTime[2] ?? 0);
  if (hourNumber > 23 || minuteNumber > 59) return null;

  // "6–7:30 PM": no am/pm right after the first time, so use the first am/pm anywhere in the text
  const dayHalf = firstClockTime[3] ?? cappedText.match(/\b(am|pm)\b/)?.[1] ?? "";
  const isAfternoon = dayHalf === "pm" && hourNumber < 12;
  const isMidnightHour = dayHalf === "am" && hourNumber === 12;
  let hourOfDay = hourNumber;
  if (isAfternoon) hourOfDay = hourNumber + 12;
  if (isMidnightHour) hourOfDay = 0;
  return hourOfDay * 60 + minuteNumber;
}

/**
 * The exact moment an event starts, or null when its day or time can't be read.
 */
export function readEventStart(event: EventTimingFields, today: Date = new Date()): Date | null {
  const eventDay = readEventDay(event, today);
  const startMinutes = readStartMinutes(event.time);
  if (!eventDay || startMinutes === null) return null;
  const eventStart = new Date(eventDay);
  eventStart.setMinutes(startMinutes);
  return eventStart;
}

/**
 * "Add to Google Calendar" link. Uses the start time when we can read it (1-hour block), otherwise an all-day event.
 * @returns The link, or "" when the event has no readable day
 */
export function buildGoogleCalendarUrl(event: CalendarEventInput): string {
  const eventDay = readEventDay(event);
  if (!eventDay) return "";

  const eventStart = readEventStart(event);
  let datesText = "";
  if (eventStart) {
    const eventEnd = new Date(eventStart.getTime() + DEFAULT_EVENT_LENGTH_MINUTES * 60 * 1000);
    datesText = `${toCalendarTimeText(eventStart)}/${toCalendarTimeText(eventEnd)}`;
  } else {
    const nextDay = new Date(eventDay);
    nextDay.setDate(nextDay.getDate() + 1);
    datesText = `${toCalendarDayText(eventDay)}/${toCalendarDayText(nextDay)}`;
  }

  const calendarParams = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: datesText,
    details: `${(event.details ?? "").slice(0, MAX_CALENDAR_DETAILS_LENGTH)}\n\nFrom Devora`,
    location: event.location ?? "",
  });
  return `${GOOGLE_CALENDAR_URL}?${calendarParams.toString()}`;
}
