/**
 * Seconds shown on a room tag. Counts down from `start`; after 00:00 it wraps to cycle - 1.
 * Result is always a whole number in [0, cycle - 1].
 */
export function tagSeconds(start: number, elapsed: number, cycle: number): number {
  const c = Math.max(1, Math.floor(cycle));
  const diff = Math.floor(start) - Math.max(0, Math.floor(elapsed));
  return ((diff % c) + c) % c;
}

/** Elapsed fraction of a countdown, clamped to [0, 1]. */
export function ringFraction(secondsLeft: number, total: number): number {
  if (!(total > 0)) return 0;
  const f = (total - secondsLeft) / total;
  return Math.min(1, Math.max(0, Number.isFinite(f) ? f : 0));
}

/** Group trance bonus: base XP plus 20%, rounded (25 -> 30). */
export function focusXp(base: number): number {
  return Math.round(base * 1.2);
}
