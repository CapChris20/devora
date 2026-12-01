// Faculty directory data (CECS plus Math & Statistics and Natural Sciences): loads cecs-faculty.json, keeps only safe links, and adds a short title.
// Source: official umdearborn.edu faculty profiles (collected Nov 2026), plus Rate My Professors URLs only.
// Manipulate here: replace cecs-faculty.json to refresh the directory; the shape is FacultyMember below.

// ===== IMPORTS =====

import rawFacultyList from "./cecs-faculty.json";

// ===== NAMED CONSTANTS =====

export const FACULTY_DEPARTMENTS = [
  { key: "CIS", label: "Computer & Info Science" },
  { key: "ECE", label: "Electrical & Computer Eng." },
  { key: "IMSE", label: "Industrial & Mfg. Systems" },
  { key: "ME", label: "Mechanical Eng." },
  { key: "MATH", label: "Math & Statistics" },
  // Includes Biology, Chemistry, Physics, Geology — UM-Dearborn's directory groups them this way
  { key: "NSCI", label: "Natural Sciences" },
] as const;

// Shown when the official profile lists no title
const FALLBACK_SHORT_TITLE = "Faculty";

export type FacultyDepartment = (typeof FACULTY_DEPARTMENTS)[number]["key"];

// Only these hosts are ever rendered as links or images.
// vocab: allow-list = anything not on the list is dropped instead of trusted
const PROFILE_URL_PREFIX = "https://umdearborn.edu/";
const REVIEWS_URL_PREFIX = "https://www.ratemyprofessors.com/professor/";
const MAX_TEXT_LENGTH = 200;

// ===== TYPES =====

type RawFacultyMember = {
  fullName?: unknown;
  title?: unknown;
  department?: unknown;
  researchAreas?: unknown;
  coursesTaught?: unknown;
  teachingAreas?: unknown;
  office?: unknown;
  profileUrl?: unknown;
  photoUrl?: unknown;
  rateMyProfessorsUrl?: unknown;
};

export type FacultyMember = {
  id: string;
  fullName: string;
  title: string;
  // "Lecturer IV, Computer and Information Science" → "Lecturer IV"
  shortTitle: string;
  department: FacultyDepartment;
  researchAreas: string[];
  coursesTaught: string[];
  // Subjects (not course codes) for faculty whose profile lists areas instead of courses
  teachingAreas: string[];
  office: string | null;
  profileUrl: string;
  photoUrl: string | null;
  rateMyProfessorsUrl: string | null;
};

// ===== HELPER FUNCTIONS =====

function readText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, MAX_TEXT_LENGTH);
}

function readTextList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(readText).filter(Boolean);
}

function readUrlWithPrefix(value: unknown, requiredPrefix: string): string | null {
  const urlText = readText(value);
  if (!urlText.startsWith(requiredPrefix)) return null;
  return urlText;
}

function isKnownDepartment(value: string): value is FacultyDepartment {
  return FACULTY_DEPARTMENTS.some((department) => department.key === value);
}

function readShortTitle(fullTitle: string): string {
  const titleBeforeComma = (fullTitle.split(",")[0] ?? "").trim();
  if (!titleBeforeComma) return FALLBACK_SHORT_TITLE;
  return titleBeforeComma;
}

function toFacultyMember(raw: RawFacultyMember): FacultyMember | null {
  const fullName = readText(raw.fullName);
  const department = readText(raw.department);
  const profileUrl = readUrlWithPrefix(raw.profileUrl, PROFILE_URL_PREFIX);

  // A card needs a name, a known department, and an official profile link
  if (!fullName || !isKnownDepartment(department) || !profileUrl) return null;

  const title = readText(raw.title);
  return {
    id: profileUrl,
    fullName,
    title,
    shortTitle: readShortTitle(title),
    department,
    researchAreas: readTextList(raw.researchAreas),
    coursesTaught: readTextList(raw.coursesTaught),
    teachingAreas: readTextList(raw.teachingAreas),
    office: readText(raw.office) || null,
    profileUrl,
    photoUrl: readUrlWithPrefix(raw.photoUrl, PROFILE_URL_PREFIX),
    rateMyProfessorsUrl: readUrlWithPrefix(raw.rateMyProfessorsUrl, REVIEWS_URL_PREFIX),
  };
}

// ===== MAIN EXPORT =====

export const FACULTY_MEMBERS: FacultyMember[] = (rawFacultyList as RawFacultyMember[])
  .map(toFacultyMember)
  .filter((member): member is FacultyMember => member !== null);
