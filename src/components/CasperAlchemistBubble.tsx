// Casper the Alchemist's speech bubble for the Cauldron page header row.
// Requirements: 6.1-6.4
import type { ReactElement } from 'react';
import { WispSprite } from './WispSprite';
import '../styles/casperAlchemist.css';

export const TOSS_MESSAGE = 'Toss 3 cursed reagents into the pot before the brew boils over!';
export const BREW_PROMPT_MESSAGE = 'The brew is ready. Hit the Brew Potion button!';

export interface CasperAlchemistBubbleProps {
  filledCount: number; // 0-3
}

export function CasperAlchemistBubble({ filledCount }: CasperAlchemistBubbleProps): ReactElement {
  const message = filledCount < 3 ? TOSS_MESSAGE : BREW_PROMPT_MESSAGE;
  return (
    <div className="casper-alchemist">
      <div className="casper-alchemist__sprite">
        <WispSprite mood={filledCount < 3 ? 'calm' : 'happy'} />
      </div>
      <p className="casper-alchemist__bubble" role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
