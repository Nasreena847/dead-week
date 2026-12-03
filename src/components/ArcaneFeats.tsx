import { FEAT_DEFINITIONS, type Feat } from '../utils/feats';
import '../styles/feats.css';

export interface ArcaneFeatsProps {
  feats: Feat[];
}

// Description lookup by feat id (Feat itself carries no description).
const DESCRIPTIONS = new Map(FEAT_DEFINITIONS.map((d) => [d.id, d.description]));

// Simple glyph per feat; decorative only.
const ICONS: Record<string, string> = {
  'midnight-necromance': '☾',
  'curse-cleanser': '✦',
  'caffeine-lich': '☕',
  'immortal-gpa': '♾',
  'first-rites': '✎',
  'tomb-raiser': '⚰',
  'grave-collector': '☗',
  'streak-wraith': '♨',
  'century-soul': '✧',
  'surge-sorcerer': '⚡',
  'cauldron-adept': '⚗',
  'doomsday-survivor': '☠',
};

export function ArcaneFeats({ feats }: ArcaneFeatsProps) {
  const unlocked = feats.filter((f) => f.unlocked).length;
  return (
    <section id="feats" className="feats" aria-labelledby="feats-title">
      <header className="feats__header">
        <h2 id="feats-title" className="feats__title">Arcane Feats</h2>
        <p className="feats__summary">{unlocked} / 12 Unlocked</p>
      </header>
      {/* Focusable so keyboard users can scroll the list when it overflows */}
      <div className="feats__scroll" tabIndex={0} role="region" aria-label="Arcane feats list">
        <ul className="feats__list">
          {feats.map((feat) => {
            const locked = feat.progress === 0;
            const state = feat.unlocked ? 'unlocked' : locked ? 'locked' : 'progress';
            return (
              <li key={feat.id} className={`feat feat--${state}`} data-testid={`feat-${feat.id}`}>
                <span className="feat__icon" aria-hidden="true">{ICONS[feat.id] ?? '✦'}</span>
                <div className="feat__body">
                  <div className="feat__row">
                    <span className="feat__name">{feat.name}</span>
                    {locked && <span className="feat__tag">Locked</span>}
                    <span className="feat__value">{feat.label ?? `${feat.progress}%`}</span>
                  </div>
                  <p className="feat__desc">{DESCRIPTIONS.get(feat.id) ?? ''}</p>
                  <div
                    className="feat__bar"
                    role="progressbar"
                    aria-label={`${feat.name} progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={feat.progress}
                  >
                    <div className="feat__fill" style={{ width: `${feat.progress}%` }} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
