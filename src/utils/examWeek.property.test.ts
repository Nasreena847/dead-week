import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import type { Subject } from '../types';
import { examWeek } from './examWeek';

const MS_PER_DAY = 86_400_000;

// Real calendar dates between 2000-01-01 and 2100-12-31 as "YYYY-MM-DD".
const isoDateArb = fc
  .date({ min: new Date('2000-01-01T00:00:00Z'), max: new Date('2100-12-31T00:00:00Z'), noInvalidDate: true })
  .map((d) => d.toISOString().slice(0, 10));

// Valid dates (past or future) mixed with unparsable strings.
const examDateArb = fc.oneof(
  { weight: 3, arbitrary: isoDateArb },
  { weight: 1, arbitrary: fc.constantFrom('', 'not-a-date', 'garbage', '2025-13-45') },
);

// Subjects get unique ids derived from their index in the generated array.
const subjectsArb: fc.Arbitrary<Subject[]> = fc
  .array(examDateArb, { maxLength: 8 })
  .map((dates) =>
    dates.map((examDate, i) => ({
      id: `id-${i}`,
      name: 'Subject',
      examDate,
      topics: [],
      curseLevel: 0,
    })),
  );

const nowArb = fc.date({
  min: new Date('2000-01-01T00:00:00Z'),
  max: new Date('2100-12-31T23:59:59Z'),
  noInvalidDate: true,
});

describe('examWeek properties', () => {
  // Feature: witching-hour-page, Property 3: Exam week is always seven ascending consecutive days
  // **Validates: Requirements 4.2, 4.12**
  it('returns seven consecutive UTC-midnight days starting on the nearest future exam day or today', () => {
    fc.assert(
      fc.property(subjectsArb, nowArb, (subjects, now) => {
        const week = examWeek(subjects, now);
        expect(week).toHaveLength(7);
        for (let i = 0; i < 7; i++) {
          expect(week[i].getTime() % MS_PER_DAY).toBe(0);
          if (i > 0) expect(week[i].getTime() - week[i - 1].getTime()).toBe(MS_PER_DAY);
        }

        // Independent expectation of the start day.
        const todayUtc = Math.floor(now.getTime() / MS_PER_DAY) * MS_PER_DAY;
        const future = subjects
          .map((s) => Date.parse(s.examDate))
          .filter((t) => !isNaN(t) && t >= todayUtc);
        const expectedStart = future.length
          ? Math.floor(Math.min(...future) / MS_PER_DAY) * MS_PER_DAY
          : todayUtc;
        expect(week[0].getTime()).toBe(expectedStart);
      }),
      { numRuns: 100 },
    );
  });
});
