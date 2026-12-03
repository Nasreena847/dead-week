import { useId } from 'react';
import { canBrew } from '../utils/cauldron';
import '../styles/brewActionBar.css';

export interface BrewActionBarProps {
  filledCount: number;
  stability: number;
  onBrew(): void;
  onReturn(): void;
}

/** Bottom action bar: active buff, return button, and the brew button gated by canBrew. */
export function BrewActionBar({ filledCount, stability, onBrew, onReturn }: BrewActionBarProps) {
  const reasonId = useId();
  const outcome = canBrew(filledCount, stability);

  return (
    <section className="brew-bar" aria-label="Brew actions">
      <div className="brew-bar__buff">
        <span className="brew-bar__label">CURRENT ALCHEMICAL ENCHANTMENT</span>
        {/* MOCK demo content: the active buff is not computed from the Game_Store. */}
        <p className="brew-bar__buff-text">Active Buff: +15% XP retention for next 45 min pomodoro</p>
      </div>
      <div className="brew-bar__actions">
        <button type="button" className="brew-bar__ghost" onClick={onReturn}>
          Drink &amp; Return to Crypt
        </button>
        <div className="brew-bar__brew">
          <button
            type="button"
            className="brew-bar__primary"
            disabled={!outcome.ok}
            aria-describedby={outcome.ok ? undefined : reasonId}
            onClick={onBrew}
          >
            Brew Potion (+150 Focus XP)
          </button>
          {!outcome.ok && (
            <p id={reasonId} className="brew-bar__reason">
              {outcome.reason}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default BrewActionBar;
