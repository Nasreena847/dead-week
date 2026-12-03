import type { Subject } from '../types';

export type ReadinessTone = 'low' | 'mid' | 'high';

/** Percent of studied topics, rounded, 0..100. Zero when the subject has no topics. */
export function readinessPercent(subject: Subject): number {
  const total = subject.topics.length;
  if (total === 0) return 0;
  const studied = subject.topics.filter((t) => t.studied).length;
  return Math.round((100 * studied) / total);
}

/** low: <40, mid: 40-74, high: >=75. */
export function readinessTone(percent: number): ReadinessTone {
  if (percent < 40) return 'low';
  if (percent < 75) return 'mid';
  return 'high';
}
