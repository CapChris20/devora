// Pill link to an official umdearborn.edu page, opened in a new tab.
// Used for each service's "Website", each building's "Building info", and the academic calendar.
// Screen readers also hear what the link is for and that it opens a new tab.

// ===== IMPORTS =====

import { ArrowUpRight } from "lucide-react";

import { NB_FOCUS } from "@/ui/shared/design-law/nb-parts";

// ===== NAMED CONSTANTS =====

const LINK_OUT_CLASS = `inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border-2 border-nb-ink bg-nb-white text-nb-ink shadow-nb-sm font-mono text-xs font-black tracking-[0.08em] uppercase no-underline motion-safe:transition-[transform,box-shadow] motion-safe:duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb active:translate-x-0.5 active:translate-y-0.5 active:shadow-nb-sm ${NB_FOCUS}`;

// ===== TYPES =====

type LinkOutProps = {
  href: string;
  label: string;
  // Extra words for screen readers, e.g. the service name, so "Website" links are told apart
  context?: string;
  className?: string;
};

// ===== MAIN COMPONENT =====

/**
 * External link pill (target="_blank", rel="noopener noreferrer").
 * @param props.href - Official page to open
 * @param props.label - Visible link text
 * @param props.context - Optional screen-reader-only description of what the link is for
 * @returns The link element
 */
export default function LinkOut({ href, label, context, className = "" }: LinkOutProps) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${LINK_OUT_CLASS} ${className}`}>
      <span>{label}</span>
      <span className="sr-only">{context ? `, ${context}` : ""} (opens in a new tab)</span>
      <ArrowUpRight size={14} strokeWidth={2.8} aria-hidden="true" />
    </a>
  );
}
