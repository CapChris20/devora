// Row of single-choice filter chips for a Campus Hub tab (All / CIS / ECE…).
// Each chip is a toggle button (aria-pressed); the row is a labelled group, like every hub filter.
// Selected chip = ink fill. Shadows and borders come from the nb theme, so dark and light both work.

"use client";

// ===== TYPES =====

export type FilterChipOption<OptionKey extends string> = {
  key: OptionKey;
  label: string;
  // Optional item count shown inside the chip
  count?: number;
  // Optional longer name for the tooltip, e.g. "Electrical & Computer Eng." for "ECE"
  title?: string;
};

type FilterChipsProps<OptionKey extends string> = {
  // Read by screen readers as the group's name, e.g. "Filter by department"
  label: string;
  options: FilterChipOption<OptionKey>[];
  selectedKey: OptionKey;
  onSelect: (key: OptionKey) => void;
  className?: string;
};

// ===== NAMED CONSTANTS =====

const CHIP_BASE_CLASS =
  "inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full border-2 border-nb-ink font-mono text-xs sm:text-[13px] font-black tracking-[0.08em] uppercase cursor-pointer transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb active:translate-x-0.5 active:translate-y-0.5 motion-reduce:transition-none";
const CHIP_SELECTED_CLASS = "bg-nb-ink text-nb-white shadow-nb-sm";
const CHIP_IDLE_CLASS = "bg-nb-white text-nb-ink shadow-nb-sm";

// ===== MAIN COMPONENT =====

/**
 * Single-choice chip filter.
 * @param props.label - Accessible name of the chip group
 * @param props.options - Chips in display order
 * @param props.selectedKey - The chip that is on
 * @param props.onSelect - Called with the chip's key when it is pressed
 * @returns The chip group
 */
export default function FilterChips<OptionKey extends string>({
  label,
  options,
  selectedKey,
  onSelect,
  className = "",
}: FilterChipsProps<OptionKey>) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-2.5 ${className}`}>
      {options.map((option) => {
        const isSelected = option.key === selectedKey;
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={isSelected}
            title={option.title}
            onClick={() => onSelect(option.key)}
            className={`${CHIP_BASE_CLASS} ${isSelected ? CHIP_SELECTED_CLASS : CHIP_IDLE_CLASS}`}
          >
            <span>{option.label}</span>
            {option.count !== undefined ? (
              <span className="font-nb-mono text-[11px] font-bold opacity-70">{option.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
