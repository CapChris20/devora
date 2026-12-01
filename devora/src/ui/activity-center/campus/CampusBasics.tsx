// Campus Hub "Campus" tab: campus basics in Dearborn time.
// Three sections: Key dates (next-date countdown + academic calendar by term), Services & hours
// (open now, filters, search), and Buildings (what's inside each one). All data comes from campus-data.ts.
// Anything that depends on the current time waits for useCampusNow(), so server and first client render match.

"use client";

// ===== IMPORTS =====

import { useMemo } from "react";

import HubTabHeader from "../shared/HubTabHeader";
import { formatDateKey, useCampusNow } from "../shared/campus-time";
import BuildingCard from "./BuildingCard";
import CampusSectionHeading from "./CampusSectionHeading";
import KeyDates from "./KeyDates";
import ServicesAndHours from "./ServicesAndHours";
import { CAMPUS_BUILDINGS, CAMPUS_INFO_COLLECTED_ON, CAMPUS_SERVICES, readOpenStatus, type OpenStatus } from "./campus-data";

// ===== NAMED CONSTANTS =====

const BUILDINGS_HEADING_ID = "campus-buildings-heading";
const HEADER_EYEBROW_BEFORE_CLOCK = "Dearborn campus";
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
// ", collected Dec 1" (skipped if the data file has no valid date)
const COLLECTED_ON_TEXT = DATE_KEY_PATTERN.test(CAMPUS_INFO_COLLECTED_ON)
  ? `, collected ${formatDateKey(CAMPUS_INFO_COLLECTED_ON, false)}`
  : "";

// ===== HELPER FUNCTIONS =====

// "1 place open right now" / "6 places open right now"
function formatOpenNowEyebrow(openNowCount: number): string {
  return `${openNowCount} ${openNowCount === 1 ? "place" : "places"} open right now`;
}

// ===== MAIN COMPONENT =====

export default function CampusBasics() {
  const campusNow = useCampusNow();

  // 1. Open/closed for every service, worked out once per clock tick (null before mount)
  const openStatusById = useMemo(() => {
    if (!campusNow) return null;
    return new Map<string, OpenStatus>(
      CAMPUS_SERVICES.map((service) => [service.id, readOpenStatus(service, campusNow)])
    );
  }, [campusNow]);

  const openNowCount = openStatusById
    ? Array.from(openStatusById.values()).filter((openStatus) => openStatus.state === "open").length
    : null;

  return (
    <div>
      {/* 2. Header */}
      <HubTabHeader
        eyebrow={openNowCount === null ? HEADER_EYEBROW_BEFORE_CLOCK : formatOpenNowEyebrow(openNowCount)}
        title="Campus basics"
        description="Key dates, what's open right now, and what's inside each building — all in Dearborn time."
      />

      {/* 3. Key dates */}
      <KeyDates campusNow={campusNow} />

      {/* 4. Services & hours */}
      <ServicesAndHours openStatusById={openStatusById} openNowCount={openNowCount} />

      {/* 5. Buildings */}
      <section aria-labelledby={BUILDINGS_HEADING_ID} className="mt-12">
        <CampusSectionHeading
          headingId={BUILDINGS_HEADING_ID}
          eyebrow={`${CAMPUS_BUILDINGS.length} buildings`}
          title="Buildings"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {CAMPUS_BUILDINGS.map((building) => (
            <BuildingCard key={building.code} building={building} />
          ))}
        </div>
      </section>

      {/* 6. Source note */}
      <p className="mt-8 text-center text-xs text-nb-muted">
        From official UM-Dearborn pages{COLLECTED_ON_TEXT}. Hours are for the term shown on each card; check the
        office&apos;s website before you go.
      </p>
    </div>
  );
}
