// One student service as a card: open/closed status, name, location, weekly hours (with a note on which
// term they're for when it isn't Winter 2027), phone/email links, and a link out to the official page.
// The status comes from the parent and is null until the campus clock is known (no hydration mismatch).

// ===== IMPORTS =====

import { Mail, MapPin, Phone } from "lucide-react";

import { NB_FOCUS } from "@/ui/shared/design-law/nb-parts";

import Tag from "../shared/Tag";
import LinkOut from "./LinkOut";
import { formatHoursBlock, type CampusService, type OpenStatus } from "./campus-data";

// ===== NAMED CONSTANTS =====

// Hours for this term are current, so they need no note
const CURRENT_HOURS_TERM = "Winter 2027";
// "Fall 2026", "Summer 2027"…
const SEASON_TERM_PATTERN = /^(Fall|Winter|Spring|Summer) \d{4}$/;
// "Fall 2026 (Fieldhouse building hours)" → name "Fall 2026", detail "Fieldhouse building hours"
const TERM_WITH_DETAIL_PATTERN = /^([^(]+?)\s*(?:\((.+)\))?$/;

// ===== HELPER FUNCTIONS =====

/**
 * Small note under the hours saying which term they're for, or null for current-term hours.
 * "Fall 2026" → "Fall 2026 hours"; "Fall 2026 (Fieldhouse building hours)" → "Fall 2026 hours · Fieldhouse building hours";
 * "Not term-specific (current posted hours)" → "Current posted hours".
 */
function formatHoursTermNote(term: string): string | null {
  if (!term || term.includes(CURRENT_HOURS_TERM)) return null;

  const [, termName = term, termDetail] = TERM_WITH_DETAIL_PATTERN.exec(term) ?? [];
  if (SEASON_TERM_PATTERN.test(termName)) {
    return termDetail ? `${termName} hours · ${termDetail}` : `${termName} hours`;
  }
  if (termDetail) return termDetail.charAt(0).toUpperCase() + termDetail.slice(1);
  return termName;
}

function toneForStatus(openStatus: OpenStatus): "bg-nb-sky" | "default" {
  return openStatus.state === "open" ? "bg-nb-sky" : "default";
}

// ===== MAIN COMPONENT =====

type ServiceCardProps = {
  service: CampusService;
  // Null until the campus clock is known
  openStatus: OpenStatus | null;
};

/**
 * Card for one campus service.
 * @param props.service - The service and its weekly hours
 * @param props.openStatus - Open/closed label for right now, or null before mount
 * @returns The article element
 */
export default function ServiceCard({ service, openStatus }: ServiceCardProps) {
  const hoursTermNote = formatHoursTermNote(service.term);

  return (
    <article data-in className="flex flex-col gap-3 p-5 min-w-0 bg-nb-white border-nb border-nb-ink rounded-nb shadow-nb-card">
      {/* 1. Open / closed right now */}
      {openStatus ? (
        <div>
          <Tag tone={toneForStatus(openStatus)} className="!whitespace-normal">
            {openStatus.label}
          </Tag>
        </div>
      ) : null}

      {/* 2. Name and location */}
      <div className="min-w-0">
        <h4 className="m-0 text-lg font-bold leading-snug text-nb-ink [overflow-wrap:anywhere]">{service.name}</h4>
        {service.location ? (
          <p className="flex items-start gap-1.5 mt-1.5 mb-0 text-sm text-nb-muted">
            <MapPin size={14} strokeWidth={2.6} aria-hidden="true" className="flex-shrink-0 mt-[3px]" />
            <span className="min-w-0">{service.location}</span>
          </p>
        ) : null}
      </div>

      {/* 3. Weekly hours, with the term they're for */}
      <div>
        {service.hours.length > 0 ? (
          <ul className="m-0 p-0 list-none flex flex-col gap-1">
            {service.hours.map((hoursBlock, blockIndex) => (
              <li key={`${hoursBlock.daysLabel}-${blockIndex}`} className="font-nb-mono text-[13px] text-nb-ink">
                {formatHoursBlock(hoursBlock)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-nb-muted">No weekly hours posted. Check the website.</p>
        )}
        {hoursTermNote ? <p className="mt-1.5 mb-0 text-xs text-nb-muted">{hoursTermNote}</p> : null}
      </div>

      {/* 4. Phone and email */}
      {service.contacts.length > 0 ? (
        <ul className="m-0 p-0 list-none flex flex-col gap-1.5">
          {service.contacts.map((contact) => {
            const ContactIcon = contact.kind === "phone" ? Phone : Mail;
            return (
              <li key={contact.href}>
                <a
                  href={contact.href}
                  className={`inline-flex items-start gap-1.5 text-sm font-bold text-nb-ink underline decoration-2 underline-offset-2 rounded-sm [overflow-wrap:anywhere] ${NB_FOCUS}`}
                >
                  <ContactIcon size={14} strokeWidth={2.6} aria-hidden="true" className="flex-shrink-0 mt-[3px]" />
                  <span className="sr-only">{contact.kind === "phone" ? "Call " : "Email "}</span>
                  <span className="min-w-0">{contact.value}</span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : null}

      {/* 5. Official page */}
      <div className="mt-auto pt-1">
        <LinkOut href={service.url} label="Website" context={service.name} />
      </div>
    </article>
  );
}
