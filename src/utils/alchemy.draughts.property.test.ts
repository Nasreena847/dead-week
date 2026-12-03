import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { draughtsFor } from './alchemy';

// Feature: witching-hour-page, Property 17: Draught count is non-increasing in sleep hours
// **Validates: Requirements 7.5**

const study = fc.integer({ min: 0, max: 14 });
// Sleep from 3 to 10 in 0.5 steps
const sleep = fc.integer({ min: 6, max: 20 }).map((n) => n / 2);

describe('draughtsFor property', () => {
  it('is a non-negative integer', () => {
    fc.assert(
      fc.property(study, sleep, (st, sl) => {
        const d = draughtsFor(st, sl);
        expect(Number.isInteger(d)).toBe(true);
        expect(d).toBeGreaterThanOrEqual(0);
      }),
      { numRuns: 100 },
    );
  });

  it('is non-increasing as sleep increases', () => {
    fc.assert(
      fc.property(study, sleep, sleep, (st, a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        expect(draughtsFor(st, hi)).toBeLessThanOrEqual(draughtsFor(st, lo));
      }),
      { numRuns: 100 },
    );
  });

  it('is non-decreasing as study increases', () => {
    fc.assert(
      fc.property(study, study, sleep, (a, b, sl) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        expect(draughtsFor(hi, sl)).toBeGreaterThanOrEqual(draughtsFor(lo, sl));
      }),
      { numRuns: 100 },
    );
  });
});
