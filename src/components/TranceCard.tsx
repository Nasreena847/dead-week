export interface TranceCardProps {
  /** Joined room title, or "Midnight Trance Coven". */
  roomTitle: string;
  /** Time label such as "25:00". */
  label: string;
  /** Elapsed fraction, 0 to 1. */
  fraction: number;
  ghosts: number;
  joined: boolean;
  onToggle(): void;
}

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Group seance Pomodoro card with an SVG progress ring. */
export function TranceCard({ roomTitle, label, fraction, ghosts, joined, onToggle }: TranceCardProps) {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(fraction) ? fraction : 0));
  // The ring fills as time elapses: the dash grows from 0 to the full circumference.
  const dash = CIRCUMFERENCE * clamped;
  return (
    <div className="trance-card">
      <h2 className="trance-card__eyebrow">GROUP SÉANCE POMODORO</h2>
      <div className="trance-card__ring">
        <svg viewBox="0 0 120 120" className="trance-card__svg" aria-hidden="true" focusable="false">
          <circle className="trance-card__track" cx="60" cy="60" r={RADIUS} />
          <circle
            className="trance-card__progress"
            cx="60"
            cy="60"
            r={RADIUS}
            strokeDasharray={`${dash} ${CIRCUMFERENCE}`}
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="trance-card__center">
          <span className="trance-card__time">{label}</span>
          <span className="trance-card__focus">FOCUS</span>
        </div>
      </div>
      <p className="trance-card__room">{roomTitle}</p>
      <p className="trance-card__ghosts">{ghosts} ghosts currently locked in</p>
      <button type="button" className="coven-btn coven-btn--primary" onClick={onToggle}>
        {joined ? 'Leave Trance' : 'Join Trance (+20% Coven XP)'}
      </button>
    </div>
  );
}

export default TranceCard;
