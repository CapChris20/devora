// One CECS course as a card: code and credits, title, short description, prerequisites,
// who teaches it, and actions — free drop-in tutoring (links to the Campus tab), Devora study groups
// (links to the Study Groups tab with the course pre-selected), and the official catalog page.

"use client";

// ===== IMPORTS =====

import Link from "next/link";
import { ArrowUpRight, GraduationCap, Users } from "lucide-react";

import type { DropInTutoring } from "../campus/campus-data";
import { HUB_CHIP_CLASS, HUB_CHIP_IDLE_CLASS } from "../shared/FilterChips";
import Tag from "../shared/Tag";
import type { Course } from "./courses-data";

// ===== NAMED CONSTANTS =====

// Manipulate here: how many instructor names show before "+N more"
const MAX_INSTRUCTOR_NAMES = 3;
const STUDY_GROUPS_PATH = "/activity-center/study-groups";
const CAMPUS_PATH = "/activity-center/campus";
// Same chip look, size and focus ring as the hub filter chips
const CARD_ACTION_CLASS = `${HUB_CHIP_CLASS} ${HUB_CHIP_IDLE_CLASS}`;

// ===== HELPER FUNCTIONS =====

// "3" → "3 credits", "1-3" → "1–3 credits", "1" → "1 credit"
function formatCredits(credits: string): string {
  const unit = credits === "1" ? "credit" : "credits";
  return `${credits.replace("-", "–")} ${unit}`;
}

function formatInstructors(instructorNames: string[]): string {
  const visibleNames = instructorNames.slice(0, MAX_INSTRUCTOR_NAMES);
  const hiddenCount = instructorNames.length - visibleNames.length;
  const nameList = visibleNames.join(", ");
  return hiddenCount > 0 ? `${nameList} +${hiddenCount} more` : nameList;
}

// ===== MAIN COMPONENT =====

type CourseCardProps = {
  course: Course;
  // Faculty who list this course, in directory order
  instructorNames: string[];
  tutoring: DropInTutoring | null;
  // The exact course string Devora study groups use, with how many groups exist; null when none
  studyGroupMatch: { course: string; groupCount: number } | null;
  onOpenStudyGroups: (course: string) => void;
};

export default function CourseCard({
  course,
  instructorNames,
  tutoring,
  studyGroupMatch,
  onOpenStudyGroups,
}: CourseCardProps) {

  return (
    <article data-in className="flex flex-col gap-3 p-5 min-w-0 bg-nb-white border-nb border-nb-ink rounded-nb shadow-nb-card">
      {/* 1. Code + credits */}
      <div className="flex items-center justify-between gap-3">
        <span className="font-nb-mono text-sm font-bold tracking-[0.06em] text-nb-ink">{course.code}</span>
        <Tag>{formatCredits(course.credits)}</Tag>
      </div>

      {/* 2. Title, description, prerequisites */}
      <h3 className="m-0 text-lg font-bold text-nb-ink leading-tight">{course.title}</h3>
      {course.description ? (
        <p className="m-0 text-sm text-nb-muted leading-relaxed line-clamp-3">{course.description}</p>
      ) : null}
      {course.prerequisites ? (
        <p className="m-0 text-xs text-nb-muted">
          <span className="font-bold text-nb-ink">Prereqs:</span> {course.prerequisites}
        </p>
      ) : null}

      {/* 3. Faculty who teach it */}
      {instructorNames.length > 0 ? (
        <p className="m-0 text-xs text-nb-muted">
          <span className="font-bold text-nb-ink">Taught by</span> {formatInstructors(instructorNames)}
        </p>
      ) : null}

      {/* 4. Free tutoring, as text so the location is never cut off */}
      {tutoring ? (
        <p className="m-0 text-xs text-nb-muted">
          <span className="font-bold text-nb-ink">Free drop-in tutoring</span>
          {tutoring.location ? ` at ${tutoring.location}` : ""}
        </p>
      ) : null}

      {/* 5. Actions: tutoring hours, study groups, catalog */}
      <div className="mt-auto pt-2 flex flex-wrap items-center gap-2.5">
        {tutoring ? (
          <Link href={CAMPUS_PATH} title={tutoring.serviceName} className={CARD_ACTION_CLASS}>
            <GraduationCap size={14} strokeWidth={2.8} aria-hidden="true" />
            Tutoring hours
          </Link>
        ) : null}

        {studyGroupMatch ? (
          <Link
            href={STUDY_GROUPS_PATH}
            className={CARD_ACTION_CLASS}
            onClick={() => onOpenStudyGroups(studyGroupMatch.course)}
            title={`${studyGroupMatch.groupCount} Devora study group(s) for ${course.code}`}
          >
            <Users size={13} strokeWidth={2.8} aria-hidden="true" />
            {studyGroupMatch.groupCount} {studyGroupMatch.groupCount === 1 ? "study group" : "study groups"}
          </Link>
        ) : null}

        <a
          href={course.catalogUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${CARD_ACTION_CLASS} ml-auto`}
        >
          Catalog
          <span className="sr-only">: {course.code} (opens in a new tab)</span>
          <ArrowUpRight size={14} strokeWidth={2.8} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
