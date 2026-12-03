import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { isUrgent } from './isUrgent';

const H48 = 48 * 3600000;

// Feature: witching-hour-page, Property 6: Urgency boundary at 48 hours
// **Validates: Requirements 4.7**
describe('isUrgent property', () => {
  it('is true iff 0 <= ms < 48h', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer({ min: -3 * H48, max: 3 * H48 }),
          fc.double({ min: -3 * H48, max: 3 * H48, noNaN: true }),
        ),
        (ms) => {
          expect(isUrgent(ms)).toBe(ms >= 0 && ms < H48);
        },
      ),
      { numRuns: 200 },
    );
  });

  it('handles exact boundaries', () => {
    expect(isUrgent(-1)).toBe(false);
    expect(isUrgent(0)).toBe(true);
    expect(isUrgent(H48 - 1)).toBe(true);
    expect(isUrgent(H48)).toBe(false);
  });

  it('returns false for non-finite values', () => {
    expect(isUrgent(NaN)).toBe(false);
    expect(isUrgent(Infinity)).toBe(false);
    expect(isUrgent(-Infinity)).toBe(false);
  });
});
