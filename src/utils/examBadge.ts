/** Mock content: the fixed set of Exam_Card badge labels. */
export const EXAM_BADGES = ['FINAL TOLL', 'HEAVY LABOR', 'ORAL DEFENSE', 'GRAND FINAL'] as const;

export type ExamBadge = (typeof EXAM_BADGES)[number];

/**
 * Mock content: 32-bit FNV-1a hash (same approach as demoProfile.ts).
 * Deterministic, no Math.random or Date. Math.imul keeps the multiply in 32 bits; >>> 0 makes it unsigned.
 */
function hash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mock content: picks one of four badges as a deterministic function of the Subject name. */
export function examBadge(name: string): ExamBadge {
  return EXAM_BADGES[hash(`badge:${name}`) % EXAM_BADGES.length];
}
