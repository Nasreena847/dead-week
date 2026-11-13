/** Title fade-in duration; cards start rising after it finishes. */
export const INTRO_TITLE_MS = 800;
/** Duration of a single card's rise animation. */
export const INTRO_CARD_MS = 500;
/** Stagger between consecutive cards. */
export const INTRO_STEP_MS = 150;

/** Highest index that still adds delay, so any list size finishes in 3 seconds. */
const MAX_STAGGER_INDEX = 9;

/** Delay in ms before the card at `index` starts its rise animation. */
export function introDelayMs(index: number): number {
  return INTRO_TITLE_MS + Math.min(index, MAX_STAGGER_INDEX) * INTRO_STEP_MS;
}
