const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

/** "EXAM I", "EXAM II", ... in order, one per exam day (ascending date order). */
export function examOrdinalLabels(count: number): string[] {
  const n = Math.max(0, Math.floor(count));
  return Array.from({ length: n }, (_, i) => `EXAM ${ROMAN[i] ?? String(i + 1)}`);
}

/**
 * Index (within the ascending exam-day list) of the "FINAL EXEC" day:
 * the last exam day, only when there are at least two. Otherwise -1.
 */
export function finalExecIndex(count: number): number {
  const n = Math.floor(count);
  return n >= 2 ? n - 1 : -1;
}
