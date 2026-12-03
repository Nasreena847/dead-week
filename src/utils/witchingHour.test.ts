import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import type { Subject } from '../types';
import { witchingHourFor, nearestExamSubject } from './witchingHour';

const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

function subj(id: string, examDate: string): Subject {
  return { id, name: id, examDate, topics: [], curseLevel: 0 };
}

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

describe('witchingHourFor (unit)', () => {
  const now = new Date('2025-10-30T12:00:00Z');

  it('returns null with no subjects', () => {
    expect(witchingHourFor([], now)).toBeNull();
  });

  it('returns null when all exams are in the past', () => {
    expect(witchingHourFor([subj('a', '2025-10-29'), subj('b', '2025-01-01')], now)).toBeNull();
  });

  it('exam today is still upcoming and clamps to 0d 0h', () => {
    expect(witchingHourFor([subj('a', '2025-10-30')], now)).toEqual({ days: 0, hours: 0 });
  });

  it('same-day tie keeps the first listed subject', () => {
    const a = subj('a', '2025-11-01');
    const b = subj('b', '2025-11-01');
    expect(nearestExamSubject([a, b], now)).toBe(a);
    expect(nearestExamSubject([b, a], now)).toBe(b);
  });
});

describe('witchingHourFor (property)', () => {
  // Feature: grimoire-dashboard, Property 1: witching hour picks the nearest non-past exam
  // **Validates: Requirements 3.4, 3.5**
  it('Feature: grimoire-dashboard, Property 1: witching hour picks the nearest non-past exam', () => {
    const base = Date.UTC(2020, 0, 1);
    const subjectsArb = fc.array(
      fc.integer({ min: 0, max: 3000 }).map((d) => isoDay(base + d * MS_PER_DAY)),
      { maxLength: 8 },
    );
    const nowArb = fc.integer({ min: 0, max: 3000 * MS_PER_DAY }).map((o) => new Date(base + o));

    fc.assert(
      fc.property(subjectsArb, nowArb, (dates, now) => {
        const subjects = dates.map((d, i) => subj(`s${i}`, d));
        const todayUtc = Math.floor(now.getTime() / MS_PER_DAY) * MS_PER_DAY;
        const upcoming = dates.map((d) => Date.parse(d)).filter((t) => t >= todayUtc);
        const result = witchingHourFor(subjects, now);

        if (upcoming.length === 0) {
          expect(result).toBeNull();
          return;
        }
        expect(result).not.toBeNull();
        const { days, hours } = result!;
        expect(days).toBeGreaterThanOrEqual(0);
        expect(hours).toBeGreaterThanOrEqual(0);
        expect(hours).toBeLessThanOrEqual(23);
        const earliest = Math.min(...upcoming);
        const expectedTotal = Math.max(0, Math.floor((earliest - now.getTime()) / MS_PER_HOUR));
        expect(days * 24 + hours).toBe(expectedTotal);
      }),
      { numRuns: 100 },
    );
  });
});
