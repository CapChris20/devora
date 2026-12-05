// Fixed cookie consent bar — disclose essential storage and gate optional analytics.
// Flow: mount → read consent → show bar until Accept or Reject → persist choice.
// Used from AppWrapper so every route can honor the choice. Analytics stay off until Accept.
// Rounded poster style (cookie-banner.css, cb- classes): floating card, sticker title, two equal pill buttons.

"use client";

// ===== IMPORTS =====

import Link from "next/link";
import { useEffect, useState } from "react";
import { NB_FONT_CLASS_NAME } from "@/ui/shared/design-law/nb-fonts";
import "./cookie-banner.css";

import {
  COOKIE_CONSENT_ACCEPTED,
  COOKIE_CONSENT_REJECTED,
  readCookieConsent,
  writeCookieConsent,
  type CookieConsentValue,
} from "@/backend/privacy/cookie-consent";

// ===== NAMED CONSTANTS =====

const COOKIES_POLICY_PATH = "/cookies-page";
const PRIVACY_POLICY_PATH = "/privacy-page";
const BANNER_TITLE = "Cookies & privacy";
const BANNER_BODY =
  "Devora uses essential browser storage to keep you signed in and remember your dark/light mode preference. Optional analytics stay off unless you accept.";
const LEARN_MORE_LABEL = "Cookie Policy";
const PRIVACY_LINK_LABEL = "Privacy Policy";
const ACCEPT_LABEL = "Accept analytics";
const REJECT_LABEL = "Essential only";
const OPEN_SETTINGS_EVENT = "devora:open-cookie-settings";

// ===== HELPER FUNCTIONS =====

function readInitialConsent(): CookieConsentValue {
  return readCookieConsent();
}

// ===== MAIN COMPONENT =====

/**
 * Site-wide cookie banner. Hidden after the student accepts or rejects analytics.
 * Built with solid neo-brutalist surfaces, high contrast, and crisp borders.
 */
export default function CookieConsentBanner() {
  const [consentValue, setConsentValue] = useState<CookieConsentValue | "pending">(null);

  useEffect(() => {
    setConsentValue(readInitialConsent() ?? "pending");

    const openSettings = () => {
      setConsentValue("pending");
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, openSettings);
    return () => {
      window.removeEventListener(OPEN_SETTINGS_EVENT, openSettings);
    };
  }, []);

  const saveConsent = (
    nextValue: typeof COOKIE_CONSENT_ACCEPTED | typeof COOKIE_CONSENT_REJECTED
  ) => {
    writeCookieConsent(nextValue);
    setConsentValue(nextValue);
  };

  if (consentValue !== "pending") {
    return null;
  }

  return (
    // Light/dark comes from html[data-theme] in the CSS, so there is no flash on first paint
    <aside className={`cb-wrap ${NB_FONT_CLASS_NAME}`} role="dialog" aria-label={BANNER_TITLE} aria-live="polite">
      <div className="cb-card">
        {/* 1. Sticker title on the top edge */}
        <span className="cb-sticker">{BANNER_TITLE}</span>

        {/* 2. What we store, with policy links */}
        <div className="cb-copy">
          <p className="cb-body">
            {BANNER_BODY} <Link href={COOKIES_POLICY_PATH}>{LEARN_MORE_LABEL}</Link>
            {" · "}
            <Link href={PRIVACY_POLICY_PATH}>{PRIVACY_LINK_LABEL}</Link>
          </p>
        </div>

        {/* 3. Two equal choices (stacked full-width on phones, Accept on top) */}
        <div className="cb-actions">
          <button type="button" className="cb-btn" onClick={() => saveConsent(COOKIE_CONSENT_REJECTED)}>
            {REJECT_LABEL}
          </button>
          <button type="button" className="cb-btn cb-btn-primary" onClick={() => saveConsent(COOKIE_CONSENT_ACCEPTED)}>
            {ACCEPT_LABEL}
          </button>
        </div>
      </div>
    </aside>
  );
}

/**
 * Ask the banner to show again (footer Cookie settings link).
 */
export function openCookieConsentSettings(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}
