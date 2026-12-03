import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { formatHours } from './formatHours';

describe('formatHours property', () => {
  // Feature: witching-hour-page, Property 16: Hour display formatting
  // **Validates: Requirements 7.4**
  it('formats half-hour steps with one decimal and round-trips', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 28 }), (n) => {
        const hours = n / 2; // 0..14 step 0.5
        const out = formatHours(hours);
        expect(out).toMatch(/^\d+\.\d hrs$/);
        expect(parseFloat(out)).toBe(hours);
      }),
      { numRuns: 100 },
    );
  });
});
