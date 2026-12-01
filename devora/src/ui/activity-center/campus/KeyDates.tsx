// "Key dates" section of the Campus tab: a highlight card counting down to the next academic-calendar
// date, term chips (default = the next date's term), and that term's dates in order, past ones dimmed.
// Countdowns need today's Dearborn date, so they appear only once campusNow is known (no hydration mismatch).
// Rows don't link out one by one; the official source pages are linked once under the list.

"use client";

// ===== IMPORTS =====

import { useState } from "react";

import FilterChips, { type FilterChipOption } from "../shared/FilterChips";
import Tag from "../shared/Tag";
import { daysBetween, formatDateKey, formatDaysAway, type CampusNow } from "../shared/campus-time";
import CampusSectionHeading from "./CampusSectionHeading";
import LinkOut from "./LinkOut";
import { CAMPUS_CALENDAR, type CalendarEntry } from "./campus-data";

// ===== NAMED CONSTANTS =====

const SECTION_HEADING_ID = "campus-key-dates-heading";
// Source pages are told apart by their path; the academic calendar is always listed first
const REGISTRATION_TIMETABLE_PATH = "registration-timetable";

// Terms in calendar order, ordered by each term's last date (Fall 2026 → Winter 2027 → Summer 2027).
// Sorting by first date would put Winter first, because its registration opens in the fall.
const TERM_OPTIONS: FilterChipOption<string>[] = (() => {
  const lastDateByTerm = new Map<string, string>();
  const countByTerm = new Map<string, number>();
  for (const entry of CAMPUS_CALENDAR) {
    const lastDate = entry.endDate ?? entry.date;
    const previousLastDate = lastDateByTerm.get(entry.term);
    if (!previousLastDate || lastDate > previousLastDate) lastDateByTerm.set(entry.term, lastDate);
    countByTerm.set(entry.term, (countByTerm.get(entry.term) ?? 0) + 1);
  }
  return Array.from(lastDateByTerm.entries())
    .sort(([, firstLastDate], [, secondLastDate]) => firstLastDate.localeCompare(secondLastDate))
    .map(([term]) => ({ key: term, label: term, count: countByTerm.get(term) ?? 0 }));
})();

// ===== HELPER FUNCTIONS =====

// Upcoming, or a range that is still going on today
function isEntryStillAhead(entry: CalendarEntry, todayKey: string): boolean {
  return entry.date >= todayKey || (entry.endDate !== null && todayKey <= entry.endDate);
}

// Days until the entry starts; 0 while a range is under way; negative once it has passed
function readDaysUntilEntry(entry: CalendarEntry, todayKey: string): number {
  if (entry.date < todayKey && isEntryStillAhead(entry, todayKey)) return 0;
  return daysBetween(todayKey, entry.date);
}

// "Mon, Dec 7" or, for a range, "Tue, Dec 8 – Wed, Dec 9"
function formatEntryDates(entry: CalendarEntry): string {
  const startText = formatDateKey(entry.date);
  return entry.endDate ? `${startText} – ${formatDateKey(entry.endDate)}` : startText;
}

// One link per official source page behind these entries, academic calendar first
function readSourceLinks(entries: CalendarEntry[]): { url: string; label: string }[] {
  const uniqueUrls = Array.from(new Set(entries.map((entry) => entry.url)));
  return uniqueUrls
    .map((url) => ({
      url,
      label: url.includes(REGISTRATION_TIMETABLE_PATH) ? "Registration timetable" : "Academic calendar",
    }))
    .sort((first, second) => first.label.localeCompare(second.label));
}

// ===== SUB-COMPONENTS =====

// Big countdown card for the next date (or a placeholder until today's date is known)
function NextDateCard({ nextEntry, todayKey }: { nextEntry: CalendarEntry | null; todayKey: string | null }) {
  const cardClass =
    "flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 p-5 sm:p-6 bg-nb-white border-nb border-nb-ink rounded-nb shadow-nb-card";

  if (todayKey === null) {
    return (
      <div className={cardClass}>
        <p className="m-0 font-nb-mono text-xs font-bold tracking-[0.08em] uppercase text-nb-muted">
          Checking today&apos;s date in Dearborn…
        </p>
      </div>
    );
  }

  if (!nextEntry) {
    return (
      <div className={cardClass}>
        <p className="m-0 text-base text-nb-muted">No upcoming dates are listed yet. Check the academic calendar.</p>
      </div>
    );
  }

  return (
    <div className={cardClass}>
      <div className="flex-shrink-0">
        <Tag tone="bg-nb-brand">Next up</Tag>
        <p className="mt-3 mb-0 text-[clamp(32px,5vw,46px)] font-bold tracking-[-0.025em] leading-none text-nb-ink">
          {formatDaysAway(readDaysUntilEntry(nextEntry, todayKey))}
        </p>
      </div>
      <div className="min-w-0">
        <p className="m-0 text-lg font-bold leading-snug text-nb-ink">{nextEntry.event}</p>
        <p className="mt-1.5 mb-0 font-nb-mono text-xs font-bold tracking-[0.08em] uppercase text-nb-muted">
          <time dateTime={nextEntry.date}>{formatEntryDates(nextEntry)}</time>
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, </span>
          {nextEntry.term}
        </p>
      </div>
    </div>
  );
}

// ===== MAIN COMPONENT =====

type KeyDatesProps = {
  // Null on the first render; then today's Dearborn date and time
  campusNow: CampusNow | null;
};

/**
 * Key dates section: next-date countdown, term chips, and the chosen term's dates.
 * @param props.campusNow - Current campus time, or null before mount
 * @returns The section element
 */
export default function KeyDates({ campusNow }: KeyDatesProps) {
  // Null = the user hasn't picked a term yet, so follow the next date's term
  const [chosenTerm, setChosenTerm] = useState<string | null>(null);

  // 1. Today and the next upcoming entry (only once the campus clock is known)
  const todayKey = campusNow?.dateKey ?? null;
  const nextEntry = todayKey ? CAMPUS_CALENDAR.find((entry) => isEntryStillAhead(entry, todayKey)) ?? null : null;

  // 2. Which term's dates to list
  const shownTerm = chosenTerm ?? nextEntry?.term ?? TERM_OPTIONS[0]?.key ?? "";
  const shownEntries = CAMPUS_CALENDAR.filter((entry) => entry.term === shownTerm);
  const sourceLinks = readSourceLinks(shownEntries);

  return (
    <section aria-labelledby={SECTION_HEADING_ID}>
      <CampusSectionHeading headingId={SECTION_HEADING_ID} eyebrow="Academic calendar" title="Key dates" />

      {/* 3. Countdown to the next date */}
      <NextDateCard nextEntry={nextEntry} todayKey={todayKey} />

      {/* 4. Term chips + that term's dates */}
      <FilterChips
        label="Filter dates by term"
        options={TERM_OPTIONS}
        selectedKey={shownTerm}
        onSelect={setChosenTerm}
        className="mt-6 mb-5"
      />

      <ol className="m-0 p-0 list-none bg-nb-white border-nb border-nb-ink rounded-nb shadow-nb-card divide-y-2 divide-dashed divide-nb-soft">
        {shownEntries.map((entry) => {
          const daysUntilEntry = todayKey ? readDaysUntilEntry(entry, todayKey) : null;
          const hasPassed = daysUntilEntry !== null && daysUntilEntry < 0;
          const isNextEntry = entry.id === nextEntry?.id;
          return (
            <li
              key={entry.id}
              className={`flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-5 px-4 sm:px-5 py-3.5 ${hasPassed ? "opacity-60" : ""}`}
            >
              <time
                dateTime={entry.date}
                className="flex-shrink-0 sm:w-[200px] font-nb-mono text-xs font-bold tracking-[0.06em] uppercase text-nb-muted"
              >
                {formatEntryDates(entry)}
              </time>
              <span className="flex-1 min-w-0 text-[15px] leading-snug text-nb-ink">{entry.event}</span>
              {daysUntilEntry !== null ? (
                <span
                  className={`flex-shrink-0 font-nb-mono text-xs tracking-[0.06em] uppercase ${
                    isNextEntry ? "font-black text-nb-ink" : "font-bold text-nb-muted"
                  }`}
                >
                  {formatDaysAway(daysUntilEntry)}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>

      {/* 5. Official source pages for these dates */}
      {sourceLinks.length > 0 ? (
        <div className="flex flex-wrap gap-2.5 mt-4">
          {sourceLinks.map((sourceLink) => (
            <LinkOut
              key={sourceLink.url}
              href={sourceLink.url}
              label={sourceLink.label}
              context="official UM-Dearborn page"
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
