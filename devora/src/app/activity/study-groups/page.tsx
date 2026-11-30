// /activity/study-groups is the old placeholder page. Study groups live in the Campus Hub now.
import { redirect } from "next/navigation";

export default function OldStudyGroupsPage() {
  redirect("/activity-center/study-groups");
}
