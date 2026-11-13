import type { Subject } from '../types';

/**
 * Highest stored curse level across subjects, clamped to [0, 100].
 * Reads the stored curseLevel only; never recomputes it.
 * Returns 0 for an empty list.
 */
export function highestCurse(subjects: readonly Subject[]): number {
  if (subjects.length === 0) return 0;
  const max = Math.max(...subjects.map(s => s.curseLevel));
  // Guard against NaN from malformed stored data
  if (Number.isNaN(max)) return 0;
  return Math.min(100, Math.max(0, max));
}
