// One CECS opportunity as a card: type tag and deadline tag, title, organization, how to apply,
// which majors it is open to, and a link out to the official umdearborn.edu page.
// The deadline countdown needs today's campus date, so it only appears once todayKey is known.

// ===== IMPORTS =====

import { ArrowUpRight } from "lucide-react";

import Tag from "../shared/Tag";
import { daysBetween, formatDateKey, formatDaysAway } from "../shared/campus-time";
import { OPPORTUNITY_MAJORS, type Opportunity, type OpportunityType } from "./opportunities-data";

// ===== NAMED CONSTANTS =====

type TagTone = "bg-nb-brand" | "bg-nb-orchid" | "bg-nb-sky" | "bg-nb-blush" | "default";

// Manipulate here: the tag word and colour for each opportunity type (singular, unlike the filter chips)
const TYPE_TAG_BY_TYPE: Record<OpportunityType, { label: string; tone: TagTone }> = {
  research: { label: "Research", tone: "bg-nb-sky" },
  internship: { label: "Internship", tone: "bg-nb-brand" },
  "ta-grader": { label: "Campus job", tone: "default" },
  scholarship: { label: "Scholarship", tone: "bg-nb-orchid" },
  competition: { label: "Competition", tone: "bg-nb-blush" },
  hackathon: { label: "Hackathon", tone: "bg-nb-blush" },
  other: { label: "Other", tone: "default" },
};

const MAJOR_LABEL_BY_KEY = new Map<string, string>(OPPORTUNITY_MAJORS.map((major) => [major.key, major.label]));

// Chip-shaped button/link for the Opportunities tab (also used by the board's reset button).
// Hover lifts into a bigger shadow, press sinks back; focus ring stays visible for keyboard users.
export const OPPORTUNITY_CHIP_BUTTON_CLASS =
  "inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full border-2 border-nb-ink bg-nb-white text-nb-ink shadow-nb-sm font-mono text-xs sm:text-[13px] font-black tracking-[0.08em] uppercase cursor-pointer transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb active:translate-x-0.5 active:translate-y-0.5 motion-reduce:transition-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-nb-pink";

// Shrinks the shared Tag for the majors row (! wins over Tag's own size classes)
const SMALL_TAG_CLASS = "!px-2.5 !py-0.5 !text-[11px]";
const ROW_LABEL_CLASS = "font-nb-mono text-[11px] font-bold uppercase tracking-[0.14em] text-nb-muted";

// ===== HELPER FUNCTIONS =====

/**
 * Words for the deadline tag.
 * @param deadline - "YYYY-MM-DD", or null when no deadline is posted
 * @param todayKey - Today's campus date key, or null before the campus clock is known
 * @returns e.g. "Due Jan 17 · in 47 days", "Rolling · no deadline posted", "Deadline passed"
 */
function readDeadlineLabel(deadline: string | null, todayKey: string | null): string {
  if (!deadline) return "Rolling · no deadline posted";

  const dueDateText = `Due ${formatDateKey(deadline, false)}`;
  if (!todayKey) return dueDateText;

  const daysAway = daysBetween(todayKey, deadline);
  if (daysAway < 0) return "Deadline passed";
  return `${dueDateText} · ${formatDaysAway(daysAway).toLowerCase()}`;
}

function isOpenToAllMajors(forMajors: Opportunity["forMajors"]): boolean {
  return OPPORTUNITY_MAJORS.every((major) => forMajors.includes(major.key));
}

// ===== MAIN COMPONENT =====

type OpportunityCardProps = {
  opportunity: Opportunity;
  // Today's campus date key, or null on the first render (keeps server and client HTML the same)
  todayKey: string | null;
};

export default function OpportunityCard({ opportunity, todayKey }: OpportunityCardProps) {
  const typeTag = TYPE_TAG_BY_TYPE[opportunity.type];

  return (
    <article
      data-in
      className="flex flex-col gap-3 p-5 min-w-0 bg-nb-white border-nb border-nb-ink rounded-nb shadow-nb-card"
    >
      {/* 1. Type + deadline */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tag tone={typeTag.tone}>{typeTag.label}</Tag>
        <Tag>{readDeadlineLabel(opportunity.deadline, todayKey)}</Tag>
      </div>

      {/* 2. Title, organization, how to apply */}
      <h3 className="m-0 text-lg font-bold text-nb-ink leading-tight">{opportunity.title}</h3>
      {opportunity.organization ? (
        <p className="m-0 font-nb-mono text-xs uppercase text-nb-muted">{opportunity.organization}</p>
      ) : null}
      {opportunity.howToApply ? <p className="m-0 text-sm text-nb-muted">{opportunity.howToApply}</p> : null}

      {/* 3. Majors it is open to */}
      {opportunity.forMajors.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className={ROW_LABEL_CLASS}>Open to</span>
          {isOpenToAllMajors(opportunity.forMajors) ? (
            <span className="text-sm font-bold text-nb-ink">All CECS majors</span>
          ) : (
            <ul className="flex flex-wrap gap-1.5 m-0 p-0 list-none">
              {opportunity.forMajors.map((majorKey) => (
                <li key={majorKey} title={MAJOR_LABEL_BY_KEY.get(majorKey)}>
                  <Tag className={SMALL_TAG_CLASS}>{majorKey}</Tag>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {/* 4. Link out to the official page */}
      <a
        href={opportunity.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-auto self-start ${OPPORTUNITY_CHIP_BUTTON_CLASS}`}
      >
        Details &amp; how to apply
        <span className="sr-only"> (opens in a new tab)</span>
        <ArrowUpRight size={15} strokeWidth={2.8} aria-hidden="true" />
      </a>
    </article>
  );
}
