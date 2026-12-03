const URGENT_WINDOW_MS = 48 * 3_600_000;

/** True iff the exam is 0 <= msUntil < 48 hours away. */
export function isUrgent(msUntil: number): boolean {
  return msUntil >= 0 && msUntil < URGENT_WINDOW_MS;
}
