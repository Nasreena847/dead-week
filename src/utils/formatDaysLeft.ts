/**
 * Returns a human-readable days-left string.
 * Days are calculated as whole calendar days (not partial).
 * Past exams → "Exam passed". Today's exam → "0 days left".
 *
 * Both sides are compared at UTC midnight so the result is
 * timezone-independent: a date of "2025-10-31" always means
 * Oct 31 regardless of the user's local offset.
 */
export function formatDaysLeft(examDate: string): string {
  // Today at UTC midnight — derive from current UTC date components
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  // Exam date parses as UTC midnight for plain "YYYY-MM-DD" strings
  const examUtc = Date.parse(examDate);

  if (isNaN(examUtc)) return 'Exam passed';

  const days = Math.floor((examUtc - todayUtc) / 86_400_000);

  if (days < 0) return 'Exam passed';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}

/**
 * Returns the exam date formatted as a human-readable string,
 * e.g. "Oct 31, 2025" — never the raw ISO format.
 * Falls back to the raw string if Date.parse fails.
 */
export function formatExamDate(examDate: string): string {
  // Guard against malformed stored data
  if (!examDate || isNaN(Date.parse(examDate))) return examDate;

  const date = new Date(examDate);

  // Use UTC to avoid timezone-shift changing the displayed calendar day.
  // A plain "YYYY-MM-DD" string parses as midnight UTC, so reading in UTC
  // keeps the displayed date consistent for all users regardless of offset.
  const formatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return formatter.format(date);
}
