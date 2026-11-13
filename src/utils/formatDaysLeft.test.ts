import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { formatDaysLeft, formatExamDate } from './formatDaysLeft';

const DAY_MS = 86_400_000;

/** Today at UTC midnight, matching formatDaysLeft's own reference point */
function todayUtc(): number {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

/** ISO "YYYY-MM-DD" string for today + offset days (UTC) */
function isoOffset(days: number): string {
  return new Date(todayUtc() + days * DAY_MS).toISOString().slice(0, 10);
}

// Arbitrary valid ISO dates between years 1000 and 9999
const isoDateArb = fc
  .date({ min: new Date('1000-01-01T00:00:00Z'), max: new Date('9999-12-31T00:00:00Z'), noInvalidDate: true })
  .map((d) => d.toISOString().slice(0, 10));

describe('formatExamDate / formatDaysLeft properties', () => {
  // Feature: ui-overhaul, Property 3: Exam date is formatted as human-readable for all valid ISO dates
  // **Validates: Requirements 6.5**
  it('Property 3: formatExamDate never returns raw ISO format', () => {
    fc.assert(
      fc.property(isoDateArb, (iso) => {
        const out = formatExamDate(iso);
        expect(out).not.toContain('T');
        expect(out).not.toContain('Z');
        expect(out).not.toMatch(/\d{4}-/);
        expect(out).not.toBe(iso);
      }),
      { numRuns: 100 }
    );
  });

  // Feature: ui-overhaul, Property 4: Days-left is computed correctly for all future dates
  // **Validates: Requirements 6.6**
  it('Property 4: formatDaysLeft returns correct day count for future dates', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 36500 }), (offset) => {
        const out = formatDaysLeft(isoOffset(offset));
        const expected = Math.floor((Date.parse(isoOffset(offset)) - todayUtc()) / DAY_MS);
        expect(out).toContain(String(expected));
        expect(out).toMatch(/day/);
      }),
      { numRuns: 100 }
    );
  });

  // Feature: ui-overhaul, Property 5: Past exam dates always display "Exam passed"
  // **Validates: Requirements 6.7**
  it('Property 5: formatDaysLeft returns "Exam passed" for past dates', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 36500 }), (offset) => {
        expect(formatDaysLeft(isoOffset(-offset))).toBe('Exam passed');
      }),
      { numRuns: 100 }
    );
  });
});
