// Search field for a Campus Hub tab: a labelled pill with a search icon and a clear button,
// plus HubResultCount, the "Showing X of Y" line announced to screen readers as results change.

"use client";

// ===== IMPORTS =====

import { Search, X } from "lucide-react";

import { NB_FOCUS } from "@/ui/shared/design-law/nb-parts";

// ===== NAMED CONSTANTS =====

// Manipulate here: cap on typed search length (keeps matching cheap)
const DEFAULT_MAX_SEARCH_LENGTH = 60;

// ===== TYPES =====

type HubSearchProps = {
  // Hidden label read by screen readers, e.g. "Search courses"
  label: string;
  placeholder: string;
  value: string;
  onChange: (nextValue: string) => void;
  maxLength?: number;
};

type HubResultCountProps = {
  shownCount: number;
  totalCount: number;
  // Plural noun for what is counted, e.g. "courses"
  noun: string;
};

// ===== MAIN COMPONENTS =====

/**
 * Pill search input with a clear button.
 * @param props.label - Screen-reader label
 * @param props.placeholder - Example of what to type
 * @param props.value - Current text
 * @param props.onChange - Called with the new text (empty string on clear)
 * @param props.maxLength - Optional length cap
 * @returns The labelled search field
 */
export default function HubSearch({
  label,
  placeholder,
  value,
  onChange,
  maxLength = DEFAULT_MAX_SEARCH_LENGTH,
}: HubSearchProps) {
  return (
    // min-w (not flex-basis) so the field keeps its pill shape in row and column layouts alike.
    // The ring follows the text box's :focus-visible like NB_FOCUS (the clear button has its own ring);
    // browsers count a clicked text box as focus-visible too.
    <label className="flex items-center gap-2 flex-1 min-w-[min(100%,260px)] max-w-[420px] min-h-[44px] px-4 rounded-full border-2 border-nb-ink bg-nb-white text-nb-muted shadow-nb-sm has-[input:focus-visible]:outline has-[input:focus-visible]:outline-[3px] has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-nb-pink">
      <Search size={16} aria-hidden="true" className="flex-shrink-0" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        placeholder={placeholder}
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className="flex-1 min-w-0 border-0 bg-transparent font-mono text-[13px] text-nb-ink placeholder:text-nb-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className={`grid place-items-center w-6 h-6 flex-shrink-0 rounded-full bg-nb-paper text-nb-ink cursor-pointer ${NB_FOCUS}`}
        >
          <X size={14} aria-hidden="true" />
        </button>
      ) : null}
    </label>
  );
}

/**
 * "Showing X of Y things" line, announced politely when the numbers change.
 * @returns The count paragraph
 */
export function HubResultCount({ shownCount, totalCount, noun }: HubResultCountProps) {
  return (
    <p
      aria-live="polite"
      className="m-0 mb-5 font-nb-mono text-xs font-bold tracking-[0.08em] uppercase text-nb-muted"
    >
      Showing {shownCount} of {totalCount} {noun}
    </p>
  );
}
