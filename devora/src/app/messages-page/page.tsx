// /messages-page is the old demo Campus Hub (sample data, canned chat replies).
// Real messaging lives at /messages, so this route sends people there.
import { redirect } from "next/navigation";

export default function OldMessagesPage() {
  redirect("/messages");
}
