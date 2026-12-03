import type { Subject } from '../types';
import { doomPercent } from './doomState';
import { nearestExamSubject } from './witchingHour';

const MS_PER_HOUR = 3_600_000;

/** Rounded mean of each subject's clamped doom percent; 0 when there are no subjects. */
export function aggregateDoom(subjects: readonly Subject[]): number {
  if (subjects.length === 0) return 0;
  const total = subjects.reduce((sum, s) => sum + doomPercent(s.curseLevel), 0);
  return Math.round(total / subjects.length);
}

/** Survival odds are the complement of aggregate doom. */
export function survivalOdds(aggregate: number): number {
  return 100 - aggregate;
}

/** Count of topics not yet studied, across all subjects. */
export function unfinishedRiteCount(subjects: readonly Subject[]): number {
  return subjects.reduce((sum, s) => sum + s.topics.filter((t) => !t.studied).length, 0);
}

/**
 * Whole hours until the nearest future exam, or null if none.
 * Uses the same day convention as witchingHourFor (exam today is upcoming; clamped at 0).
 */
export function firstRipHours(subjects: readonly Subject[], now: Date): number | null {
  const subject = nearestExamSubject(subjects, now);
  if (!subject) return null;
  return Math.max(0, Math.floor((Date.parse(subject.examDate) - now.getTime()) / MS_PER_HOUR));
}
