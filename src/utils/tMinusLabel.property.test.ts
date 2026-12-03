import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { tMinusLabel } from './countdownParts';

// Feature: witching-hour-page, Property 12: T-minus label format
describe('tMinusLabel property', () => {
  it('formats positive durations as T-minus Xh Ym with minutes < 60', () => {
    // **Validates: Requirements 5.6**
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 * 365 * 24 * 3_600_000 }), (ms) => {
        const label = tMinusLabel(ms);
        const hours = Math.floor(ms / 3_600_000);
        const mins = Math.floor((ms % 3_600_000) / 60_000);
        expect(label).toMatch(/^T-minus \d+h \d+m$/);
        expect(label).toBe(`T-minus ${hours}h ${mins}m`);
        expect(mins).toBeLessThan(60);
      }),
      { numRuns: 200 },
    );
  });
});
