import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { firstRipHours } from './aggregateDoom';
import type { Subject } from '../types';

const MS_HOUR = 3_600_000;
const MS_DAY = 24 * MS_HOUR;

// Real calendar dates 2020-01-01 .. 2035-12-31, as "YYYY-MM-DD"
const dateArb = fc
  .date({ min: new Date('2020-01-01T00:00:00Z'), max: new Date('2035-12-31T00:00:00Z'), noInvalidDate: true })
  .map((d) => d.toISOString().slice(0, 10));

const nowArb = fc.date({
  min: new Date('2022-01-01T00:00:00Z'),
  max: new Date('2033-12-31T23:59:59Z'),
  noInvalidDate: true,
});

const subjectsArb = fc.array(dateArb, { maxLength: 15 }).map((dates): Subject[] =>
  dates.map((examDate, i) => ({
    id: `s${i}`,
    name: `Subject ${i}`,
    examDate,
    topics: [],
    curseLevel: 50,
  })),
);

/** Independent expectation: build UTC midnights from the date parts by hand. */
function expected(subjects: Subject[], now: Date): number | null {
  const dayStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const times = subjects
    .map((s) => {
      const [y, m, d] = s.examDate.split('-').map(Number);
      return Date.UTC(y, m - 1, d);
    })
    .filter((t) => t >= dayStart);
  if (times.length === 0) return null;
  const earliest = Math.min(...times);
  return Math.max(0, Math.floor((earliest - now.getTime()) / MS_HOUR));
}

describe('firstRipHours properties', () => {
  // Feature: tombstones-page, Property 11: First R.I.P. hours matches the nearest future exam, or is absent
  // **Validates: Requirements 3.6, 3.10**
  it('equals whole hours to the earliest exam on/after now, or null when none', () => {
    fc.assert(
      fc.property(subjectsArb, nowArb, (subjects, now) => {
        expect(firstRipHours(subjects, now)).toBe(expected(subjects, now));
      }),
      { numRuns: 200 },
    );
  });

  // Feature: tombstones-page, Property 11: First R.I.P. hours matches the nearest future exam, or is absent
  // **Validates: Requirements 3.6, 3.10**
  it('is null when the list is empty or every exam is before today (UTC)', () => {
    fc.assert(
      fc.property(nowArb, fc.array(fc.integer({ min: 1, max: 2000 }), { maxLength: 10 }), (now, back) => {
        expect(firstRipHours([], now)).toBeNull();
        const dayStart = Math.floor(now.getTime() / MS_DAY) * MS_DAY;
        const past: Subject[] = back.map((n, i) => ({
          id: `p${i}`,
          name: `Past ${i}`,
          examDate: new Date(dayStart - n * MS_DAY).toISOString().slice(0, 10),
          topics: [],
          curseLevel: 10,
        }));
        expect(firstRipHours(past, now)).toBeNull();
      }),
      { numRuns: 100 },
    );
  });
});
