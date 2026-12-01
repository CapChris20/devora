// /activity-center/campus — Campus Hub tab: campus basics.
// Key dates from the academic calendar, which student services are open right now, and what's inside each building.

import type { Metadata } from "next";
import CampusBasics from "@/ui/activity-center/campus/CampusBasics";

export const metadata: Metadata = {
  title: "Campus — Campus Hub — Devora",
  description: "UM-Dearborn key dates, student service hours (open now, in Dearborn time), and what's inside each building.",
};

export default function ActivityCenterCampusPage() {
  return <CampusBasics />;
}
