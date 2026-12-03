// /contact-page — message the Devora team (form for signed-in students, email for everyone).
// Thin route file; the UI lives in src/ui/contact/ContactScreen.tsx inside the same shell as the FAQs page.

import type { Metadata } from "next";

import ContactPageShell from "@/ui/contact/ContactPageShell";

export const metadata: Metadata = {
  title: "Contact — Devora",
  description: "Report a bug, suggest a feature, get account help, or report a user to the Devora team.",
};

export default function ContactPage() {
  return <ContactPageShell />;
}
