import type { Ghost } from '../utils/covenData';

export interface GhostRowProps {
  ghost: Ghost;
  sent: boolean;
  onWhisper(): void;
}

/** One live ghost with a whisper button. */
export function GhostRow({ ghost, sent, onWhisper }: GhostRowProps) {
  return (
    <li className="ghost-row">
      <span className="ghost-row__avatar" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M12 3a7 7 0 0 0-7 7v10l2.5-2 2 2 2.5-2 2.5 2 2-2 2.5 2V10a7 7 0 0 0-7-7z" fill="currentColor" />
          <circle cx="9.5" cy="10" r="1.2" fill="#0f0a1c" />
          <circle cx="14.5" cy="10" r="1.2" fill="#0f0a1c" />
        </svg>
      </span>
      <div className="ghost-row__info">
        <div className="ghost-row__top">
          <span className="ghost-row__name">{ghost.name}</span>
          <span className="ghost-row__badge">{ghost.minutesLeft}m left</span>
        </div>
        <p className="ghost-row__activity">{ghost.activity}</p>
      </div>
      <button
        type="button"
        className={`coven-btn ghost-row__btn ${sent ? 'coven-btn--ghost' : 'coven-btn--primary'}`}
        aria-label={sent ? `Whisper sent to ${ghost.name}` : `Send Ghost Whisper to ${ghost.name} (+5 Karma)`}
        disabled={sent}
        onClick={onWhisper}
      >
        {sent ? 'Whisper sent' : 'Send Ghost Whisper (+5 Karma)'}
      </button>
    </li>
  );
}

export default GhostRow;
