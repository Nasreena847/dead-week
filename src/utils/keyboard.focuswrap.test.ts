import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { nextFocusIndex } from './keyboard';

// Feature: product-redesign-grave-ledger, Property 5: Focus wrap
// **Validates: Requirements 6.10**
describe('Property 5: Focus wrap', () => {
  const countAndIndex = fc
    .integer({ min: 1, max: 200 })
    .chain((c) => fc.tuple(fc.constant(c), fc.integer({ min: 0, max: c - 1 })));

  it('always returns an index in [0, count)', () => {
    fc.assert(
      fc.property(countAndIndex, fc.boolean(), ([c, i], shift) => {
        const n = nextFocusIndex(i, c, shift);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThan(c);
      }),
      { numRuns: 100 },
    );
  });

  it('wraps forward from last to 0 and backward from 0 to count-1', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 200 }), (c) => {
        expect(nextFocusIndex(c - 1, c, false)).toBe(0);
        expect(nextFocusIndex(0, c, true)).toBe(c - 1);
      }),
      { numRuns: 100 },
    );
  });

  it('moving in one direction count times returns to the start', () => {
    fc.assert(
      fc.property(countAndIndex, fc.boolean(), ([c, i], shift) => {
        let cur = i;
        for (let k = 0; k < c; k++) cur = nextFocusIndex(cur, c, shift);
        expect(cur).toBe(i);
      }),
      { numRuns: 100 },
    );
  });
});
