import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { clampStability } from './cauldron';

// Feature: cauldron-page, Property 4: Stability clamping is a total, idempotent projection onto [0, 100]
// **Validates: Requirements 7.3**
describe('clampStability property', () => {
  const anyNumber = fc.oneof(
    fc.double({ noNaN: false }),
    fc.integer(),
    fc.constantFrom(NaN, Infinity, -Infinity, -0, 0, 100, 101, -1),
  );

  it('returns an integer in [0, 100] for any number', () => {
    fc.assert(
      fc.property(anyNumber, (x) => {
        const r = clampStability(x);
        expect(Number.isInteger(r)).toBe(true);
        expect(r).toBeGreaterThanOrEqual(0);
        expect(r).toBeLessThanOrEqual(100);
      }),
      { numRuns: 200 },
    );
  });

  it('is idempotent', () => {
    fc.assert(
      fc.property(anyNumber, (x) => {
        const once = clampStability(x);
        expect(clampStability(once)).toBe(once);
      }),
      { numRuns: 200 },
    );
  });

  it('is the identity for integers in range', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (n) => {
        expect(clampStability(n)).toBe(n);
      }),
      { numRuns: 200 },
    );
  });
});
