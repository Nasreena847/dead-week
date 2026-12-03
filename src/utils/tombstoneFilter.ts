import type { Subject } from '../types';
import { doomPercent } from './doomState';

export type FilterId = 'all' | 'imminent' | 'cursed' | 'exorcised';

/** Classify a subject into exactly one non-'all' bucket by its doom percent. */
function bucketOf(subject: Subject): Exclude<FilterId, 'all'> {
  const pct = doomPercent(subject.curseLevel);
  if (pct >= 80) return 'imminent';
  if (pct >= 1) return 'cursed';
  return 'exorcised';
}

/** Count subjects per filter tab. 'all' is the total. */
export function filterCounts(subjects: readonly Subject[]): Record<FilterId, number> {
  const counts: Record<FilterId, number> = {
    all: subjects.length,
    imminent: 0,
    cursed: 0,
    exorcised: 0,
  };
  for (const s of subjects) counts[bucketOf(s)] += 1;
  return counts;
}

/** Return subjects matching the filter, preserving order. Never mutates the input. */
export function filterSubjects(subjects: readonly Subject[], filter: FilterId): Subject[] {
  if (filter === 'all') return [...subjects];
  return subjects.filter(s => bucketOf(s) === filter);
}
