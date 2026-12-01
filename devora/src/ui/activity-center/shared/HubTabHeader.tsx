// Campus Hub tab header: mono eyebrow with a brand dot, the tab's h2 title, a one-line description,
// and an optional action on the right. Same look as the Events and Study Groups headers.
// Used by the Courses, Campus and Opportunities tabs.

import type { ReactNode } from "react";

// ===== TYPES =====

type HubTabHeaderProps = {
  // Short status line above the title, e.g. "202 courses in the catalog"
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
};

// ===== MAIN COMPONENT =====

/**
 * Header block for a Campus Hub tab.
 * @param props.eyebrow - Mono status line above the title
 * @param props.title - The tab's heading (rendered as h2 under the hub's h1)
 * @param props.description - One or two sentences under the title
 * @param props.action - Optional button or link on the right
 * @returns The header element
 */
export default function HubTabHeader({ eyebrow, title, description, action }: HubTabHeaderProps) {
  return (
    <div data-in className="flex flex-wrap items-end justify-between gap-3.5 mb-6 sm:mb-8">
      <div className="min-w-0">
        <p className="flex items-center gap-2 mb-2 font-nb-mono text-[11px] font-bold tracking-[0.18em] uppercase text-nb-muted">
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 rounded-full border-2 border-nb-ink bg-nb-brand flex-shrink-0"
          />
          <span>{eyebrow}</span>
        </p>
        <h2 className="m-0 text-[clamp(28px,4vw,38px)] font-bold tracking-[-0.025em] leading-[1.05] text-nb-ink">
          {title}
        </h2>
        <p className="mt-2 text-base text-nb-muted max-w-[56ch]">{description}</p>
      </div>

      {action}
    </div>
  );
}
