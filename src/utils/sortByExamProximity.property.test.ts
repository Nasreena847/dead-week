import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { sortByExamProximity } from './sortByExamProximity';
import type { Subject } from '../types';

const DAY_MS = 86_400_000;

// Real calendar dates between 2000-01-01 and 2099-12-31 (UTC)
const dateArb = fc.date({ min: new Date('2000-01-01T00:00:00Z'), max: new Date('2099-12-31T23:59:59Z'), noInvalidDate: true });

const isoDay = (d: Date): string => d.toISOString().slice(0, 10);

const subjectsArb = fc
  .array(dateArb, { maxLength: 30 })
  .map((dates): Subject[] =>
    dates.map((d, i) => ({ id: `s${i}`, name: `Subject ${i}`, examDate: isoDay(d), topics: [], curseLevel: 0 })),
  );

describe('sortByExamProximity properties', () => {
  // Feature: tombstones-page, Property 6: Sorting by exam proximity orders future exams ascending before all past exams
  it('is a permutation, puts upcoming ascending before past, and does not mutate input', () => {
    fc.assert(
      fc.property(subjectsArb, dateArb, (subjects, now) => {
        const snapshot = subjects.map((s) => s.id);
        const inputRef = [...subjects];
        const out = sortByExamProximity(subjects, now);

        // Input not mutated
        expect(subjects).toEqual(inputRef);
        expect(subjects.map((s) => s.id)).toEqual(snapshot);

        // Permutation
        expect(out).toHaveLength(subjects.length);
        expect([...out.map((s) => s.id)].sort()).toEqual([...snapshot].sort());

        // Partition: upcoming first, then past
        const todayUtc = Math.floor(now.getTime() / DAY_MS) * DAY_MS;
        const isUpcoming = (s: Subject) => Date.parse(s.examDate) >= todayUtc;
        const upcomingCount = subjects.filter(isUpcoming).length;
        out.forEach((s, i) => expect(isUpcoming(s)).toBe(i < upcomingCount));

        // Upcoming ascending by date
        for (let i = 1; i < upcomingCount; i++) {
          expect(Date.parse(out[i - 1].examDate)).toBeLessThanOrEqual(Date.parse(out[i].examDate));
        }
      }),
      { numRuns: 100 },
    );
  });
});
