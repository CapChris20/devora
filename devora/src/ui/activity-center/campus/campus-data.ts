// Campus basics data: student services with weekly hours, buildings, and the academic calendar.
// Loads campus-info.json, keeps only official links, parses hours ("Mon–Thu 08:00–20:00") into
// weekday/minute blocks, and answers "is it open now?" and "which courses have drop-in tutoring?".
// Source: official public umdearborn.edu pages (collected Dec 1, 2026).
// Manipulate here: replace campus-info.json to refresh; the shapes are the exported types below.

// ===== IMPORTS =====

import rawCampusInfo from "./campus-info.json";
import { formatMinutesOfDay, type CampusNow } from "../shared/campus-time";

// ===== NAMED CONSTANTS =====

export const SERVICE_CATEGORIES = [
  { key: "tutoring", label: "Tutoring" },
  { key: "labs", label: "Labs" },
  { key: "library", label: "Library" },
  { key: "printing", label: "Printing" },
  { key: "it", label: "IT help" },
  { key: "dining", label: "Food" },
  { key: "health", label: "Health" },
  { key: "career", label: "Career" },
  { key: "advising", label: "Advising" },
  { key: "other", label: "Other" },
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number]["key"];

// Only official UM-Dearborn hosts are ever rendered as links.
const ALLOWED_URL_PREFIXES = [
  "https://umdearborn.edu/",
  "https://library.umd.umich.edu/",
  "https://umdearborn.teamdynamix.com/",
  "https://catalog.umd.umich.edu/",
];
const MAX_TEXT_LENGTH = 300;
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^(\d{2}):(\d{2})$/;
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE_PATTERN = /^\d{3}-\d{3}-\d{4}$/;
// "CIS 150, 200, 275" → CIS 150, CIS 200, CIS 275
const COURSE_LIST_PATTERN = /\b([A-Z]{2,5}) (\d{3,4})((?:\s*,\s*\d{3,4})*)/g;
const DROP_IN_NAME_PREFIX = "ELC Drop-in Tutoring";

// ===== TYPES =====

type RawHours = { days?: unknown; open?: unknown; close?: unknown };
type RawService = {
  name?: unknown;
  category?: unknown;
  location?: unknown;
  hours?: unknown;
  term?: unknown;
  contact?: unknown;
  url?: unknown;
};
type RawBuilding = { code?: unknown; name?: unknown; address?: unknown; whatsInside?: unknown; url?: unknown };
type RawCalendarEntry = { term?: unknown; event?: unknown; date?: unknown; endDate?: unknown; url?: unknown };

export type HoursBlock = {
  // "Mon–Thu" as published
  daysLabel: string;
  // 0 = Sunday … 6 = Saturday
  weekdays: number[];
  openMinutes: number;
  closeMinutes: number;
};

export type ContactItem = { kind: "phone" | "email"; value: string; href: string };

export type CampusService = {
  id: string;
  name: string;
  category: ServiceCategory;
  location: string | null;
  hours: HoursBlock[];
  // Which term the hours are for, e.g. "Fall 2026" or "Not term-specific (current posted hours)"
  term: string;
  contacts: ContactItem[];
  url: string;
};

export type CampusBuilding = {
  code: string;
  name: string;
  address: string | null;
  whatsInside: string[];
  url: string;
};

export type CalendarEntry = {
  id: string;
  term: string;
  event: string;
  // "2027-01-06"
  date: string;
  endDate: string | null;
  url: string;
};

export type OpenStatus =
  | { state: "open"; label: string }
  | { state: "closed"; label: string }
  | { state: "unknown"; label: string };

export type DropInTutoring = { serviceName: string; location: string | null; url: string };

// ===== HELPER FUNCTIONS =====

function readText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, MAX_TEXT_LENGTH);
}

function readOfficialUrl(value: unknown): string | null {
  const urlText = readText(value);
  return ALLOWED_URL_PREFIXES.some((prefix) => urlText.startsWith(prefix)) ? urlText : null;
}

function readTextList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(readText).filter(Boolean);
}

function readMinutes(value: unknown): number | null {
  const match = TIME_PATTERN.exec(readText(value));
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

// "Mon–Thu" → [1,2,3,4]; "Fri" → [5]; anything else → []
function readWeekdays(daysLabel: string): number[] {
  const [startName, endName] = daysLabel.split(/[–-]/).map((part) => part.trim());
  const startIndex = DAY_NAMES.indexOf(startName);
  const endIndex = endName ? DAY_NAMES.indexOf(endName) : startIndex;
  if (startIndex < 0 || endIndex < 0) return [];

  const weekdays: number[] = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const weekday = (startIndex + offset) % 7;
    weekdays.push(weekday);
    if (weekday === endIndex) break;
  }
  return weekdays;
}

function toHoursBlock(raw: RawHours): HoursBlock | null {
  const daysLabel = readText(raw.days);
  const weekdays = readWeekdays(daysLabel);
  const openMinutes = readMinutes(raw.open);
  const closeMinutes = readMinutes(raw.close);
  if (weekdays.length === 0 || openMinutes === null || closeMinutes === null || closeMinutes <= openMinutes) {
    return null;
  }
  return { daysLabel, weekdays, openMinutes, closeMinutes };
}

// "313-593-5512; slc.scheduling@umich.edu" → a phone item and an email item; anything else is dropped
function readContacts(value: unknown): ContactItem[] {
  return readText(value)
    .split(";")
    .map((part) => part.trim())
    .flatMap((part): ContactItem[] => {
      if (PHONE_PATTERN.test(part)) return [{ kind: "phone", value: part, href: `tel:+1${part.replace(/-/g, "")}` }];
      if (EMAIL_PATTERN.test(part)) return [{ kind: "email", value: part, href: `mailto:${part}` }];
      return [];
    });
}

function isServiceCategory(value: string): value is ServiceCategory {
  return SERVICE_CATEGORIES.some((category) => category.key === value);
}

function toService(raw: RawService, index: number): CampusService | null {
  const name = readText(raw.name);
  const category = readText(raw.category);
  const url = readOfficialUrl(raw.url);
  if (!name || !isServiceCategory(category) || !url) return null;

  const rawHours = Array.isArray(raw.hours) ? (raw.hours as RawHours[]) : [];
  return {
    id: `${index}-${name}`,
    name,
    category,
    location: readText(raw.location) || null,
    hours: rawHours.map(toHoursBlock).filter((block): block is HoursBlock => block !== null),
    term: readText(raw.term),
    contacts: readContacts(raw.contact),
    url,
  };
}

function toBuilding(raw: RawBuilding): CampusBuilding | null {
  const code = readText(raw.code);
  const name = readText(raw.name);
  const url = readOfficialUrl(raw.url);
  if (!code || !name || !url) return null;
  return { code, name, address: readText(raw.address) || null, whatsInside: readTextList(raw.whatsInside), url };
}

function toCalendarEntry(raw: RawCalendarEntry, index: number): CalendarEntry | null {
  const event = readText(raw.event);
  const date = readText(raw.date);
  const endDate = readText(raw.endDate);
  const url = readOfficialUrl(raw.url);
  if (!event || !DATE_KEY_PATTERN.test(date) || !url) return null;
  return {
    id: `${index}-${date}`,
    term: readText(raw.term),
    event,
    date,
    endDate: DATE_KEY_PATTERN.test(endDate) ? endDate : null,
    url,
  };
}

// ===== OPEN-NOW LOGIC =====

/**
 * Is a service open right now, and when does that change?
 * @param service - The service with its weekly hours
 * @param campusNow - Current campus weekday and minute
 * @returns "open" with its closing time, "closed" with its next opening, or "unknown" when no hours are listed
 */
export function readOpenStatus(service: CampusService, campusNow: CampusNow): OpenStatus {
  if (service.hours.length === 0) return { state: "unknown", label: "Hours not listed" };

  const openBlockNow = service.hours.find(
    (block) =>
      block.weekdays.includes(campusNow.weekday) &&
      campusNow.minutes >= block.openMinutes &&
      campusNow.minutes < block.closeMinutes
  );
  if (openBlockNow) {
    return { state: "open", label: `Open now · until ${formatMinutesOfDay(openBlockNow.closeMinutes)}` };
  }

  // Look ahead up to a week for the next opening, today first
  for (let dayOffset = 0; dayOffset < 7; dayOffset += 1) {
    const weekday = (campusNow.weekday + dayOffset) % 7;
    const nextOpenMinutes = service.hours
      .filter((block) => block.weekdays.includes(weekday))
      .map((block) => block.openMinutes)
      .filter((openMinutes) => dayOffset > 0 || openMinutes > campusNow.minutes)
      .sort((first, second) => first - second)[0];
    if (nextOpenMinutes !== undefined) {
      const dayWord = dayOffset === 0 ? "today" : dayOffset === 1 ? "tomorrow" : DAY_NAMES[weekday];
      return { state: "closed", label: `Closed · opens ${dayWord} ${formatMinutesOfDay(nextOpenMinutes)}` };
    }
  }
  return { state: "closed", label: "Closed" };
}

/**
 * "Mon–Thu · 8 AM–8 PM" for one hours block.
 */
export function formatHoursBlock(block: HoursBlock): string {
  return `${block.daysLabel} · ${formatMinutesOfDay(block.openMinutes)}–${formatMinutesOfDay(block.closeMinutes)}`;
}

// ===== MAIN EXPORTS =====

const typedCampusInfo = rawCampusInfo as {
  collectedOn?: unknown;
  services?: RawService[];
  buildings?: RawBuilding[];
  calendar?: RawCalendarEntry[];
};

export const CAMPUS_INFO_COLLECTED_ON = readText(typedCampusInfo.collectedOn);

export const CAMPUS_SERVICES: CampusService[] = (typedCampusInfo.services ?? [])
  .map(toService)
  .filter((service): service is CampusService => service !== null);

export const CAMPUS_BUILDINGS: CampusBuilding[] = (typedCampusInfo.buildings ?? [])
  .map(toBuilding)
  .filter((building): building is CampusBuilding => building !== null);

// Sorted by date so "next deadline" and the upcoming list read in order
export const CAMPUS_CALENDAR: CalendarEntry[] = (typedCampusInfo.calendar ?? [])
  .map(toCalendarEntry)
  .filter((entry): entry is CalendarEntry => entry !== null)
  .sort((first, second) => first.date.localeCompare(second.date));

// Normalized course code ("CIS350") → the drop-in tutoring that lists it (Engineering Learning Center)
export const DROP_IN_TUTORING_BY_COURSE: Map<string, DropInTutoring> = (() => {
  const tutoringByCourse = new Map<string, DropInTutoring>();
  for (const service of CAMPUS_SERVICES) {
    if (!service.name.startsWith(DROP_IN_NAME_PREFIX)) continue;
    for (const match of Array.from(service.name.matchAll(COURSE_LIST_PATTERN))) {
      const [, subject, firstNumber, moreNumbers] = match;
      const courseNumbers = [firstNumber, ...(moreNumbers.match(/\d{3,4}/g) ?? [])];
      for (const courseNumber of courseNumbers) {
        const normalizedCode = `${subject}${courseNumber}`;
        if (!tutoringByCourse.has(normalizedCode)) {
          tutoringByCourse.set(normalizedCode, { serviceName: service.name, location: service.location, url: service.url });
        }
      }
    }
  }
  return tutoringByCourse;
})();
