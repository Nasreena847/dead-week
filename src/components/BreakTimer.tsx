import '../styles/breakTimer.css';

export interface BreakTimerProps {
  /** Formatted "MM:SS" text. */
  label: string;
  running: boolean;
  onToggle(): void;
  onReset(): void;
}

/** Header-row break timer: MM:SS readout with play/pause and reset controls. */
export function BreakTimer({ label, running, onToggle, onReset }: BreakTimerProps) {
  return (
    <div className="break-timer">
      <div className="break-timer__text">
        <span className="break-timer__label">BREAK TIMER</span>
        <span className="break-timer__time">{label}</span>
      </div>
      <button
        type="button"
        className="break-timer__btn break-timer__btn--toggle"
        aria-label={running ? 'Pause break timer' : 'Start break timer'}
        onClick={onToggle}
      >
        <span aria-hidden="true">{running ? '❚❚' : '▶'}</span>
      </button>
      <button
        type="button"
        className="break-timer__btn"
        aria-label="Reset break timer"
        onClick={onReset}
      >
        <span aria-hidden="true">↺</span>
      </button>
    </div>
  );
}
