// One CECS faculty member as a rounded poster card: photo (or initials), name, title, office,
// research chips, course chips (a course with Devora study groups links to the Study Groups tab),
// and two link-outs: the official umdearborn.edu profile and their Rate My Professors page.

"use client";

// ===== IMPORTS =====

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, Star, Users } from "lucide-react";

import type { FacultyMember } from "./faculty-data";

// ===== NAMED CONSTANTS =====

// Manipulate here: how many research chips show before "+N more"
const MAX_RESEARCH_CHIPS = 3;
const STUDY_GROUPS_PATH = "/activity-center/study-groups";

// ===== HELPER FUNCTIONS =====

function readInitials(fullName: string): string {
  const nameParts = fullName.trim().split(/\s+/);
  const firstInitial = nameParts[0]?.[0] ?? "";
  const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : "";
  return `${firstInitial}${lastInitial}`.toUpperCase();
}

// Photo from umdearborn.edu, or initials when there is no photo or it fails to load
function FacultyAvatar({ fullName, photoUrl }: { fullName: string; photoUrl: string | null }) {
  const [hasPhotoFailed, setHasPhotoFailed] = useState(false);
  const shouldShowPhoto = Boolean(photoUrl) && !hasPhotoFailed;

  if (!shouldShowPhoto) {
    return <span className="fd-avatar fd-avatar-initials">{readInitials(fullName)}</span>;
  }

  return (
    // vocab: plain <img> (not next/image) so the photo loads straight from umdearborn.edu
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="fd-avatar"
      src={photoUrl ?? ""}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasPhotoFailed(true)}
    />
  );
}

// ===== MAIN COMPONENT =====

type FacultyCardProps = {
  member: FacultyMember;
  // Course code → the exact course string used by Devora study groups, for courses that have groups
  studyGroupCourseByCode: Map<string, { course: string; groupCount: number }>;
  onOpenStudyGroups: (course: string) => void;
};

export default function FacultyCard({ member, studyGroupCourseByCode, onOpenStudyGroups }: FacultyCardProps) {
  const visibleResearch = member.researchAreas.slice(0, MAX_RESEARCH_CHIPS);
  const hiddenResearchCount = member.researchAreas.length - visibleResearch.length;

  return (
    <article className={`fd-card fd-dept-${member.department.toLowerCase()}`}>
      {/* 1. Color band with department tag */}
      <div className="fd-band" aria-hidden="true" />
      <span className="fd-dept-tag">{member.department}</span>

      {/* 2. Avatar, name, title, office */}
      <div className="fd-head">
        <FacultyAvatar fullName={member.fullName} photoUrl={member.photoUrl} />
        <h3 className="fd-name">{member.fullName}</h3>
        <p className="fd-title">{member.shortTitle}</p>
        {member.office ? (
          <p className="fd-office">
            <MapPin size={13} strokeWidth={2.6} aria-hidden="true" />
            {member.office}
          </p>
        ) : null}
      </div>

      {/* 3. Research areas */}
      {visibleResearch.length > 0 ? (
        <div className="fd-section">
          <p className="fd-label">Research</p>
          <ul className="fd-chips">
            {visibleResearch.map((area) => (
              <li key={area} className="fd-chip">{area}</li>
            ))}
            {hiddenResearchCount > 0 ? <li className="fd-chip fd-chip-more">+{hiddenResearchCount} more</li> : null}
          </ul>
        </div>
      ) : null}

      {/* 4. Courses; ones with Devora study groups become buttons */}
      {member.coursesTaught.length > 0 ? (
        <div className="fd-section">
          <p className="fd-label">Teaches</p>
          <ul className="fd-chips">
            {member.coursesTaught.map((courseCode) => {
              const studyGroupMatch = studyGroupCourseByCode.get(courseCode);
              if (!studyGroupMatch) {
                return <li key={courseCode} className="fd-chip fd-chip-course">{courseCode}</li>;
              }
              return (
                <li key={courseCode}>
                  <Link
                    href={STUDY_GROUPS_PATH}
                    className="fd-chip fd-chip-course fd-chip-groups"
                    onClick={() => onOpenStudyGroups(studyGroupMatch.course)}
                    title={`${studyGroupMatch.groupCount} Devora study group(s) for ${courseCode}`}
                  >
                    {courseCode}
                    <Users size={12} strokeWidth={2.8} aria-hidden="true" />
                    {studyGroupMatch.groupCount}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {/* 4b. Subjects, for math and science faculty whose profiles list areas instead of course codes */}
      {member.coursesTaught.length === 0 && member.teachingAreas.length > 0 ? (
        <div className="fd-section">
          <p className="fd-label">Teaches</p>
          <ul className="fd-chips">
            {member.teachingAreas.map((area) => (
              <li key={area} className="fd-chip fd-chip-course">{area}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* 5. Link-outs: official profile + reviews */}
      <div className="fd-actions">
        <a className="fd-btn fd-btn-primary" href={member.profileUrl} target="_blank" rel="noopener noreferrer">
          Profile
          <ArrowUpRight size={15} strokeWidth={2.8} aria-hidden="true" />
        </a>
        {member.rateMyProfessorsUrl ? (
          <a className="fd-btn" href={member.rateMyProfessorsUrl} target="_blank" rel="noopener noreferrer">
            <Star size={14} strokeWidth={2.8} aria-hidden="true" />
            Reviews
          </a>
        ) : (
          <span className="fd-btn fd-btn-disabled" aria-disabled="true">No reviews link</span>
        )}
      </div>
    </article>
  );
}
