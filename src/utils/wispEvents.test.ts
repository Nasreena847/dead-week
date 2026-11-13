import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import type { Subject, Topic } from '../types';
import { moodFor, detectWispEvent } from './wispEvents';

// Reusable arbitraries for the wispEvents property tests (later tasks append to this file).
export const topicArb: fc.Arbitrary<Topic> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 20 }),
  studied: fc.boolean(),
});

export const subjectArb: fc.Arbitrary<Subject> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 20 }),
  examDate: fc
    .date({ min: new Date('2025-01-01'), max: new Date('2030-12-31'), noInvalidDate: true })
    .map(d => d.toISOString().slice(0, 10)),
  topics: fc.array(topicArb, { maxLength: 6 }),
  curseLevel: fc.integer({ min: 0, max: 100 }),
});

describe('wispEvents', () => {
  // Feature: wisp-mascot-polish, Property 2: Mood follows the curse thresholds
  // **Validates: Requirements 4.1, 4.2**
  it('Property 2: Mood follows the curse thresholds', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), level => {
        const expected = level <= 25 ? 'calm' : level > 75 ? 'worried' : 'neutral';
        expect(moodFor(level)).toBe(expected);
      }),
      { numRuns: 100 },
    );
  });

  // Feature: wisp-mascot-polish, Property 4: No change means no event
  // **Validates: Requirements 4.3, 4.4, 4.5**
  it('Property 4: No change means no event', () => {
    fc.assert(
      fc.property(fc.array(subjectArb, { maxLength: 6 }), list => {
        expect(detectWispEvent(list, list)).toBeNull();
      }),
      { numRuns: 100 },
    );
  });
});

// Recursively freezes a value so any mutation attempt throws in strict mode.
function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value as object).forEach(deepFreeze);
  }
  return value;
}

// Subjects with unique ids and unique topic ids (detectWispEvent matches by id).
const uniqueSubjectsArb: fc.Arbitrary<Subject[]> = fc
  .uniqueArray(subjectArb, { selector: s => s.id, minLength: 1, maxLength: 6 })
  .map(list =>
    list.map(s => ({ ...s, topics: s.topics.map((t, i) => ({ ...t, id: `${s.id}-${i}` })) })),
  );

describe('wispEvents checked topic', () => {
  // Feature: wisp-mascot-polish, Property 5: Checking a topic is detected
  // **Validates: Requirements 4.4, 4.5, 4.6**
  it('Property 5: Checking a topic is detected', () => {
    fc.assert(
      fc.property(uniqueSubjectsArb, fc.nat(), (list, pick) => {
        const candidates: Array<[number, number]> = [];
        list.forEach((s, si) =>
          s.topics.forEach((t, ti) => {
            if (!t.studied) candidates.push([si, ti]);
          }),
        );
        fc.pre(candidates.length > 0);
        const [si, ti] = candidates[pick % candidates.length];

        const prev = deepFreeze(list);
        const snapshot = JSON.stringify(prev);
        // Flip one topic; curseLevel stays unchanged so no `worried` event can occur.
        const next = deepFreeze(
          prev.map((s, i) =>
            i !== si
              ? s
              : { ...s, topics: s.topics.map((t, j) => (j === ti ? { ...t, studied: true } : t)) },
          ),
        );
        const nextSnapshot = JSON.stringify(next);

        const flipped = next[si];
        const expected = flipped.topics.every(t => t.studied) ? 'fullyStudied' : 'checked';
        expect(detectWispEvent(prev, next)).toEqual({ type: expected });
        expect(JSON.stringify(prev)).toBe(snapshot);
        expect(JSON.stringify(next)).toBe(nextSnapshot);
      }),
      { numRuns: 100 },
    );
  });
});

describe('wispEvents worried threshold', () => {
  // Feature: wisp-mascot-polish, Property 6: Crossing the worried threshold is detected
  // **Validates: Requirements 4.3**
  it('Property 6: Crossing the worried threshold is detected', () => {
    fc.assert(
      fc.property(
        uniqueSubjectsArb,
        fc.nat(),
        fc.integer({ min: 76, max: 100 }),
        (list, pick, risen) => {
          // prev: every curse level at or below 75; topics are never touched.
          const prev = list.map(s => ({ ...s, curseLevel: Math.min(s.curseLevel, 75) }));
          const idx = pick % prev.length;
          const next = prev.map((s, i) => (i === idx ? { ...s, curseLevel: risen } : s));

          expect(detectWispEvent(prev, next)).toEqual({ type: 'worried' });
        },
      ),
      { numRuns: 100 },
    );
  });
});
