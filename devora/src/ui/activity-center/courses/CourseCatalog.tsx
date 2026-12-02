// Campus Hub "Courses" tab: every CECS, math and science course in the catalog as a card, with department, level and
// tutoring chips plus search. Search matches course code (any spacing), title, or description.
// Cards show who teaches each course (faculty directory), free ELC drop-in tutoring (campus data),
// and Devora study groups, which link into the Study Groups tab with that course pre-selected.

"use client";

// ===== IMPORTS =====

import { useMemo, useState } from "react";
import { BookOpen } from "lucide-react";

import { NbButton } from "@/ui/shared/design-law/nb-parts";

import { useActivityCenter } from "../ActivityCenterContext";
import { DROP_IN_TUTORING_BY_COURSE } from "../campus/campus-data";
import { FACULTY_MEMBERS } from "../faculty/faculty-data";
import EmptyState from "../shared/EmptyState";
import FilterChips, { FilterToggleChip, type FilterChipOption } from "../shared/FilterChips";
import HubSearch, { HubResultCount } from "../shared/HubSearch";
import HubTabHeader from "../shared/HubTabHeader";
import CourseCard from "./CourseCard";
import { COURSE_DEPARTMENTS, COURSES, normalizeCourseCode, type CourseDepartment } from "./courses-data";

// ===== NAMED CONSTANTS =====

const ALL_OPTION = "ALL" as const;
type DepartmentFilter = CourseDepartment | typeof ALL_OPTION;

const COURSE_LEVELS = ["100", "200", "300", "400"] as const;
type LevelFilter = (typeof COURSE_LEVELS)[number] | typeof ALL_OPTION;



// ===== HELPER FUNCTIONS =====

function hasDropInTutoring(courseCode: string): boolean {
  return DROP_IN_TUTORING_BY_COURSE.has(normalizeCourseCode(courseCode));
}

// Faculty write cross-listed and series courses with slashes: "CIS 435/525" → CIS435, CIS525;
// "CIS 4951/61/71/81" → CIS4951, CIS4961, CIS4971, CIS4981 (a short part replaces the last digits).
function expandTaughtCourseCodes(courseText: string): string[] {
  const [firstCode, ...moreNumbers] = courseText.split("/");
  const firstMatch = /^(.*?)(\d+)$/.exec(firstCode.trim());
  if (!firstMatch) return [normalizeCourseCode(courseText)];
  const [, subject, firstNumber] = firstMatch;
  const expandedCodes = [normalizeCourseCode(firstCode)];
  for (const numberPart of moreNumbers) {
    const trimmedPart = numberPart.trim();
    if (!/^\d+$/.test(trimmedPart) || trimmedPart.length > firstNumber.length) continue;
    const fullNumber = firstNumber.slice(0, firstNumber.length - trimmedPart.length) + trimmedPart;
    expandedCodes.push(normalizeCourseCode(`${subject}${fullNumber}`));
  }
  return expandedCodes;
}

// Plain text match, plus a code match ("cis-350", "CIS350") once the search has a course number in it
function courseMatchesSearch(searchableText: string, normalizedCode: string, trimmedSearch: string): boolean {
  if (!trimmedSearch) return true;
  if (searchableText.includes(trimmedSearch.toLowerCase())) return true;
  const searchAsCode = normalizeCourseCode(trimmedSearch);
  return /\d/.test(searchAsCode) && normalizedCode.includes(searchAsCode);
}

// ===== MAIN COMPONENT =====

export default function CourseCatalog() {
  const { groups, setCourseFilter } = useActivityCenter();
  const [departmentFilter, setDepartmentFilter] = useState<DepartmentFilter>(ALL_OPTION);
  const [levelFilter, setLevelFilter] = useState<LevelFilter>(ALL_OPTION);
  const [isTutoringOnly, setIsTutoringOnly] = useState(false);
  const [searchText, setSearchText] = useState("");

  // 1. Lower-cased text per course, built once, for search
  const searchableTextByCode = useMemo(() => {
    const textByCode = new Map<string, string>();
    for (const course of COURSES) {
      const combinedText = [course.code, normalizeCourseCode(course.code), course.title, course.description ?? ""]
        .join(" ")
        .toLowerCase();
      textByCode.set(course.code, combinedText);
    }
    return textByCode;
  }, []);

  // 2. Who teaches each course (normalized code → faculty names)
  const instructorNamesByCode = useMemo(() => {
    const namesByCode = new Map<string, string[]>();
    for (const member of FACULTY_MEMBERS) {
      const memberCodes = new Set(member.coursesTaught.flatMap(expandTaughtCourseCodes));
      for (const normalizedCode of Array.from(memberCodes)) {
        namesByCode.set(normalizedCode, [...(namesByCode.get(normalizedCode) ?? []), member.fullName]);
      }
    }
    return namesByCode;
  }, []);

  // 3. Which courses have Devora study groups (normalized code → real course string + count)
  const studyGroupCountByNormalizedCode = useMemo(() => {
    const countByCode = new Map<string, { course: string; groupCount: number }>();
    for (const group of groups) {
      const normalizedCode = normalizeCourseCode(group.course);
      const existingEntry = countByCode.get(normalizedCode);
      countByCode.set(normalizedCode, { course: group.course, groupCount: (existingEntry?.groupCount ?? 0) + 1 });
    }
    return countByCode;
  }, [groups]);

  // 4. Chip options with their totals
  const departmentOptions: FilterChipOption<DepartmentFilter>[] = [
    { key: ALL_OPTION, label: "All", count: COURSES.length, title: "All departments" },
    ...COURSE_DEPARTMENTS.map((department) => ({
      key: department.key,
      label: department.key,
      count: COURSES.filter((course) => course.department === department.key).length,
      title: department.label,
    })),
  ];
  const levelOptions: FilterChipOption<LevelFilter>[] = [
    { key: ALL_OPTION, label: "All levels", count: COURSES.length },
    ...COURSE_LEVELS.map((level) => ({
      key: level,
      label: `${level}-level`,
      count: COURSES.filter((course) => String(course.level) === level).length,
    })),
  ];
  const tutoringCourseCount = COURSES.filter((course) => hasDropInTutoring(course.code)).length;

  // 5. Apply chips + search
  const trimmedSearch = searchText.trim();
  const visibleCourses = COURSES.filter((course) => {
    if (departmentFilter !== ALL_OPTION && course.department !== departmentFilter) return false;
    if (levelFilter !== ALL_OPTION && String(course.level) !== levelFilter) return false;
    if (isTutoringOnly && !hasDropInTutoring(course.code)) return false;
    const searchableText = searchableTextByCode.get(course.code) ?? "";
    return courseMatchesSearch(searchableText, normalizeCourseCode(course.code), trimmedSearch);
  });

  const clearSearchAndFilters = () => {
    setSearchText("");
    setDepartmentFilter(ALL_OPTION);
    setLevelFilter(ALL_OPTION);
    setIsTutoringOnly(false);
  };

  return (
    <div className="w-full">
      {/* 6. Header */}
      <HubTabHeader
        eyebrow={`${COURSES.length} courses in the catalog`}
        title="Courses"
        description="Every undergraduate CIS and ECE course, the rest of the CECS core, and the math and science courses CECS majors take — with free tutoring and study groups where they exist."
      />

      {/* 7. Controls: department chips, level chips, then the free-tutoring toggle + search */}
      <div className="flex flex-col gap-3 mb-4">
        <FilterChips
          label="Filter by department"
          options={departmentOptions}
          selectedKey={departmentFilter}
          onSelect={setDepartmentFilter}
        />
        <FilterChips label="Filter by level" options={levelOptions} selectedKey={levelFilter} onSelect={setLevelFilter} />
        <div className="flex flex-wrap items-center gap-2.5">
          <FilterToggleChip
            label="Free tutoring"
            count={tutoringCourseCount}
            title="Only courses with free drop-in tutoring at the Engineering Learning Center"
            isOn={isTutoringOnly}
            onToggle={setIsTutoringOnly}
          />
          <HubSearch
            label="Search courses"
            placeholder="Code (CIS 350), title, or topic…"
            value={searchText}
            onChange={setSearchText}
          />
        </div>
      </div>

      <HubResultCount shownCount={visibleCourses.length} totalCount={COURSES.length} noun="courses" />

      {/* 8. Grid or empty state */}
      {visibleCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleCourses.map((course) => {
            const normalizedCode = normalizeCourseCode(course.code);
            return (
              <CourseCard
                key={course.code}
                course={course}
                instructorNames={instructorNamesByCode.get(normalizedCode) ?? []}
                tutoring={DROP_IN_TUTORING_BY_COURSE.get(normalizedCode) ?? null}
                studyGroupMatch={studyGroupCountByNormalizedCode.get(normalizedCode) ?? null}
                onOpenStudyGroups={setCourseFilter}
              />
            );
          })}
        </div>
      ) : (
        <EmptyState
          statusTag="COURSES // 0_MATCH"
          title="No courses match"
          description="Try another code or clear the filters."
          icon={<BookOpen size={28} strokeWidth={2.3} aria-hidden="true" className="text-nb-ink" />}
          action={<NbButton onClick={clearSearchAndFilters}>Clear filters</NbButton>}
        />
      )}

      <p className="mt-8 text-center text-xs text-nb-muted">
        From the official UM-Dearborn undergraduate catalog. Course links open the department&apos;s course list.
      </p>
    </div>
  );
}
