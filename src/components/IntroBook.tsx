import type { ReactElement } from 'react';
import type { IntroPhase } from '../utils/introTimeline';

interface IntroBookProps {
  phase: IntroPhase;
  reducedMotion: boolean;
}

const PHASE_ORDER: readonly IntroPhase[] = ['rise', 'open', 'write', 'wave', 'fade', 'done'];

/** True once the timeline has reached `from` (or later). */
function reached(phase: IntroPhase, from: IntroPhase): boolean {
  return PHASE_ORDER.indexOf(phase) >= PHASE_ORDER.indexOf(from);
}

/** Embossed skull and crossed-bone sigil, drawn inside the 200x260 cover. */
function SkullSigil(): ReactElement {
  return (
    <g className="intro-svg-emboss" transform="translate(100 120)">
      <circle r="52" fill="none" strokeWidth="2" />
      <path d="M-34 38 L34 -6 M34 38 L-34 -6" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M-22 4 C-22 -26 22 -26 22 4 C22 14 16 18 14 22 V28 H-14 V22 C-16 18 -22 14 -22 4 Z" />
      <ellipse className="intro-svg-socket" cx="-9" cy="2" rx="6" ry="7" />
      <ellipse className="intro-svg-socket" cx="9" cy="2" rx="6" ry="7" />
      <path className="intro-svg-socket" d="M0 10 L-3 17 H3 Z" />
    </g>
  );
}

/** Front of the cover: black leather, stitched border, skull sigil. */
function CoverFace(): ReactElement {
  return (
    <svg viewBox="0 0 200 260" aria-hidden="true" focusable="false">
      <rect className="intro-svg-leather" x="0" y="0" width="200" height="260" rx="6" />
      <rect className="intro-svg-stitch" x="10" y="10" width="180" height="240" rx="3" fill="none" />
      <path className="intro-svg-spine" d="M0 0 H8 V260 H0 Z" />
      <SkullSigil />
      <path className="intro-svg-clasp" d="M188 110 H200 V150 H188 Z" />
    </svg>
  );
}

/** A blank parchment page with faint ruled lines. */
function PageFace({ side }: { side: 'left' | 'right' }): ReactElement {
  return (
    <svg viewBox="0 0 200 260" aria-hidden="true" focusable="false">
      <rect className="intro-svg-page" x="0" y="0" width="200" height="260" rx="3" />
      <path
        className="intro-svg-rule"
        d="M24 70 H176 M24 100 H176 M24 130 H176 M24 160 H176 M24 190 H176"
        strokeWidth="1"
        fill="none"
      />
      <rect
        className="intro-svg-gutter"
        x={side === 'left' ? 188 : 0}
        y="0"
        width="12"
        height="260"
      />
    </svg>
  );
}

/** Small candle with a flickering flame, drawn beside the book. */
function Candle(): ReactElement {
  return (
    <svg className="intro-candle" viewBox="0 0 40 90" aria-hidden="true" focusable="false">
      <rect className="intro-svg-wax" x="12" y="36" width="16" height="50" rx="3" />
      <path className="intro-svg-wick" d="M20 36 V30" strokeWidth="2" fill="none" />
      <path
        className="intro-candle__flame"
        d="M20 8 C28 18 28 28 20 30 C12 28 12 18 20 8 Z"
      />
    </svg>
  );
}

/**
 * Black leather book that rises through fog, then opens with a CSS 3D page flip.
 * Under reduced motion it is drawn already open and nothing animates.
 */
export function IntroBook({ phase, reducedMotion }: IntroBookProps): ReactElement {
  const open = reducedMotion || reached(phase, 'open');
  const className = [
    'intro-book',
    open ? 'intro-book--open' : 'intro-book--closed',
    reducedMotion ? 'intro-book--static' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className} data-phase={phase} aria-hidden="true">
      <div className="intro-book__glow" />
      <div className="intro-book__stage">
        <div className="intro-book__inner">
          {/* Right page stays under the flipping cover */}
          <div className="intro-book__page intro-book__page--right">
            <PageFace side="right" />
          </div>
          {/* Flipper: front is the leather cover, back is the left page */}
          <div className="intro-book__flipper">
            <div className="intro-book__face intro-book__face--front">
              <CoverFace />
            </div>
            <div className="intro-book__face intro-book__face--back">
              <PageFace side="left" />
            </div>
          </div>
        </div>
      </div>
      <Candle />
      <div className="intro-book__fog intro-book__fog--a" />
      <div className="intro-book__fog intro-book__fog--b" />
    </div>
  );
}
