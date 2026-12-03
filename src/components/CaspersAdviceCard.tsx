import { useState } from 'react';
import type { ReactElement } from 'react';
import type { Subject } from '../types';
import { doomPercent } from '../utils/doomState';
import { WispSprite } from './WispSprite';
import '../styles/casperCard.css';

export interface CaspersAdviceCardProps {
  subjects: Subject[];
}

/** Advice templates; {name} is replaced with the highest-doom subject's name. */
export const ADVICE_TEMPLATES: readonly string[] = [
  'The doom around {name} grows heavy. Face it first, while your mind is fresh.',
  'Whisper a single topic of {name} aloud tonight. Small rites weaken big curses.',
  'Even the dead rest between rituals. Take a short pause, then return to {name}.',
  'Do not flee from {name}. Test yourself on it before the midnight bells toll.',
];

export const INVITATION_ADVICE =
  'The graveyard is empty. Carve your first tombstone and I will guide you through the dark.';

/** Subject with the highest clamped doom percent (first one wins ties), or null. */
function highestDoomSubject(subjects: readonly Subject[]): Subject | null {
  let best: Subject | null = null;
  for (const s of subjects) {
    if (best === null || doomPercent(s.curseLevel) > doomPercent(best.curseLevel)) best = s;
  }
  return best;
}

export function CaspersAdviceCard({ subjects }: CaspersAdviceCardProps): ReactElement {
  const [index, setIndex] = useState(0);
  const target = highestDoomSubject(subjects);
  const advice = target
    ? ADVICE_TEMPLATES[index % ADVICE_TEMPLATES.length].replace('{name}', target.name)
    : INVITATION_ADVICE;

  return (
    <section className="casper-card" aria-labelledby="casper-card-title">
      <div className="casper-card__sprite">
        <WispSprite mood="calm" />
      </div>
      <div className="casper-card__body">
        <div className="casper-card__head">
          <h2 id="casper-card-title" className="casper-card__title">Casper the Finals Ghost</h2>
          <span className="casper-card__tag">Spiritual Guide</span>
        </div>
        <p className="casper-card__advice" aria-live="polite">{`“${advice}”`}</p>
        <button
          type="button"
          className="casper-card__button"
          onClick={() => setIndex((i) => (i + 1) % ADVICE_TEMPLATES.length)}
        >
          Consult Casper
        </button>
      </div>
    </section>
  );
}
