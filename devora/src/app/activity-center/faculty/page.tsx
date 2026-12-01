// /activity-center/faculty — Campus Hub tab: CECS, math and science faculty directory.
// Public info from official umdearborn.edu profiles, plus a link out to each professor's reviews.

import type { Metadata } from "next";
import FacultyDirectory from "@/ui/activity-center/faculty/FacultyDirectory";

export const metadata: Metadata = {
  title: "Faculty — Campus Hub — Devora",
  description: "CECS, math and science faculty at UM-Dearborn: research areas, courses, offices, and profile links.",
};

export default function ActivityCenterFacultyPage() {
  return <FacultyDirectory />;
}
