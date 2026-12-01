// Row of single-choice filter chips for a Campus Hub tab (All / CIS / ECE…), plus FilterToggleChip,
// one on/off chip for a yes/no filter. Each chip is a toggle button (aria-pressed); the row is a
// labelled group, like every hub filter. Selected chip = ink fill. HUB_CHIP_CLASS + HUB_CHIP_IDLE_CLASS
// give links and buttons on the new hub tabs the same chip look. Shadows and borders come from the
// nb theme, so dark and light both work; focus uses the shared NB_FOCUS ring.

"use client";

// ===== IMPORTS =====

import { NB_FOCUS } from "@/ui/shared/design-law/nb-parts";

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

// Shape, type, motion and focus of a hub chip; add HUB_CHIP_IDLE_CLASS (or the selected fill) for colour
export const HUB_CHIP_CLASS = `inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full border-2 border-nb-ink font-mono text-xs sm:text-[13px] font-black tracking-[0.08em] uppercase no-underline cursor-pointer transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-nb active:translate-x-0.5 active:translate-y-0.5 motion-reduce:transition-none ${NB_FOCUS}`;
export const HUB_CHIP_IDLE_CLASS = "bg-nb-white text-nb-ink shadow-nb-sm";
const CHIP_SELECTED_CLASS = "bg-nb-ink text-nb-white shadow-nb-sm";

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
            className={`${HUB_CHIP_CLASS} ${isSelected ? CHIP_SELECTED_CLASS : HUB_CHIP_IDLE_CLASS}`}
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

type FilterToggleChipProps = {
  label: string;
  isOn: boolean;
  onToggle: (nextIsOn: boolean) => void;
  count?: number;
  title?: string;
};

/**
 * One on/off chip for a yes/no filter, e.g. "Free tutoring". Pressed = filter on.
 * @param props.label - Chip text (also its accessible name)
 * @param props.isOn - Whether the filter is applied
 * @param props.onToggle - Called with the new on/off value
 * @returns The toggle button
 */
export function FilterToggleChip({ label, isOn, onToggle, count, title }: FilterToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      title={title}
      onClick={() => onToggle(!isOn)}
      className={`${HUB_CHIP_CLASS} ${isOn ? CHIP_SELECTED_CLASS : HUB_CHIP_IDLE_CLASS}`}
    >
      <span>{label}</span>
      {count !== undefined ? <span className="font-nb-mono text-[11px] font-bold opacity-70">{count}</span> : null}
    </button>
  );
}
