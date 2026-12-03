import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { WispSprite } from './WispSprite';
import '../styles/wispCard.css';

export const WISP_TIPS: readonly string[] = [
  'Study in short bursts and rest between them.',
  'Start with the subject that frightens you most.',
  'Explain a topic aloud as if teaching a ghost.',
  'Sleep is part of studying. Memories settle overnight.',
  'Test yourself instead of rereading your notes.',
  'Silence your phone before you open the grimoire.',
  'Split a big topic into small rituals you can finish.',
  'Drink some water. Even spirits need to stay fresh.',
  'Review yesterday’s notes before starting something new.',
];

export const TIP_ROTATION_MS = 20_000;

/** Next tip index, wrapping back to the first tip after the last. */
export function nextTipIndex(current: number, length: number): number {
  return (current + 1) % length;
}

export function WispCard(): ReactElement {
  const [index, setIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  // Rotate tips on a fixed interval; cleared on unmount.
  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => nextTipIndex(i, WISP_TIPS.length));
    }, TIP_ROTATION_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="wisp-card" aria-labelledby="wisp-card-title">
      <div className="wisp-card__sprite">
        <WispSprite mood="calm" />
      </div>
      <div className="wisp-card__body">
        <h2 id="wisp-card-title" className="wisp-card__title">Casper Whispers</h2>
        {/* key remounts the tip so the fade-in replays; skipped under reduced motion */}
        <p
          key={index}
          className={reducedMotion ? 'wisp-card__tip' : 'wisp-card__tip wisp-card__tip--fade'}
          aria-live="polite"
        >
          {`“${WISP_TIPS[index]}”`}
        </p>
      </div>
    </section>
  );
}
