import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { doomPercent } from './doomState';

// Feature: tombstones-page, Property 1: Doom percent is always clamped
describe('doomPercent property', () => {
  it('returns an integer in [0, 100] for any number', () => {
    // **Validates: Requirements 9.6**
    fc.assert(
      fc.property(fc.double({ noNaN: false }), (n) => {
        const result = doomPercent(n);
        expect(Number.isInteger(result)).toBe(true);
        expect(result).toBeGreaterThanOrEqual(0);
        expect(result).toBeLessThanOrEqual(100);
      }),
      { numRuns: 200 },
    );
  });

  it('handles out-of-range and non-finite integers', () => {
    // **Validates: Requirements 9.6**
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer(),
          fc.constantFrom(NaN, Infinity, -Infinity, Number.MAX_VALUE, -Number.MAX_VALUE),
        ),
        (n) => {
          const result = doomPercent(n);
          expect(Number.isInteger(result)).toBe(true);
          expect(result).toBeGreaterThanOrEqual(0);
          expect(result).toBeLessThanOrEqual(100);
        },
      ),
      { numRuns: 200 },
    );
  });
});
