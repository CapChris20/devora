// Page chrome for /contact-page: themed background, navbar, the contact screen, and the footer.
// Mirrors the FAQs page shell so the two public help pages look like a pair.

"use client";

import type { ReactNode } from "react";

import NavBar from "@/ui/shared/navbar/NavBar";
import Footer from "@/ui/shared/footer/Footer";
import { useTheme } from "@/ui/shared/theme/DarkLightMode";
import ContactScreen from "./ContactScreen";

// No navbar item is "current" on this page (Contact lives in the footer)
const EMPTY_NAV_ACTIVE_ITEM = "";

// children replaces the contact form (the team inbox at /contact-page/inbox uses this)
export default function ContactPageShell({ children }: { children?: ReactNode }) {
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <div className={`min-h-screen relative ${isLight ? "bg-[#faf8f5] text-[#0a0a0a]" : "bg-[#0e0918] text-[#ffffff]"}`}>
      <div className="relative z-10 min-h-screen flex flex-col">
        <NavBar activeItem={EMPTY_NAV_ACTIVE_ITEM} />
        <main className="flex-1 pt-[calc(clamp(64px,7vw,84px)+48px)] pb-24">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">
            {children ?? <ContactScreen />}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
