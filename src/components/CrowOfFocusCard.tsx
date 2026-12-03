import '../styles/crowCard.css';

export interface CrowOfFocusCardProps {
  onDemoAction(message: string): void;
}

/** Inline crow silhouette; decorative, so hidden from assistive tech. */
function CrowIcon() {
  return (
    <svg
      className="crow-card__icon"
      viewBox="0 0 24 24"
      width="28"
      height="28"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M21 5.5c-1 .2-1.800.7-2.400 1.400C17.300 5.600 15.500 5 13.700 5 9.900 5 7 7.900 7 11.600c0 .4 0 .8.100 1.100L2 17.500l4.600-.9c.9 1.500 2.500 2.400 4.400 2.400V22h1.800v-3.200c2.400-.5 4.200-2.200 4.900-4.600.3-1 .4-2 .3-3L21 9.600l-1.400-.4 1.400-1.500V5.500Zm-5.300 3.800a.9.9 0 1 1 0 1.800.9.9 0 0 1 0-1.800Z" />
    </svg>
  );
}

/** Static demo card; the icon button only announces that the feature is a demo. */
export function CrowOfFocusCard({ onDemoAction }: CrowOfFocusCardProps) {
  return (
    <section className="crow-card" aria-labelledby="crow-card-title">
      <div className="crow-card__body">
        <h2 id="crow-card-title" className="crow-card__title">
          Crow of Focus
        </h2>
        <p className="crow-card__aura">+15% Focus Aura Active</p>
      </div>
      <button
        type="button"
        className="crow-card__button"
        aria-label="Summon the Crow of Focus"
        onClick={() => onDemoAction('Crow of Focus is a demo feature')}
      >
        <CrowIcon />
      </button>
    </section>
  );
}
