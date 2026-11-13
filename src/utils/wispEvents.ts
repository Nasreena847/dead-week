import type { Subject } from '../types';
import { getTombstoneState } from './getTombstoneState';
import { highestCurse } from './highestCurse';

export type WispMood = 'calm' | 'neutral' | 'worried' | 'happy';

export type WispEvent =
  | { type: 'fullyStudied' }
  | { type: 'worried' }
  | { type: 'checked' };

/** Base mood from the highest curse level, reusing the tombstone thresholds. */
export function moodFor(highest: number): Exclude<WispMood, 'happy'> {
  const state = getTombstoneState(highest);
  if (state === 'calm') return 'calm';
  if (state === 'haunted') return 'worried';
  return 'neutral';
}

const isFullyStudied = (s: Subject): boolean =>
  s.topics.length > 0 && s.topics.every(t => t.studied);

/**
 * Compares two snapshots and returns the most important Wisp event, or null.
 * Priority: fullyStudied > worried > checked.
 * Subjects are matched by id; subjects present in only one snapshot are ignored.
 * Inputs are never mutated.
 */
export function detectWispEvent(
  prev: readonly Subject[],
  next: readonly Subject[],
): WispEvent | null {
  const prevById = new Map(prev.map(s => [s.id, s] as const));
  const shared: Array<[Subject, Subject]> = [];
  for (const n of next) {
    const p = prevById.get(n.id);
    if (p) shared.push([p, n]);
  }

  // 1. A subject became fully studied
  if (shared.some(([p, n]) => isFullyStudied(n) && !isFullyStudied(p))) {
    return { type: 'fullyStudied' };
  }

  // 2. Highest curse crossed above the worried threshold (compared on shared subjects)
  const prevHigh = highestCurse(shared.map(([p]) => p));
  const nextHigh = highestCurse(shared.map(([, n]) => n));
  if (moodFor(prevHigh) !== 'worried' && moodFor(nextHigh) === 'worried') {
    return { type: 'worried' };
  }

  // 3. A topic went from unstudied to studied
  const checked = shared.some(([p, n]) => {
    const wasStudied = new Map(p.topics.map(t => [t.id, t.studied] as const));
    return n.topics.some(t => t.studied && wasStudied.get(t.id) === false);
  });
  return checked ? { type: 'checked' } : null;
}
