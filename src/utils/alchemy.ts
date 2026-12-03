export type SanityThreshold = 'STABLE SANCTUARY' | 'FRAYING MIND' | 'BREAKDOWN IMMINENT';

/** Hours of sleep below this count as a deficit. */
const SLEEP_TARGET = 8;

/** Sleep deficit in hours (never negative). */
function sleepDeficit(sleepHours: number): number {
  return Math.max(0, SLEEP_TARGET - sleepHours);
}

/**
 * Black Pumpkin Brew draughts needed (mock formula). Integer >= 0.
 * Non-increasing in sleepHours: the deficit term only grows as sleep shrinks,
 * and Math.round preserves monotonicity.
 */
export function draughtsFor(studyHours: number, sleepHours: number): number {
  const raw = Math.max(0, studyHours) / 3 + sleepDeficit(sleepHours) * 1.5;
  return Math.max(0, Math.round(raw));
}

/** Sanity badge from a combined strain score (mock thresholds). */
export function sanityFor(studyHours: number, sleepHours: number): SanityThreshold {
  const strain = Math.max(0, studyHours) * 0.6 + sleepDeficit(sleepHours) * 1.2;
  if (strain < 4) return 'STABLE SANCTUARY';
  if (strain < 8) return 'FRAYING MIND';
  return 'BREAKDOWN IMMINENT';
}
