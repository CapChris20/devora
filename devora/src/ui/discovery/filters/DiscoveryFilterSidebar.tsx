// Filter sidebar body for Discovery Grid per DISCOVERY_GRID.md § 4.8.
// Fieldsets with mono legends, 40px .pill buttons with aria-pressed.
// Long sections show the first few pills plus any selected ones, with a Show all / Show less toggle.

"use client";

// ===== IMPORTS =====

import { useState } from "react";

import {
  FILTER_SECTIONS,
  type FilterSection,
  type FilterSectionId,
} from "../filter-options";

// ===== NAMED CONSTANTS =====

// Manipulate here: sections with more pills than this get a "Show all" toggle,
// and show COLLAPSED_PILL_COUNT pills until it is opened
const LONG_SECTION_PILL_COUNT = 16;
const COLLAPSED_PILL_COUNT = 12;

// ===== HELPER FUNCTIONS =====

// Collapsed view = the first few pills, plus any selected pill further down so it never hides
function readVisibleOptions(section: FilterSection, selectedOptions: string[], isExpanded: boolean): readonly string[] {
  const isShortSection = section.options.length <= LONG_SECTION_PILL_COUNT;
  if (isExpanded || isShortSection) return section.options;

  const firstOptions = section.options.slice(0, COLLAPSED_PILL_COUNT);
  const selectedFurtherDown = section.options.filter(
    (option, optionIndex) => optionIndex >= COLLAPSED_PILL_COUNT && selectedOptions.includes(option)
  );
  return [...firstOptions, ...selectedFurtherDown];
}

// ===== TYPES =====

type DiscoveryFilterSidebarProps = {
  selected: Record<FilterSectionId, string[]>;
  onToggle: (sectionId: FilterSectionId, option: string) => void;
};

// ===== MAIN COMPONENT =====

/**
 * Filter sections per DISCOVERY_GRID.md § 4.8.
 * Renders fieldsets with Space Mono legends and 40px .pill buttons.
 */
export default function DiscoveryFilterSidebar({
  selected,
  onToggle,
}: DiscoveryFilterSidebarProps) {
  const [expandedSectionIds, setExpandedSectionIds] = useState<string[]>([]);

  const toggleSectionExpanded = (sectionId: string) => {
    setExpandedSectionIds((previousIds) => {
      if (previousIds.includes(sectionId)) return previousIds.filter((id) => id !== sectionId);
      return [...previousIds, sectionId];
    });
  };

  return (
    <div className="drawer-body">
      {FILTER_SECTIONS.map((section) => {
        const selectedOptions = selected[section.id] ?? [];
        const isExpanded = expandedSectionIds.includes(section.id);
        const visibleOptions = readVisibleOptions(section, selectedOptions, isExpanded);
        const hiddenCount = section.options.length - visibleOptions.length;
        const canCollapse = section.options.length > LONG_SECTION_PILL_COUNT;

        return (
        <fieldset key={section.id} className="filter-fieldset">
          <legend className="filter-legend">
            <span>{section.label}</span>
            {selectedOptions.length > 0 && (
              <span className="filter-count-badge">
                {selectedOptions.length}
              </span>
            )}
          </legend>
          <div className="filter-pill-wrap">
            {visibleOptions.map((option) => {
              const isSelected = selectedOptions.includes(option);
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isSelected}
                  className={`filter-pill ${isSelected ? "is-active" : ""}`}
                  onClick={() => onToggle(section.id, option)}
                >
                  <span>{option}</span>
                </button>
              );
            })}
            {canCollapse ? (
              <button
                type="button"
                className="filter-more-btn"
                aria-expanded={isExpanded}
                onClick={() => toggleSectionExpanded(section.id)}
              >
                {isExpanded ? "Show less" : `Show all (+${hiddenCount})`}
              </button>
            ) : null}
          </div>
        </fieldset>
        );
      })}

      <style jsx>{`
        .drawer-body {
          flex: 1;
          overflow-y: auto;
          padding: 24px 28px;
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .filter-fieldset {
          border: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .filter-legend {
          font-family: var(--f-mono, monospace);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-muted, #a9a2a7);
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 2px;
        }

        .filter-count-badge {
          display: inline-grid;
          place-items: center;
          min-width: 18px;
          height: 18px;
          padding: 0 5px;
          border-radius: 999px;
          background: var(--grad, linear-gradient(120deg, #ff9a3d 0%, #ff5ca8 52%, #ff2bd6 100%));
          color: #0d0b0e;
          font-size: 11px;
          font-weight: 800;
        }

        .filter-pill-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .filter-pill {
          height: 38px;
          display: inline-flex;
          align-items: center;
          padding: 0 16px;
          border-radius: 9999px;
          background: rgb(255 255 255 / 0.07);
          border: 2px solid rgb(255 255 255 / 0.16);
          color: var(--text, #fbf6f8);
          font-family: var(--f-body, sans-serif);
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .filter-pill:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.5);
          transform: translateY(-1px);
        }

        .filter-pill.is-active {
          background: linear-gradient(135deg, #FF6B9D, #FB923C) !important;
          border-color: #0a0a0a !important;
          color: #0a0a0a !important;
          font-weight: 800;
          box-shadow: 2px 2px 0px #000000;
          transform: translateY(-1px);
        }

        .filter-more-btn {
          height: 38px;
          display: inline-flex;
          align-items: center;
          padding: 0 14px;
          border-radius: 9999px;
          background: transparent;
          border: 2px dashed rgb(255 255 255 / 0.35);
          color: var(--text-muted, #a9a2a7);
          font-family: var(--f-mono, monospace);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .filter-more-btn:hover {
          border-color: #fb923c;
          color: var(--text, #fbf6f8);
        }

        :global(html[data-theme="light"]) .filter-more-btn {
          border-color: #0a0a0a;
          color: #0a0a0a;
        }

        :global(html[data-theme="light"]) .filter-legend {
          color: #0a0a0a;
          font-weight: 800;
        }

        :global(html[data-theme="light"]) .filter-pill {
          background: #f4f4f2;
          border: 2px solid #0a0a0a;
          color: #0a0a0a;
          font-weight: 700;
        }

        :global(html[data-theme="light"]) .filter-pill:hover {
          background: #fee2e2;
          border-color: #0a0a0a;
          color: #0a0a0a;
        }

        :global(html[data-theme="light"]) .filter-pill.is-active {
          background: linear-gradient(120deg, #ff9a3d 0%, #ff5ca8 52%, #ff2bd6 100%) !important;
          border: 2px solid #0a0a0a !important;
          color: #0a0a0a !important;
          box-shadow: 3px 3px 0px #0a0a0a;
        }
      `}</style>
    </div>
  );
}
