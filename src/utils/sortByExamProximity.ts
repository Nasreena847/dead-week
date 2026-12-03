import type { Subject } from '../types';

const DAY_MS = 86_400_000;

/**
 * Orders subjects by exam proximity without mutating the input:
 *   1. upcoming exams (on/after `now`'s UTC calendar day), soonest first
 *   2. past exams, in their original relative order
 *   3. unparsable dates, in their original relative order
 * Stable: ties keep input order.
 */
export function sortByExamProximity(subjects: readonly Subject[], now: Date): Subject[] {
  // Start of `now`'s UTC calendar day, matching how plain ISO dates parse
  const todayUtc = Math.floor(now.getTime() / DAY_MS) * DAY_MS;

  const rank = (s: Subject): { group: number; time: number } => {
    const time = Date.parse(s.examDate);
    if (Number.isNaN(time)) return { group: 2, time: 0 };
    if (time >= todayUtc) return { group: 0, time };
    return { group: 1, time: 0 }; // past: all tie so input order is kept
  };

  return subjects
    .map((subject, index) => ({ subject, index, ...rank(subject) }))
    .sort((a, b) => a.group - b.group || a.time - b.time || a.index - b.index)
    .map((entry) => entry.subject);
}
