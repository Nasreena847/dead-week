import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';

interface XpPopupProps {
  amount: number;
  /** Called once the popup has finished (after XP_POPUP_MS). */
  onDone?: () => void;
}

/** Popup lifetime in ms. Matches the wisp-xp-float animation length in wisp.css. */
export const XP_POPUP_MS = 1500;

/**
 * Floating "+N XP" text. CSS moves and fades it; under reduced motion it stays still.
 * It unmounts itself after XP_POPUP_MS either way, so it always disappears.
 */
export function XpPopup({ amount, onDone }: XpPopupProps): ReactElement | null {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setGone(true);
      onDone?.();
    }, XP_POPUP_MS);
    return () => window.clearTimeout(id);
  }, [onDone]);

  if (gone) return null;
  return (
    <span className="wisp-xp" aria-hidden="true">
      +{amount} XP
    </span>
  );
}
