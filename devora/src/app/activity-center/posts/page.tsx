// Posts tab for the Campus Hub (/activity-center/posts).
// Students post updates and pictures; "For you" mixes in posts from clubs they follow.

import type { Metadata } from "next";
import PostsFeed from "@/ui/activity-center/posts/PostsFeed";

export const metadata: Metadata = {
  title: "Posts — Campus Hub — Devora",
  description: "What UM-Dearborn students are posting on Devora.",
};

export default function ActivityCenterPostsPage() {
  return <PostsFeed />;
}
