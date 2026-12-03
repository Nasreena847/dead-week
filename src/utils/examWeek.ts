import type { Subject } from '../types';
import { nearestExamSubject } from './witchingHour';

const MS_PER_DAY = 86_400_000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Seven consecutive UTC calendar days (as UTC-midnight Dates, ascending),
 * starting on the Nearest_Exam's day, or on `now`'s UTC day when there is none.
 * Unparsable examDates are ignored by nearestExamSubject.
 */
export function examWeek(subjects: readonly Subject[], now: Date): Date[] {
  const nearest = nearestExamSubject(subjects, now);
  const anchor = nearest ? Date.parse(nearest.examDate) : now.getTime();
  const startDay = Math.floor(anchor / MS_PER_DAY) * MS_PER_DAY;
  return Array.from({ length: 7 }, (_, i) => new Date(startDay + i * MS_PER_DAY));
}

/** "Dec 13–19", or "Dec 28–Jan 3" when the week crosses a month boundary. */
export function examWeekRangeLabel(week: readonly Date[]): string {
  if (week.length === 0) return '';
  const first = week[0];
  const last = week[week.length - 1];
  const firstLabel = `${MONTHS[first.getUTCMonth()]} ${first.getUTCDate()}`;
  if (first.getUTCMonth() === last.getUTCMonth()) {
    return `${firstLabel}–${last.getUTCDate()}`;
  }
  return `${firstLabel}–${MONTHS[last.getUTCMonth()]} ${last.getUTCDate()}`;
}
