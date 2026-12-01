// Campus Hub "Opportunities" tab: research, internships, campus jobs, scholarships and competitions
// for CECS students, as cards with type and major chips plus search (title, organization, how to apply).
// Once today's campus date is known, upcoming deadlines sort first (soonest on top), then rolling
// listings, then passed deadlines. Built only from the shared hub pieces in ../shared.

"use client";

// ===== IMPORTS =====

import { useMemo, useState } from "react";
import { Briefcase } from "lucide-react";

import { NbButton } from "@/ui/shared/design-law/nb-parts";

import EmptyState from "../shared/EmptyState";
import FilterChips, { type FilterChipOption } from "../shared/FilterChips";
import HubSearch, { HubResultCount } from "../shared/HubSearch";
import HubTabHeader from "../shared/HubTabHeader";
import { daysBetween, useCampusNow } from "../shared/campus-time";
import OpportunityCard from "./OpportunityCard";
import {
  OPPORTUNITIES,
  OPPORTUNITY_MAJORS,
  OPPORTUNITY_TYPES,
  type Opportunity,
  type OpportunityMajor,
  type OpportunityType,
} from "./opportunities-data";

// ===== NAMED CONSTANTS =====

const ALL_TYPES = "ALL" as const;
type TypeFilter = OpportunityType | typeof ALL_TYPES;
const ALL_MAJORS = "ALL" as const;
type MajorFilter = OpportunityMajor | typeof ALL_MAJORS;

// Manipulate here: order of the deadline groups on the board (lower = higher up)
const DEADLINE_GROUP_RANK = { upcoming: 0, rolling: 1, passed: 2 } as const;
type DeadlineGroup = keyof typeof DEADLINE_GROUP_RANK;

// "All" plus every type that has at least one listing, each with its count
const TYPE_FILTER_OPTIONS: FilterChipOption<TypeFilter>[] = [
  { key: ALL_TYPES, label: "All", count: OPPORTUNITIES.length },
  ...OPPORTUNITY_TYPES.map((type) => ({
    key: type.key,
    label: type.label,
    count: OPPORTUNITIES.filter((opportunity) => opportunity.type === type.key).length,
  })).filter((option) => option.count > 0),
];

// "All majors" plus each major by its short key, with counts; the full name shows as the chip's tooltip
const MAJOR_FILTER_OPTIONS: FilterChipOption<MajorFilter>[] = [
  { key: ALL_MAJORS, label: "All majors", count: OPPORTUNITIES.length },
  ...OPPORTUNITY_MAJORS.map((major) => ({
    key: major.key,
    label: major.key,
    title: major.label,
    count: OPPORTUNITIES.filter((opportunity) => opportunity.forMajors.includes(major.key)).length,
  })),
];

// Before today's date is known: dated listings by date, then rolling — so cards don't jump after load
const OPPORTUNITIES_BY_DATE: Opportunity[] = [...OPPORTUNITIES].sort((first, second) => {
  if (first.deadline && second.deadline) return first.deadline.localeCompare(second.deadline);
  if (first.deadline) return -1;
  if (second.deadline) return 1;
  return 0;
});

// ===== HELPER FUNCTIONS =====

function buildSearchableText(opportunity: Opportunity): string {
  return [opportunity.title, opportunity.organization, opportunity.howToApply].join(" ").toLowerCase();
}

// Whole days until the deadline (negative once it has passed), or null when none is posted
function readDaysUntilDeadline(deadline: string | null, todayKey: string): number | null {
  return deadline ? daysBetween(todayKey, deadline) : null;
}

function readDeadlineGroup(daysUntilDeadline: number | null): DeadlineGroup {
  if (daysUntilDeadline === null) return "rolling";
  return daysUntilDeadline >= 0 ? "upcoming" : "passed";
}

/**
 * Board order: upcoming deadlines soonest first, then rolling (data order), then passed (most recent first).
 * @param opportunities - Listings, already in date order
 * @param todayKey - Today's campus date key
 * @returns A new, sorted array
 */
function sortByDeadline(opportunities: Opportunity[], todayKey: string): Opportunity[] {
  const listingsWithDays = opportunities.map((opportunity) => {
    const daysUntilDeadline = readDaysUntilDeadline(opportunity.deadline, todayKey);
    return { opportunity, daysUntilDeadline, group: readDeadlineGroup(daysUntilDeadline) };
  });

  // Array sort is stable, so equal entries (all rolling listings) keep their data order
  listingsWithDays.sort((first, second) => {
    const groupDifference = DEADLINE_GROUP_RANK[first.group] - DEADLINE_GROUP_RANK[second.group];
    if (groupDifference !== 0) return groupDifference;
    if (first.daysUntilDeadline === null || second.daysUntilDeadline === null) return 0;
    return first.group === "upcoming"
      ? first.daysUntilDeadline - second.daysUntilDeadline
      : second.daysUntilDeadline - first.daysUntilDeadline;
  });

  return listingsWithDays.map((listing) => listing.opportunity);
}

// ===== MAIN COMPONENT =====

export default function OpportunityBoard() {
  const campusNow = useCampusNow();
  const todayKey = campusNow?.dateKey ?? null;
  const [typeFilter, setTypeFilter] = useState<TypeFilter>(ALL_TYPES);
  const [majorFilter, setMajorFilter] = useState<MajorFilter>(ALL_MAJORS);
  const [searchText, setSearchText] = useState("");

  // 1. Lower-cased text per listing, built once, for search
  const searchableTextById = useMemo(
    () => new Map(OPPORTUNITIES.map((opportunity) => [opportunity.id, buildSearchableText(opportunity)])),
    [],
  );

  // 2. Deadline order: by date until today's date is known, then passed deadlines move last
  const orderedOpportunities = useMemo(
    () => (todayKey ? sortByDeadline(OPPORTUNITIES_BY_DATE, todayKey) : OPPORTUNITIES_BY_DATE),
    [todayKey],
  );

  const upcomingDeadlineCount = todayKey
    ? OPPORTUNITIES.filter(
        (opportunity) => readDeadlineGroup(readDaysUntilDeadline(opportunity.deadline, todayKey)) === "upcoming",
      ).length
    : null;

  // 3. Apply type chip + major chip + search
  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleOpportunities = orderedOpportunities.filter((opportunity) => {
    if (typeFilter !== ALL_TYPES && opportunity.type !== typeFilter) return false;
    if (majorFilter !== ALL_MAJORS && !opportunity.forMajors.includes(majorFilter)) return false;
    if (!normalizedSearch) return true;
    return (searchableTextById.get(opportunity.id) ?? "").includes(normalizedSearch);
  });

  const resetSearchAndFilters = () => {
    setSearchText("");
    setTypeFilter(ALL_TYPES);
    setMajorFilter(ALL_MAJORS);
  };

  return (
    <div className="w-full">
      {/* 4. Header */}
      <HubTabHeader
        eyebrow={
          upcomingDeadlineCount === null
            ? `${OPPORTUNITIES.length} opportunities`
            : `${upcomingDeadlineCount} with a deadline coming up`
        }
        title="Opportunities"
        description="Research, internships, campus jobs, scholarships and competitions for CECS students — with deadlines where they're posted."
      />

      {/* 5. Controls: type chips, then major chips + search */}
      <div className="flex flex-col gap-3 mb-5">
        <FilterChips
          label="Filter by type"
          options={TYPE_FILTER_OPTIONS}
          selectedKey={typeFilter}
          onSelect={setTypeFilter}
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <FilterChips
            label="Filter by major"
            options={MAJOR_FILTER_OPTIONS}
            selectedKey={majorFilter}
            onSelect={setMajorFilter}
          />
          <HubSearch
            label="Search opportunities"
            placeholder="Research, scholarship, SAE…"
            value={searchText}
            onChange={setSearchText}
          />
        </div>
      </div>

      <HubResultCount
        shownCount={visibleOpportunities.length}
        totalCount={OPPORTUNITIES.length}
        noun="opportunities"
      />

      {/* 6. Grid or empty state */}
      {visibleOpportunities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleOpportunities.map((opportunity) => (
            <OpportunityCard key={opportunity.id} opportunity={opportunity} todayKey={todayKey} />
          ))}
        </div>
      ) : (
        <EmptyState
          statusTag="OPPORTUNITIES // 0_MATCH"
          title="Nothing matches"
          description="Try another word, or set type and major back to All."
          icon={<Briefcase size={28} strokeWidth={2.3} aria-hidden="true" className="text-nb-ink" />}
          action={<NbButton onClick={resetSearchAndFilters}>Clear filters</NbButton>}
        />
      )}

      {/* 7. Source note */}
      <p className="mt-8 text-center text-xs text-nb-muted">
        From official UM-Dearborn pages, collected Dec 1, 2026. Some listings (Wolverine Career Connections,
        Scholarship Universe) need your UMich login.
      </p>
    </div>
  );
}
