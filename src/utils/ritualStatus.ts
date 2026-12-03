export type RitualStatus = 'Exorcised' | 'Urgent' | 'Pending';

const URGENT_HOURS = 48;

/**
 * Status of a single Topic ritual.
 * Unstudied topics are Urgent when the exam is within 48 hours,
 * including exams already in the past.
 */
export function ritualStatus(
  studied: boolean,
  examDate: string,
  now: Date | number,
): RitualStatus {
  if (studied) return 'Exorcised';
  const nowMs = typeof now === 'number' ? now : now.getTime();
  const hoursLeft = (Date.parse(examDate) - nowMs) / 3_600_000;
  return hoursLeft <= URGENT_HOURS ? 'Urgent' : 'Pending';
}

/** A curse level above 75 is critical. */
export function isCritical(curseLevel: number): boolean {
  return curseLevel > 75;
}
