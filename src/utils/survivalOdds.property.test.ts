import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { aggregateDoom, survivalOdds } from './aggregateDoom';

describe('survivalOdds properties', () => {
  // Feature: tombstones-page, Property 4: Survival odds is the complement of aggregate doom
  // **Validates: Requirements 3.8, 3.11**
  it('equals 100 - a and stays within [0, 100] for any a in [0, 100]', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (a) => {
        const result = survivalOdds(a);
        expect(result).toBe(100 - a);
        expect(result).toBeGreaterThanOrEqual(0);
        expect(result).toBeLessThanOrEqual(100);
      }),
      { numRuns: 100 },
    );
  });

  it('is 100 when there are no subjects', () => {
    expect(survivalOdds(aggregateDoom([]))).toBe(100);
  });
});
