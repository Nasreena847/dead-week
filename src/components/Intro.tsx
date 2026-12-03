import { useEffect, type ReactElement } from 'react';
import { useIntroPhase } from '../hooks/useIntroPhase';
import { IntroBook } from './IntroBook';
import { IntroLines } from './IntroLines';
import { IntroWisp } from './IntroWisp';
import '../styles/intro.css';

interface IntroProps {
  onFinish: () => void;
  reducedMotion: boolean;
}

/** Exactly three original lines written on the page. */
const INTRO_LINES = [
  'Every soul has a deadline.',
  'Every deadline has a curse.',
  'Let us see which one wakes first.',
] as const;

/**
 * Full-screen Grave Ledger intro. Never touches storage.
 * Motion: Skip button, click anywhere, Enter or Space end it early.
 * Reduced motion: static open book, no timers; only the "Enter" button ends it.
 */
export function Intro({ onFinish, reducedMotion }: IntroProps): ReactElement {
  // finish() is guarded inside the hook, so onFinish runs once.
  const { phase, finish } = useIntroPhase({ reducedMotion, onFinish });

  useEffect(() => {
    if (reducedMotion) return;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        finish();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [reducedMotion, finish]);

  return (
    <div
      className={`intro-overlay ${reducedMotion ? 'intro-overlay--static' : ''}`}
      data-phase={phase}
      onClick={reducedMotion ? undefined : finish}
    >
      <IntroBook phase={phase} reducedMotion={reducedMotion} />
      <IntroLines phase={phase} lines={INTRO_LINES} reducedMotion={reducedMotion} />
      <IntroWisp phase={phase} />
      <button
        type="button"
        className="intro-overlay__button"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
      >
        {reducedMotion ? 'Enter' : 'Skip'}
      </button>
    </div>
  );
}

export default Intro;
