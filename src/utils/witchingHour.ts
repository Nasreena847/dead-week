import type { Subject } from '../types';

const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

/**
 * Day convention (matches formatDaysLeft): a "YYYY-MM-DD" examDate means
 * UTC midnight at the START of that day, and "today" is the UTC calendar
 * day of `now`. An exam dated today is therefore still upcoming, and its
 * countdown is clamped to 0 days 0 hours once that midnight has passed.
 * Unparsable dates are skipped.
 */
function examTime(subject: Subject): number {
  return Date.parse(subject.examDate);
}

/** Earliest exam on or after now's UTC calendar day; ties keep the first listed. */
export function nearestExamSubject(subjects: readonly Subject[], now: Date): Subject | null {
  const todayUtc = Math.floor(now.getTime() / MS_PER_DAY) * MS_PER_DAY;
  let best: Subject | null = null;
  let bestTime = Infinity;
  for (const s of subjects) {
    const t = examTime(s);
    if (isNaN(t) || t < todayUtc) continue;
    if (t < bestTime) {
      best = s;
      bestTime = t;
    }
  }
  return best;
}

/** Whole days and remaining whole hours until the nearest exam, or null if none. */
export function witchingHourFor(
  subjects: readonly Subject[],
  now: Date,
): { days: number; hours: number } | null {
  const subject = nearestExamSubject(subjects, now);
  if (!subject) return null;
  const totalHours = Math.max(0, Math.floor((examTime(subject) - now.getTime()) / MS_PER_HOUR));
  return { days: Math.floor(totalHours / 24), hours: totalHours % 24 };
}
