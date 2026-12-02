// Campus Hub "Faculty" tab: every CECS, math and science faculty member as a card, with department chips and search.
// Search matches name, course code, research area, or title. Courses that have Devora study groups
// link into the Study Groups tab with that course pre-selected. Styles: faculty.css (fd- classes).

"use client";

// ===== IMPORTS =====

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import { useActivityCenter } from "../ActivityCenterContext";
import FacultyCard from "./FacultyCard";
import { FACULTY_DEPARTMENTS, FACULTY_MEMBERS, type FacultyDepartment } from "./faculty-data";
import "./faculty.css";

// ===== NAMED CONSTANTS =====

const ALL_DEPARTMENTS = "ALL" as const;
type DepartmentFilter = FacultyDepartment | typeof ALL_DEPARTMENTS;
// Manipulate here: cap on typed search length (keeps matching cheap)
const MAX_SEARCH_LENGTH = 60;

// ===== HELPER FUNCTIONS =====

// "CIS 350", "cis350" and "CIS-350" all compare equal
function normalizeCourseCode(courseCode: string): string {
  return courseCode.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function memberMatchesSearch(searchableText: string, normalizedSearch: string): boolean {
  if (!normalizedSearch) return true;
  return searchableText.includes(normalizedSearch);
}

// ===== MAIN COMPONENT =====

export default function FacultyDirectory() {
  const { groups, setCourseFilter } = useActivityCenter();
  const [departmentFilter, setDepartmentFilter] = useState<DepartmentFilter>(ALL_DEPARTMENTS);
  const [searchText, setSearchText] = useState("");

  // 1. Lower-cased text per member, built once, for search
  const searchableTextById = useMemo(() => {
    const textById = new Map<string, string>();
    for (const member of FACULTY_MEMBERS) {
      const courseText = member.coursesTaught.map(normalizeCourseCode).join(" ");
      const combinedText = [member.fullName, member.title, ...member.researchAreas, ...member.teachingAreas, ...member.coursesTaught, courseText]
        .join(" ")
        .toLowerCase();
      textById.set(member.id, combinedText);
    }
    return textById;
  }, []);

  // 2. Which course codes have Devora study groups (normalized code → real course string + count)
  const studyGroupCountByNormalizedCode = useMemo(() => {
    const countByCode = new Map<string, { course: string; groupCount: number }>();
    for (const group of groups) {
      const normalizedCode = normalizeCourseCode(group.course);
      const existingEntry = countByCode.get(normalizedCode);
      countByCode.set(normalizedCode, { course: group.course, groupCount: (existingEntry?.groupCount ?? 0) + 1 });
    }
    return countByCode;
  }, [groups]);

  // 3. Per-member lookup keyed by the member's own course text
  const readStudyGroupMatches = (coursesTaught: string[]) => {
    const matchesByCode = new Map<string, { course: string; groupCount: number }>();
    for (const courseCode of coursesTaught) {
      const match = studyGroupCountByNormalizedCode.get(normalizeCourseCode(courseCode));
      if (match) matchesByCode.set(courseCode, match);
    }
    return matchesByCode;
  };

  // 4. Apply department chip + search
  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleMembers = FACULTY_MEMBERS.filter((member) => {
    const matchesDepartment = departmentFilter === ALL_DEPARTMENTS || member.department === departmentFilter;
    if (!matchesDepartment) return false;
    return memberMatchesSearch(searchableTextById.get(member.id) ?? "", normalizedSearch);
  });

  const countForDepartment = (department: DepartmentFilter) => {
    if (department === ALL_DEPARTMENTS) return FACULTY_MEMBERS.length;
    return FACULTY_MEMBERS.filter((member) => member.department === department).length;
  };

  return (
    <div className="fd-root">
      {/* 5. Header */}
      <header className="fd-header">
        <h2 className="fd-heading">Faculty</h2>
        <p className="fd-sub">
          Who teaches what, where their office is, and what they research. Reviews open on Rate My Professors.
        </p>
      </header>

      {/* 6. Controls: department chips + search */}
      <div className="fd-controls">
        <div className="fd-dept-chips" role="group" aria-label="Filter by department">
          {[{ key: ALL_DEPARTMENTS, label: "All" }, ...FACULTY_DEPARTMENTS].map((department) => {
            const isSelected = departmentFilter === department.key;
            return (
              <button
                key={department.key}
                type="button"
                className={`fd-dept-chip ${isSelected ? "is-selected" : ""}`}
                aria-pressed={isSelected}
                onClick={() => setDepartmentFilter(department.key)}
                title={department.label}
              >
                {department.key === ALL_DEPARTMENTS ? "All" : department.key}
                <span className="fd-dept-count">{countForDepartment(department.key)}</span>
              </button>
            );
          })}
        </div>

        <label className="fd-search">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search faculty</span>
          <input
            type="search"
            placeholder="Name, course (CIS 350), or research…"
            value={searchText}
            maxLength={MAX_SEARCH_LENGTH}
            onChange={(event) => setSearchText(event.target.value)}
          />
          {searchText ? (
            <button type="button" className="fd-search-clear" onClick={() => setSearchText("")} aria-label="Clear search">
              <X size={14} />
            </button>
          ) : null}
        </label>
      </div>

      <p className="fd-count" aria-live="polite">
        Showing {visibleMembers.length} of {FACULTY_MEMBERS.length} faculty
      </p>

      {/* 7. Grid or empty state */}
      {visibleMembers.length > 0 ? (
        <div className="fd-grid">
          {visibleMembers.map((member) => (
            <FacultyCard
              key={member.id}
              member={member}
              studyGroupCourseByCode={readStudyGroupMatches(member.coursesTaught)}
              onOpenStudyGroups={setCourseFilter}
            />
          ))}
        </div>
      ) : (
        <div className="fd-empty">
          <p className="fd-empty-title">No faculty match that search</p>
          <button
            type="button"
            className="fd-btn"
            onClick={() => {
              setSearchText("");
              setDepartmentFilter(ALL_DEPARTMENTS);
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      <p className="fd-source">
        Info from official umdearborn.edu faculty profiles. Devora doesn&apos;t host reviews; the Reviews button opens
        Rate My Professors.
      </p>
    </div>
  );
}
