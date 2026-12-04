import '../styles/covenGhosts.css';

export interface CasperHostCardProps {
  onSummon(): void;
  /** Buddy message; shown visibly here, announced by the page's live region. */
  message?: string;
}

/** Casper coven host quote and the Summon Study Buddy button. */
export function CasperHostCard({ onSummon, message }: CasperHostCardProps) {
  return (
    <div className="casper-host">
      <div className="casper-host__head">
        <span className="casper-host__avatar" aria-hidden="true">
          ✨
        </span>
        <span className="casper-host__label">CASPER • COVEN HOST</span>
      </div>
      <p className="casper-host__quote">
        Your focus aura is glowing! Pair up with a fellow apparition to banish procrastination before midnight.
      </p>
      <button type="button" className="coven-btn coven-btn--primary" onClick={onSummon}>
        Summon Study Buddy
      </button>
      {message ? <p className="casper-host__message">{message}</p> : null}
    </div>
  );
}

export default CasperHostCard;
