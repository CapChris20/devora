// CECS opportunities data: loads opportunities.json, keeps only official links, and types each row.
// Source: official public umdearborn.edu pages (collected Dec 1, 2026).
// Manipulate here: replace opportunities.json to refresh the board; the shape is Opportunity below.

// ===== IMPORTS =====

import rawOpportunityList from "./opportunities.json";

// ===== NAMED CONSTANTS =====

export const OPPORTUNITY_TYPES = [
  { key: "research", label: "Research" },
  { key: "internship", label: "Internships" },
  { key: "ta-grader", label: "Campus jobs" },
  { key: "scholarship", label: "Scholarships" },
  { key: "competition", label: "Competitions" },
  { key: "hackathon", label: "Hackathons" },
  { key: "other", label: "Other" },
] as const;

export const OPPORTUNITY_MAJORS = [
  { key: "CIS", label: "Computer & Info Science" },
  { key: "ECE", label: "Electrical & Computer Eng." },
  { key: "IMSE", label: "Industrial & Mfg. Systems" },
  { key: "ME", label: "Mechanical Eng." },
  { key: "BENG", label: "Bioengineering" },
] as const;

export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number]["key"];
export type OpportunityMajor = (typeof OPPORTUNITY_MAJORS)[number]["key"];

// Only official UM-Dearborn hosts are ever rendered as links.
// vocab: allow-list = anything not on the list is dropped instead of trusted
const ALLOWED_URL_PREFIXES = ["https://umdearborn.edu/", "https://catalog.umd.umich.edu/"];
const MAX_TEXT_LENGTH = 400;
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// ===== TYPES =====

type RawOpportunity = {
  title?: unknown;
  type?: unknown;
  organization?: unknown;
  forMajors?: unknown;
  deadline?: unknown;
  howToApply?: unknown;
  url?: unknown;
};

export type Opportunity = {
  id: string;
  title: string;
  type: OpportunityType;
  organization: string;
  forMajors: OpportunityMajor[];
  // "2027-01-17", or null when it is rolling / no date is published
  deadline: string | null;
  howToApply: string;
  url: string;
};

// ===== HELPER FUNCTIONS =====

function readText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, MAX_TEXT_LENGTH);
}

function readOfficialUrl(value: unknown): string | null {
  const urlText = readText(value);
  return ALLOWED_URL_PREFIXES.some((prefix) => urlText.startsWith(prefix)) ? urlText : null;
}

function isOpportunityType(value: string): value is OpportunityType {
  return OPPORTUNITY_TYPES.some((type) => type.key === value);
}

function isOpportunityMajor(value: string): value is OpportunityMajor {
  return OPPORTUNITY_MAJORS.some((major) => major.key === value);
}

function readMajors(value: unknown): OpportunityMajor[] {
  if (!Array.isArray(value)) return [];
  return value.map(readText).filter(isOpportunityMajor);
}

function toOpportunity(raw: RawOpportunity, index: number): Opportunity | null {
  const title = readText(raw.title);
  const type = readText(raw.type);
  const url = readOfficialUrl(raw.url);

  // A card needs a title, a known type and an official link
  if (!title || !isOpportunityType(type) || !url) return null;

  const deadline = readText(raw.deadline);
  return {
    id: `${index}-${url}`,
    title,
    type,
    organization: readText(raw.organization),
    forMajors: readMajors(raw.forMajors),
    deadline: DATE_KEY_PATTERN.test(deadline) ? deadline : null,
    howToApply: readText(raw.howToApply),
    url,
  };
}

// ===== MAIN EXPORT =====

export const OPPORTUNITIES: Opportunity[] = (rawOpportunityList as RawOpportunity[])
  .map(toOpportunity)
  .filter((opportunity): opportunity is Opportunity => opportunity !== null);
