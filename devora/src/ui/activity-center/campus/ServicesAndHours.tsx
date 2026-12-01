// "Services & hours" section of the Campus tab: chips (All, Open now, each category), a search over
// name and location, a live "Showing X of Y" count, and the matching service cards (or an empty state).
// Open/closed statuses come from the parent, worked out once per minute from the campus clock.

"use client";

// ===== IMPORTS =====

import { useState } from "react";
import { Clock } from "lucide-react";

import { NbButton } from "@/ui/shared/design-law/nb-parts";

import EmptyState from "../shared/EmptyState";
import FilterChips, { type FilterChipOption } from "../shared/FilterChips";
import HubSearch, { HubResultCount } from "../shared/HubSearch";
import CampusSectionHeading from "./CampusSectionHeading";
import ServiceCard from "./ServiceCard";
import { CAMPUS_SERVICES, SERVICE_CATEGORIES, type OpenStatus, type ServiceCategory } from "./campus-data";

// ===== NAMED CONSTANTS =====

const SECTION_HEADING_ID = "campus-services-heading";
const ALL_SERVICES = "all" as const;
const OPEN_NOW = "open" as const;
type ServiceFilter = ServiceCategory | typeof ALL_SERVICES | typeof OPEN_NOW;

// Lower-cased name + location per service, built once, for search
const SEARCHABLE_TEXT_BY_ID = new Map(
  CAMPUS_SERVICES.map((service) => [service.id, `${service.name} ${service.location ?? ""}`.toLowerCase()])
);

// Only categories that have at least one service get a chip
const CATEGORY_OPTIONS: FilterChipOption<ServiceFilter>[] = SERVICE_CATEGORIES.map((category) => ({
  key: category.key,
  label: category.label,
  count: CAMPUS_SERVICES.filter((service) => service.category === category.key).length,
})).filter((option) => option.count > 0);

// ===== HELPER FUNCTIONS =====

function serviceMatchesFilter(
  serviceFilter: ServiceFilter,
  serviceCategory: ServiceCategory,
  openStatus: OpenStatus | undefined
): boolean {
  if (serviceFilter === ALL_SERVICES) return true;
  if (serviceFilter === OPEN_NOW) return openStatus?.state === "open";
  return serviceCategory === serviceFilter;
}

// ===== MAIN COMPONENT =====

type ServicesAndHoursProps = {
  // Service id → open/closed right now; null until the campus clock is known
  openStatusById: Map<string, OpenStatus> | null;
  openNowCount: number | null;
};

/**
 * Services section: filter chips, search, count, and the service card grid.
 * @param props.openStatusById - Status per service, or null before mount
 * @param props.openNowCount - How many services are open now, or null before mount
 * @returns The section element
 */
export default function ServicesAndHours({ openStatusById, openNowCount }: ServicesAndHoursProps) {
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>(ALL_SERVICES);
  const [searchText, setSearchText] = useState("");

  // 1. Chips: All, Open now (count once known), then each category
  const filterOptions: FilterChipOption<ServiceFilter>[] = [
    { key: ALL_SERVICES, label: "All", count: CAMPUS_SERVICES.length },
    { key: OPEN_NOW, label: "Open now", count: openNowCount ?? undefined },
    ...CATEGORY_OPTIONS,
  ];

  // 2. Apply chip + search
  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleServices = CAMPUS_SERVICES.filter((service) => {
    if (!serviceMatchesFilter(serviceFilter, service.category, openStatusById?.get(service.id))) return false;
    if (!normalizedSearch) return true;
    return (SEARCHABLE_TEXT_BY_ID.get(service.id) ?? "").includes(normalizedSearch);
  });

  const resetSearchAndFilter = () => {
    setSearchText("");
    setServiceFilter(ALL_SERVICES);
  };

  return (
    <section aria-labelledby={SECTION_HEADING_ID} className="mt-12">
      <CampusSectionHeading
        headingId={SECTION_HEADING_ID}
        eyebrow={`${CAMPUS_SERVICES.length} student services`}
        title="Services & hours"
      />

      {/* 3. Controls */}
      <div className="flex flex-col gap-4 mb-5">
        <FilterChips
          label="Filter services"
          options={filterOptions}
          selectedKey={serviceFilter}
          onSelect={setServiceFilter}
        />
        <HubSearch
          label="Search services"
          placeholder="Tutoring, library, printing…"
          value={searchText}
          onChange={setSearchText}
        />
      </div>

      <HubResultCount shownCount={visibleServices.length} totalCount={CAMPUS_SERVICES.length} noun="services" />

      {/* 4. Grid or empty state */}
      {visibleServices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleServices.map((service) => (
            <ServiceCard key={service.id} service={service} openStatus={openStatusById?.get(service.id) ?? null} />
          ))}
        </div>
      ) : (
        <EmptyState
          statusTag="SERVICES // 0_MATCH"
          title="Nothing matches"
          description="Try another word or clear the filters."
          icon={<Clock size={28} strokeWidth={2.3} aria-hidden="true" className="text-nb-ink" />}
          action={<NbButton onClick={resetSearchAndFilter}>Clear filters</NbButton>}
        />
      )}
    </section>
  );
}
