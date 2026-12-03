import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { validateSubjectName, validateExamDate } from './draftChips';

// Feature: product-redesign-grave-ledger, Property 7: Subject field validation
// **Validates: Requirements 7.4, 7.5**

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysIn = (y: number, m: number) =>
  [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
const pad = (n: number, w: number) => String(n).padStart(w, '0');

describe('Property 7: Subject field validation', () => {
  it('validateSubjectName returns null iff trimmed length is 1..100', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 160 }), fc.nat(5), fc.nat(5), (s, lead, trail) => {
        const padded = ' '.repeat(lead) + s + '\t'.repeat(trail);
        const len = padded.trim().length;
        expect(validateSubjectName(padded) === null).toBe(len >= 1 && len <= 100);
      }),
      { numRuns: 200 },
    );
  });

  it('validateSubjectName accepts/rejects around the 100-char boundary', () => {
    expect(validateSubjectName('a'.repeat(100))).toBeNull();
    expect(validateSubjectName('a'.repeat(101))).not.toBeNull();
    expect(validateSubjectName('   ')).not.toBeNull();
  });

  it('validateExamDate returns null iff a real YYYY-MM-DD calendar date', () => {
    const candidate = fc.record({
      y: fc.integer({ min: 0, max: 9999 }),
      m: fc.integer({ min: 0, max: 13 }),
      d: fc.integer({ min: 0, max: 32 }),
    });
    fc.assert(
      fc.property(candidate, ({ y, m, d }) => {
        const str = `${pad(y, 4)}-${pad(m, 2)}-${pad(d, 2)}`;
        const real = m >= 1 && m <= 12 && d >= 1 && d <= daysIn(y, m);
        expect(validateExamDate(str) === null).toBe(real);
      }),
      { numRuns: 300 },
    );
  });

  it('validateExamDate rejects arbitrary strings that are not YYYY-MM-DD', () => {
    fc.assert(
      fc.property(
        fc.string({ maxLength: 20 }).filter((s) => !/^\d{4}-\d{2}-\d{2}$/.test(s)),
        (s) => {
          expect(validateExamDate(s)).not.toBeNull();
        },
      ),
      { numRuns: 100 },
    );
  });
});
