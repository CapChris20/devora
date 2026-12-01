// Course catalog data (CECS plus the math and science courses CECS students take): loads cecs-courses.json, keeps only official catalog links, and types each course.
// Source: the official UM-Dearborn undergraduate catalog (catalog.umd.umich.edu, collected Dec 1, 2026).
// Manipulate here: replace cecs-courses.json to refresh the catalog; the shape is Course below.

// ===== IMPORTS =====

import rawCourseList from "./cecs-courses.json";

// ===== NAMED CONSTANTS =====

export const COURSE_DEPARTMENTS = [
  { key: "CIS", label: "Computer & Info Science" },
  { key: "ECE", label: "Electrical & Computer Eng." },
  { key: "IMSE", label: "Industrial & Mfg. Systems" },
  { key: "ME", label: "Mechanical Eng." },
  { key: "BENG", label: "Bioengineering" },
  { key: "ENGR", label: "General Engineering" },
  // Math and science (College of Arts, Sciences, and Letters) — the requirements CECS majors take
  { key: "MATH", label: "Mathematics" },
  { key: "STAT", label: "Statistics" },
  { key: "PHYS", label: "Physics" },
  { key: "CHEM", label: "Chemistry" },
  { key: "BCHM", label: "Biochemistry" },
  { key: "BIOL", label: "Biology" },
  { key: "MICR", label: "Microbiology" },
  { key: "ESCI", label: "Environmental Science" },
  { key: "GEOL", label: "Geology" },
  { key: "ASTR", label: "Astronomy" },
  { key: "NSCI", label: "Natural Sciences" },
] as const;

export type CourseDepartment = (typeof COURSE_DEPARTMENTS)[number]["key"];

// The catalog has no per-course pages, so each link opens that department's course list.
const CATALOG_URL_PREFIX = "https://catalog.umd.umich.edu/";
const MAX_TEXT_LENGTH = 400;
// "CIS 350", "ECE 4951", recitation sections like "ECE 210R", and lettered topics like "GEOL 305D"
const COURSE_CODE_PATTERN = /^([A-Z]{2,5})\s+(\d{3,4})[A-Z]?$/;

// ===== TYPES =====

type RawCourse = {
  code?: unknown;
  title?: unknown;
  credits?: unknown;
  department?: unknown;
  description?: unknown;
  prerequisites?: unknown;
  url?: unknown;
};

export type Course = {
  // "CIS 350"
  code: string;
  title: string;
  // "3", or a range like "1-3" for variable-credit courses
  credits: string;
  department: CourseDepartment;
  // 100, 200, 300, 400 — the course's level, from its number
  level: number;
  description: string | null;
  // As published; a * means it may be taken at the same time
  prerequisites: string | null;
  catalogUrl: string;
};

// ===== HELPER FUNCTIONS =====

function readText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, MAX_TEXT_LENGTH);
}

function readCredits(value: unknown): string {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return readText(value);
}

function isCourseDepartment(value: string): value is CourseDepartment {
  return COURSE_DEPARTMENTS.some((department) => department.key === value);
}

/**
 * "CIS 350", "cis350" and "CIS-350" all compare equal.
 */
export function normalizeCourseCode(courseCode: string): string {
  return courseCode.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

// "CIS 3501" → 300, "ENGR 100" → 100
function readCourseLevel(courseNumber: string): number {
  return Number(courseNumber[0]) * 100;
}

function toCourse(raw: RawCourse): Course | null {
  const code = readText(raw.code);
  const department = readText(raw.department);
  const catalogUrl = readText(raw.url);
  const codeMatch = COURSE_CODE_PATTERN.exec(code);

  // A course needs a well-formed code, a title, a known department and an official catalog link
  if (!codeMatch || !isCourseDepartment(department) || !catalogUrl.startsWith(CATALOG_URL_PREFIX)) return null;
  const title = readText(raw.title);
  if (!title) return null;

  return {
    code,
    title,
    credits: readCredits(raw.credits),
    department,
    level: readCourseLevel(codeMatch[2]),
    description: readText(raw.description) || null,
    prerequisites: readText(raw.prerequisites) || null,
    catalogUrl,
  };
}

// ===== MAIN EXPORT =====

export const COURSES: Course[] = (rawCourseList as RawCourse[])
  .map(toCourse)
  .filter((course): course is Course => course !== null);
