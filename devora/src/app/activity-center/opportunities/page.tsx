// /activity-center/opportunities — Campus Hub tab: research, internships, campus jobs, scholarships
// and competitions for CECS students, from official umdearborn.edu pages, with deadlines where posted.

import type { Metadata } from "next";
import OpportunityBoard from "@/ui/activity-center/opportunities/OpportunityBoard";

export const metadata: Metadata = {
  title: "Opportunities — Campus Hub — Devora",
  description: "Research, internships, campus jobs, scholarships and competitions for CECS students at UM-Dearborn.",
};

export default function ActivityCenterOpportunitiesPage() {
  return <OpportunityBoard />;
}
