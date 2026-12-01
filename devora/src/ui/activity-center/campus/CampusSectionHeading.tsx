// Heading for one section of the Campus tab (Key dates, Services & hours, Buildings):
// a mono eyebrow with a brand dot, like the tab header's, then the section's h3.
// The h3 carries the id that its <section aria-labelledby> points at.

// ===== TYPES =====

type CampusSectionHeadingProps = {
  // Matches the section's aria-labelledby
  headingId: string;
  // Short mono line above the heading, e.g. "19 buildings"
  eyebrow: string;
  title: string;
};

// ===== MAIN COMPONENT =====

/**
 * Eyebrow + h3 for a Campus tab section.
 * @param props.headingId - id for the h3 (the section's aria-labelledby)
 * @param props.eyebrow - Mono status line above the heading
 * @param props.title - Section heading text
 * @returns The heading block
 */
export default function CampusSectionHeading({ headingId, eyebrow, title }: CampusSectionHeadingProps) {
  return (
    <div className="mb-5">
      <p className="flex items-center gap-2 mb-1.5 font-nb-mono text-[11px] font-bold tracking-[0.18em] uppercase text-nb-muted">
        <span
          aria-hidden="true"
          className="w-2.5 h-2.5 rounded-full border-2 border-nb-ink bg-nb-brand flex-shrink-0"
        />
        <span>{eyebrow}</span>
      </p>
      <h3 id={headingId} className="m-0 text-xl font-bold text-nb-ink">
        {title}
      </h3>
    </div>
  );
}
