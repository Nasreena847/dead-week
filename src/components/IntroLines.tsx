import type { CSSProperties, ReactElement } from 'react';
import type { IntroPhase } from '../utils/introTimeline';

interface IntroLinesProps {
  phase: IntroPhase;
  lines: readonly [string, string, string];
  /** When true, lines are shown fully with no reveal animation. */
  reducedMotion?: boolean;
}

/**
 * Three handwritten lines. During 'write' each line is revealed left to right
 * (0.8 s each). Before 'write' they are hidden; after it they stay fully visible.
 * Under prefers-reduced-motion, CSS shows them fully with no reveal.
 */
export function IntroLines({ phase, lines, reducedMotion = false }: IntroLinesProps): ReactElement {
  const state = reducedMotion
    ? 'written'
    : phase === 'rise' || phase === 'open'
      ? 'pending'
      : phase === 'write'
        ? 'writing'
        : 'written';

  return (
    <div className={`intro-lines intro-lines--${state}`} data-phase={phase}>
      {lines.map((text, i) => (
        <p
          key={i}
          className="intro-lines__line"
          // Stagger index drives the reveal delay in CSS
          style={{ '--line-index': i } as CSSProperties}
        >
          <span className="intro-lines__ink">{text}</span>
        </p>
      ))}
    </div>
  );
}
