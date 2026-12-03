import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { moveTabIndex } from './tabNav';

// Feature: cauldron-page, Property 15: Tab navigation wraps correctly in both directions
// **Validates: Requirements 11.5, 11.6**
describe('moveTabIndex property', () => {
  const arb = fc
    .integer({ min: 1, max: 50 })
    .chain((count) =>
      fc.record({
        count: fc.constant(count),
        current: fc.integer({ min: 0, max: count - 1 }),
        key: fc.constantFrom('ArrowLeft', 'ArrowRight', 'Home', 'End' as const),
      }),
    );

  it('wraps correctly and stays within [0, count)', () => {
    fc.assert(
      fc.property(arb, ({ count, current, key }) => {
        const next = moveTabIndex(current, key as 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End', count);
        const expected =
          key === 'ArrowRight'
            ? (current + 1) % count
            : key === 'ArrowLeft'
              ? (current - 1 + count) % count
              : key === 'Home'
                ? 0
                : count - 1;
        expect(next).toBe(expected);
        expect(next).toBeGreaterThanOrEqual(0);
        expect(next).toBeLessThan(count);
      }),
      { numRuns: 200 },
    );
  });
});
