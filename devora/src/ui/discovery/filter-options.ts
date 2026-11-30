// Static filter sidebar copy for the Discovery Grid.
// Flow: these lists fill the sidebar pills, and the grid starts with none of them selected.
// Majors, niches, interests, looking-for and class year come straight from onboarding-options,
// so every pill matches a choice a student can actually save.
// Used by DiscoveryFilterSidebar and DiscoveryGridContent. Mock profiles reuse the same strings.

// ===== IMPORTS =====

import {
  ABOUT_YOU,
  CAREER_NICHES_BY_MAJOR,
  CLASS_RANKS,
  MAJORS,
  PERSONAL_INTEREST_GROUPS,
} from "@/ui/account/onboarding/onboarding-options";

// ===== NAMED CONSTANTS =====

// Repeated pill and title classes. The strings match globals.css exactly.
// Manipulate here: these tokens only change color if the CSS class names stay the same.
const PILL_CLASS_CYAN = "page-pill-cyan" as const;
const PILL_CLASS_PURPLE = "page-pill-purple" as const;
const PILL_CLASS_GOLD = "page-pill-gold" as const;
const PILL_CLASS_PINK = "page-pill-pink" as const;
// Empty string = Class Year stays neutral glass, with no cyan/gold chrome.
const PILL_CLASS_NONE = "" as const;

const LABEL_CLASS_LOGO = "logo-gradient" as const;
const LABEL_CLASS_DEVORA = "devora-gradient-text" as const;
const LABEL_CLASS_PINK = "pink-grad" as const;
const LABEL_CLASS_HEADLINE = "headline-grad" as const;

// vocab: as const = lock the array to these exact strings so TypeScript can autocomplete them
// Same majors as onboarding step 2
export const DISCOVERY_MAJORS = MAJORS;

export const DISCOVERY_CONCENTRATIONS = [
  "Artificial Intelligence",
  "Computer Science",
  "Information Systems",
  "Game Design",
  "Digital Forensics",
  "Cybersecurity & Privacy",
] as const;

export const DISCOVERY_CLUBS = [
  "ACM",
  "IEEE",
  "ISC Robotics",
  "M@uto (Autonomous Vehicles)",
  "Dearborn Electric Racing",
  "NSBE",
  "SHPE",
  "Society of Women Engineers",
  "Game Dev Club",
  "Cybersecurity Club",
  "ECO",
  "Circle K",
  "First Gen Student Org",
  "Swing Dearborn",
  "BuildOn",
  "VictorsLink Events",
] as const;

// Same "looking for" tags as onboarding (plus Commuter / First-Gen)
export const DISCOVERY_LOOKING_FOR = ABOUT_YOU;

// Same class ranks as onboarding step 1
export const DISCOVERY_CLASS_YEARS = CLASS_RANKS;

// ===== TYPES =====

// Which DiscoveryProfile field a section checks. "single" fields hold one value, "list" fields hold many.
// Manipulate here: add a field name if a new section should filter on something new
export type FilterProfileField =
  | "major"
  | "concentration"
  | "careerNiche"
  | "casualInterests"
  | "clubs"
  | "lookingFor"
  | "classRank";

// Section ids are plain strings now, because the interest groups come from the onboarding lists
export type FilterSectionId = string;

// vocab: pillClass = CSS on the button chrome; activeLabelClass = gradient on the word when selected
// vocab: labelClass = gradient on the SECTION title (CECS Major, Looking For, …)
export type FilterSection = {
  id: FilterSectionId;
  label: string;
  pillClass: "page-pill-cyan" | "page-pill-purple" | "page-pill-gold" | "page-pill-pink" | "";
  labelClass: string;
  activeLabelClass: string;
  options: readonly string[];
  profileField: FilterProfileField;
};

export type FilterSelection = Record<FilterSectionId, string[]>;

// ===== HELPER FUNCTIONS =====

// Every career focus from every major, once each, A→Z.
// vocab: new Set = keeps only one copy of each string
function collectAllCareerNiches(): string[] {
  const everyNiche = Object.values(CAREER_NICHES_BY_MAJOR).flat();
  return Array.from(new Set(everyNiche)).sort((first, second) => first.localeCompare(second));
}

// "Sports & fitness" → "interests-sports-fitness"
function toInterestSectionId(groupLabel: string): string {
  const slug = groupLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `interests-${slug}`;
}

// Same pill colors and title gradients the sidebar has always cycled through
const INTEREST_PILL_CLASSES = [PILL_CLASS_PINK, PILL_CLASS_PURPLE, PILL_CLASS_CYAN, PILL_CLASS_GOLD] as const;
const INTEREST_LABEL_CLASSES = [LABEL_CLASS_HEADLINE, LABEL_CLASS_DEVORA, LABEL_CLASS_LOGO, LABEL_CLASS_PINK] as const;

// One sidebar section per onboarding interest group (Sports & fitness, Games, Music, …)
function buildInterestSections(): FilterSection[] {
  return PERSONAL_INTEREST_GROUPS.map((group, groupIndex) => {
    const colorIndex = groupIndex % INTEREST_PILL_CLASSES.length;
    return {
      id: toInterestSectionId(group.label),
      label: group.label,
      pillClass: INTEREST_PILL_CLASSES[colorIndex],
      labelClass: INTEREST_LABEL_CLASSES[colorIndex],
      activeLabelClass: INTEREST_LABEL_CLASSES[colorIndex],
      options: group.options,
      profileField: "casualInterests" as const,
    };
  });
}

function readProfileValues(profile: DiscoveryProfileLike, field: FilterProfileField): string[] {
  const fieldValue = profile[field];
  if (Array.isArray(fieldValue)) return fieldValue;
  if (typeof fieldValue === "string" && fieldValue) return [fieldValue];
  return [];
}

// Only the fields filters read, so mock and real profiles both fit
type DiscoveryProfileLike = {
  major?: string;
  majorShort?: string;
  concentration?: string;
  careerNiche?: string[];
  casualInterests?: string[];
  clubs?: string[];
  lookingFor?: string[];
  classRank?: string;
};

// This list is a constant, but it has to follow FilterSection so each row is type-checked.
// Options come from the onboarding lists, so every pill matches something a student can pick.
// Manipulate here: reorder sections or swap pillClass to retint a group
export const FILTER_SECTIONS: FilterSection[] = [
  {
    id: "majors",
    label: "CECS Major",
    pillClass: PILL_CLASS_CYAN,
    labelClass: LABEL_CLASS_LOGO,
    activeLabelClass: LABEL_CLASS_LOGO,
    options: DISCOVERY_MAJORS,
    profileField: "major",
  },
  {
    id: "classYear",
    label: "Class Year",
    pillClass: PILL_CLASS_NONE,
    labelClass: LABEL_CLASS_HEADLINE,
    activeLabelClass: LABEL_CLASS_HEADLINE,
    options: DISCOVERY_CLASS_YEARS,
    profileField: "classRank",
  },
  {
    id: "lookingFor",
    label: "Looking For",
    pillClass: PILL_CLASS_GOLD,
    labelClass: LABEL_CLASS_PINK,
    activeLabelClass: LABEL_CLASS_PINK,
    options: DISCOVERY_LOOKING_FOR,
    profileField: "lookingFor",
  },
  {
    id: "niches",
    label: "Technical Niche",
    pillClass: PILL_CLASS_GOLD,
    labelClass: LABEL_CLASS_PINK,
    activeLabelClass: LABEL_CLASS_PINK,
    options: collectAllCareerNiches(),
    profileField: "careerNiche",
  },
  {
    id: "concentrations",
    label: "CIS / CIA Concentration",
    pillClass: PILL_CLASS_PURPLE,
    labelClass: LABEL_CLASS_DEVORA,
    activeLabelClass: LABEL_CLASS_DEVORA,
    options: DISCOVERY_CONCENTRATIONS,
    profileField: "concentration",
  },
  ...buildInterestSections(),
  {
    id: "clubs",
    label: "Clubs & Orgs",
    pillClass: PILL_CLASS_CYAN,
    labelClass: LABEL_CLASS_LOGO,
    activeLabelClass: LABEL_CLASS_LOGO,
    options: DISCOVERY_CLUBS,
    profileField: "clubs",
  },
];

// ===== MAIN FUNCTIONS =====

/**
 * Start the sidebar with every section cleared.
 * @returns A map whose keys are the section ids and whose values are empty lists
 */
export function emptyFilterSelection(): FilterSelection {
  const selection: FilterSelection = {};
  for (const section of FILTER_SECTIONS) {
    selection[section.id] = [];
  }
  return selection;
}

/**
 * Count how many pills are on across every section.
 * The sidebar uses this for the “Clear N filters” label.
 * @param selectedFilters - Pills that are currently on, grouped by section id
 * @returns The total number of selected pills
 */
export function countActiveFilters(selectedFilters: FilterSelection): number {
  return FILTER_SECTIONS.reduce((runningTotal, section) => {
    return runningTotal + (selectedFilters[section.id]?.length ?? 0);
  }, 0);
}

/**
 * True when the profile passes every section that has pills on.
 * Within one section, any matching pill is enough. Across sections, every section must pass.
 * Majors also match the short name (e.g. "CIS").
 */
export function profilePassesSelectedSections(
  profile: DiscoveryProfileLike,
  selectedFilters: FilterSelection
): boolean {
  for (const section of FILTER_SECTIONS) {
    const selectedOptions = selectedFilters[section.id] ?? [];
    if (selectedOptions.length === 0) continue;

    const profileValues = readProfileValues(profile, section.profileField).map((value) => value.toLowerCase());
    if (section.profileField === "major" && profile.majorShort) {
      profileValues.push(profile.majorShort.toLowerCase());
    }

    const sectionPasses = selectedOptions.some((option) => profileValues.includes(option.toLowerCase()));
    if (!sectionPasses) return false;
  }
  return true;
}
