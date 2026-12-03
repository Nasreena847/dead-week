import type { Subject } from '../types';
import { witchingHourFor } from '../utils/witchingHour';
import '../styles/heroCard.css';

export interface HeroCardProps {
  subjects: Subject[];
  streak: number;
  cursedSurge: boolean;
  level: number;
  rankTitle: string;
  xpIntoLevel: number;
  xpForLevel: number;
  dailyRiteClaimed: boolean;
  onClaimRite(): void;
  ambientSoundOn: boolean;
  onToggleAmbientSound(): void;
  ghostLightMode: boolean;
  onToggleGhostLightMode(): void;
  /** `label` is the mm:ss countdown text shown while running. */
  pomodoro: { label: string; running: boolean; start(): void; stop(): void };
  /** Injectable clock for tests; defaults to the current time. */
  now?: Date;
}

// Integer percent of the level filled, clamped to 0-100 (guards a zero requirement).
function percentOf(into: number, total: number): number {
  if (!(total > 0)) return 0;
  return Math.min(100, Math.max(0, Math.floor((into / total) * 100)));
}

export function HeroCard({
  subjects,
  streak,
  cursedSurge,
  level,
  rankTitle,
  xpIntoLevel,
  xpForLevel,
  dailyRiteClaimed,
  onClaimRite,
  ambientSoundOn,
  onToggleAmbientSound,
  ghostLightMode,
  onToggleGhostLightMode,
  pomodoro,
  now,
}: HeroCardProps) {
  const doom = witchingHourFor(subjects, now ?? new Date());
  const percent = percentOf(xpIntoLevel, xpForLevel);

  return (
    <section id="grimoire" className="hero-card" aria-labelledby="hero-card-title">
      <div className="hero-card__intro">
        <div className="hero-card__heading">
          <h2 id="hero-card-title" className="hero-card__title">
            Spooky studying, Casper
          </h2>
          <span className="hero-card__rank" title={`Level ${level}`}>
            {rankTitle}
          </span>
        </div>
        <p className="hero-card__subtitle">
          Candle flame unquenched for {streak} nights
          {cursedSurge && (
            <span className="hero-card__surge"> +25% XP Grim Bonus Active</span>
          )}
        </p>
      </div>

      <div className="hero-card__panels">
        <div id="witching" className="hero-card__panel hero-card__witching">
          <span className="hero-card__label">Witching Hour</span>
          {doom ? (
            <>
              <span className="hero-card__big">{doom.days} Days</span>
              <span className="hero-card__sub">{doom.hours} hrs till Doom</span>
            </>
          ) : (
            <span className="hero-card__big hero-card__big--empty">No doom foretold</span>
          )}
        </div>

        <div className="hero-card__panel hero-card__soul">
          <div className="hero-card__soul-head">
            <span className="hero-card__label">Soul Power XP</span>
            <span className="hero-card__soul-rank">{rankTitle}</span>
          </div>
          <span className="hero-card__sub">
            {xpIntoLevel} / {xpForLevel} XP ({percent}%)
          </span>
          <div
            className="hero-card__bar"
            role="progressbar"
            aria-label="Soul Power XP"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div className="hero-card__bar-fill" style={{ width: `${percent}%` }} />
          </div>
          <button
            type="button"
            className="hero-card__btn hero-card__btn--rite"
            onClick={onClaimRite}
            disabled={dailyRiteClaimed}
          >
            Claim Rite (+50 XP)
          </button>
        </div>
      </div>

      <div className="hero-card__actions">
        {pomodoro.running ? (
          <div className="hero-card__pomodoro">
            <span className="hero-card__timer" role="timer" aria-label="Pomodoro time left">
              {pomodoro.label}
            </span>
            <button
              type="button"
              className="hero-card__btn hero-card__btn--stop"
              onClick={pomodoro.stop}
            >
              Stop
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="hero-card__btn hero-card__btn--primary"
            onClick={pomodoro.start}
          >
            Ignite Graveyard Pomodoro (25m)
          </button>
        )}
        <button
          type="button"
          className="hero-card__btn"
          aria-pressed={ambientSoundOn}
          onClick={onToggleAmbientSound}
        >
          Crypt Organ &amp; Chimes
        </button>
        <button
          type="button"
          className="hero-card__btn"
          aria-pressed={ghostLightMode}
          onClick={onToggleGhostLightMode}
        >
          Ghost Light Mode
        </button>
      </div>

      <p className="hero-card__temp">Crypt Temperature: 54F (Optimal for Memory Retention)</p>
    </section>
  );
}
