import type { CSSProperties } from 'react';

export type BubbleSide = 'above' | 'below';

interface SpeechBubbleProps {
  text: string;
  visible: boolean;
  side: BubbleSide;
  /** Viewport x of the bubble's left edge, in px. */
  left: number;
  /** Viewport y of the bubble's top edge, in px. */
  top: number;
  /** Tail x position relative to the bubble's left edge, in px. */
  tailX: number;
}

// Text #1a0d2e on background #f1e9ff (contrast well above 4.5:1). Colors are set in wisp.css.
// The live region stays mounted even when hidden so screen readers announce text changes.
export function SpeechBubble({ text, visible, side, left, top, tailX }: SpeechBubbleProps) {
  const style = {
    left,
    top,
    '--tail-x': `${tailX}px`,
  } as CSSProperties;

  return (
    <div
      className="wisp-bubble"
      data-visible={visible}
      data-side={side}
      style={style}
    >
      <div className="wisp-bubble__text" role="status" aria-live="polite">
        {text}
      </div>
    </div>
  );
}
