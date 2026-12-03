const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;
const DEMISE_THRESHOLD_HOURS = 72;

/**
 * Countdown chip text for a Tombstone card.
 *
 * Same UTC convention as witchingHourFor: a "YYYY-MM-DD" examDate is UTC
 * midnight at the start of that day, and "today" is now's UTC calendar day.
 * An exam dated today is still upcoming (hours clamp to 0 once midnight passed).
 * Past or unparsable dates read "Already Entombed".
 */
export function countdownLabel(examDate: string, now: Date): string {
  const examTime = Date.parse(examDate);
  const todayUtc = Math.floor(now.getTime() / MS_PER_DAY) * MS_PER_DAY;
  if (isNaN(examTime) || examTime < todayUtc) return 'Already Entombed';

  const totalHours = Math.max(0, Math.floor((examTime - now.getTime()) / MS_PER_HOUR));
  if (totalHours < DEMISE_THRESHOLD_HOURS) return `Demise in ${totalHours} Hours`;
  return `Death Knell in ${Math.floor(totalHours / 24)} Days`;
}
