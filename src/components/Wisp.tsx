import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import type { Subject } from '../types';
import { useWisp } from '../hooks/useWisp';
import { placeBubble } from '../utils/bubblePlacement';
import type { BubblePlacement } from '../utils/bubblePlacement';
import { SpeechBubble } from './SpeechBubble';
import { WispSprite } from './WispSprite';

interface WispProps {
  /** Read-only. Wisp never changes subjects. */
  subjects: readonly Subject[];
}

const INITIAL_PLACEMENT: BubblePlacement = { left: 0, top: 0, tailX: 16, side: 'above' };

/** Wisp the ghost: layer, dock, wander wrapper, clickable body and speech bubble. */
export function Wisp({ subjects }: WispProps): ReactElement {
  const { mood, docked, bubble, spinId, onWispClick } = useWisp(subjects);
  const layerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLButtonElement>(null);
  const [placement, setPlacement] = useState<BubblePlacement>(INITIAL_PLACEMENT);

  const visible = bubble?.visible ?? false;
  const speaking = visible && !docked;
  const bubbleId = bubble?.id;

  // Place the bubble once per new bubble, from Wisp's measured rect.
  // Wander is paused while speaking, so the measurement stays accurate.
  useLayoutEffect(() => {
    const body = bodyRef.current;
    const bubbleEl = layerRef.current?.querySelector<HTMLElement>('.wisp-bubble');
    if (!body || !bubbleEl) return;
    const wisp = body.getBoundingClientRect();
    const size = bubbleEl.getBoundingClientRect();
    setPlacement(
      placeBubble({
        wisp: { left: wisp.left, top: wisp.top, width: wisp.width, height: wisp.height },
        bubble: { width: size.width, height: size.height },
        viewport: { width: window.innerWidth, height: window.innerHeight },
      }),
    );
  }, [bubbleId, docked]);

  const classes = [
    'wisp-layer',
    docked ? 'wisp-layer--docked' : '',
    speaking ? 'wisp-layer--speaking' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} ref={layerRef}>
      <div className="wisp-dock">
        <div className="wisp-wander">
          <button type="button" className="wisp-body" ref={bodyRef} onClick={onWispClick}>
            {/* Keyed so each spinId change remounts it and replays the spin */}
            <div className={spinId > 0 ? 'wisp-spin is-spinning' : 'wisp-spin'} key={spinId}>
              <WispSprite mood={mood} />
            </div>
          </button>
        </div>
      </div>
      <SpeechBubble
        text={bubble?.text ?? ''}
        visible={visible}
        side={placement.side}
        left={placement.left}
        top={placement.top}
        tailX={placement.tailX}
      />
    </div>
  );
}
