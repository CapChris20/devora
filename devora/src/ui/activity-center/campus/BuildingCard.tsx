// One campus building as a card: code tag, name, address, what's inside (first few, the rest behind a
// native "Show all" disclosure), and a link out to the building's official page.

// ===== IMPORTS =====

import { ChevronDown, MapPin } from "lucide-react";

import { NB_FOCUS } from "@/ui/shared/design-law/nb-parts";

import Tag from "../shared/Tag";
import LinkOut from "./LinkOut";
import type { CampusBuilding } from "./campus-data";

// ===== NAMED CONSTANTS =====

// Manipulate here: how many "what's inside" items show before "Show all"
const VISIBLE_INSIDE_COUNT = 4;
const INSIDE_ITEM_CLASS = "text-sm leading-snug text-nb-ink";

// ===== MAIN COMPONENT =====

/**
 * Card for one campus building.
 * @param props.building - Code, name, address, contents and official link
 * @returns The article element
 */
export default function BuildingCard({ building }: { building: CampusBuilding }) {
  const visibleInsideItems = building.whatsInside.slice(0, VISIBLE_INSIDE_COUNT);
  const hiddenInsideItems = building.whatsInside.slice(VISIBLE_INSIDE_COUNT);

  return (
    <article data-in className="flex flex-col gap-3 p-5 min-w-0 bg-nb-white border-nb border-nb-ink rounded-nb shadow-nb-card">
      {/* 1. Code, name, address */}
      <div>
        <Tag tone="bg-nb-orchid">{building.code}</Tag>
      </div>
      <div className="min-w-0">
        <h4 className="m-0 text-lg font-bold leading-snug text-nb-ink">{building.name}</h4>
        {building.address ? (
          <p className="flex items-start gap-1.5 mt-1.5 mb-0 text-sm text-nb-muted">
            <MapPin size={14} strokeWidth={2.6} aria-hidden="true" className="flex-shrink-0 mt-[3px]" />
            <span className="min-w-0">{building.address}</span>
          </p>
        ) : null}
      </div>

      {/* 2. What's inside: first few, then the rest behind "Show all" */}
      {building.whatsInside.length > 0 ? (
        <div>
          <p className="m-0 mb-1.5 font-nb-mono text-[11px] font-bold tracking-[0.14em] uppercase text-nb-muted">
            What&apos;s inside
          </p>
          <ul className="m-0 pl-5 list-disc flex flex-col gap-1">
            {visibleInsideItems.map((insideItem, itemIndex) => (
              <li key={`${itemIndex}-${insideItem}`} className={INSIDE_ITEM_CLASS}>
                {insideItem}
              </li>
            ))}
          </ul>
          {hiddenInsideItems.length > 0 ? (
            <details className="group mt-2">
              <summary
                className={`inline-flex items-center gap-1 min-h-[32px] cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-sm font-nb-mono text-xs font-bold tracking-[0.08em] uppercase text-nb-ink underline decoration-2 underline-offset-2 ${NB_FOCUS}`}
              >
                <span className="group-open:hidden">Show all {building.whatsInside.length}</span>
                <span className="hidden group-open:inline">Show fewer</span>
                <ChevronDown
                  size={14}
                  strokeWidth={2.8}
                  aria-hidden="true"
                  className="motion-safe:transition-transform group-open:rotate-180"
                />
              </summary>
              <ul className="m-0 mt-1 pl-5 list-disc flex flex-col gap-1">
                {hiddenInsideItems.map((insideItem, itemIndex) => (
                  <li key={`${itemIndex}-${insideItem}`} className={INSIDE_ITEM_CLASS}>
                    {insideItem}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </div>
      ) : (
        <p className="m-0 text-sm text-nb-muted">Contents not listed. See the building page.</p>
      )}

      {/* 3. Official page */}
      <div className="mt-auto pt-1">
        <LinkOut href={building.url} label="Building info" context={building.name} />
      </div>
    </article>
  );
}
