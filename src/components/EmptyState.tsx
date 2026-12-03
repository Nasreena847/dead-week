import '../styles/subjectgrid.css';

interface EmptyStateProps {
  onNewSubject(): void;
}

// Shown when there are no subjects: a lone tombstone illustration and a CTA
export function EmptyState({ onNewSubject }: EmptyStateProps) {
  return (
    <section className="empty-state" aria-labelledby="empty-state-title">
      <svg
        className="empty-state__art"
        viewBox="0 0 120 120"
        width="120"
        height="120"
        aria-hidden="true"
        focusable="false"
      >
        {/* Ground */}
        <ellipse cx="60" cy="108" rx="48" ry="7" fill="var(--color-surface)" />
        {/* Arched tombstone */}
        <path
          d="M34 108V48C34 28 46 16 60 16s26 12 26 32v60z"
          fill="var(--color-surface-raised)"
          stroke="var(--color-border)"
          strokeWidth="2"
        />
        {/* Cross carved into the stone */}
        <path
          d="M60 34v32M50 44h20"
          stroke="var(--color-text-muted)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Grass tufts */}
        <path
          d="M28 108l3-10 3 10M88 108l3-8 3 8"
          stroke="var(--color-primary)"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <h2 id="empty-state-title" className="empty-state__title">
        The graveyard is empty... for now
      </h2>
      <button type="button" className="btn btn-primary empty-state__cta" onClick={onNewSubject}>
        + New Subject
      </button>
    </section>
  );
}
