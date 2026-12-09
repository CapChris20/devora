// /contact-page/inbox — the Devora team's Contact form inbox (team account only).
// Thin route file; the UI lives in src/ui/contact/ContactInboxScreen.tsx inside the contact page shell.

import type { Metadata } from "next";

import ContactPageShell from "@/ui/contact/ContactPageShell";
import ContactInboxScreen from "@/ui/contact/ContactInboxScreen";

export const metadata: Metadata = {
  title: "Team inbox — Devora",
  robots: { index: false, follow: false },
};

export default function ContactInboxPage() {
  return (
    <ContactPageShell>
      <ContactInboxScreen />
    </ContactPageShell>
  );
}
