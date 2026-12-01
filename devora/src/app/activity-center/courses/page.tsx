// /activity-center/courses — Campus Hub tab: CECS course catalog.
// Every undergraduate CIS and ECE course, the CECS core, and math and science courses, from the official UM-Dearborn catalog.

import type { Metadata } from "next";
import CourseCatalog from "@/ui/activity-center/courses/CourseCatalog";

export const metadata: Metadata = {
  title: "Courses — Campus Hub — Devora",
  description: "CECS, math and science courses at UM-Dearborn: credits, prerequisites, who teaches them, and free tutoring.",
};

export default function ActivityCenterCoursesPage() {
  return <CourseCatalog />;
}
