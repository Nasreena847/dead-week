import type { ReactElement } from 'react';
import type { IntroPhase } from '../utils/introTimeline';
import { WispSprite } from './WispSprite';

interface IntroWispProps {
  phase: IntroPhase;
}

/** Wisp stays hidden until 'wave', then peeks over the book and waves (0.9 s). */
export function IntroWisp({ phase }: IntroWispProps): ReactElement {
  const visible = phase === 'wave' || phase === 'fade' || phase === 'done';

  return (
    <div
      className={`intro-wisp ${visible ? 'intro-wisp--peek' : ''}`}
      data-phase={phase}
      aria-hidden="true"
    >
      <div className="intro-wisp__body">
        <WispSprite mood="happy" />
      </div>
    </div>
  );
}
