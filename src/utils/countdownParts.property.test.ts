import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { countdownParts } from './countdownParts';

// Feature: witching-hour-page, Property 2: Countdown clamps at zero and never negative
// **Validates: Requirements 2.4, 2.8, 2.9**
describe('countdownParts property', () => {
  const anyMs = fc.oneof(
    fc.constant(null),
    fc.constant(NaN),
    fc.constant(Infinity),
    fc.constant(-Infinity),
    fc.constant(0),
    fc.double({ noNaN: false }),
    fc.integer({ min: -1e12, max: 1e12 }),
    fc.double({ min: 0, max: 1e15, noNaN: true }),
  );

  it('returns non-negative integers within unit bounds; zeros for null/non-positive/non-finite', () => {
    fc.assert(
      fc.property(anyMs, (ms) => {
        const { days, hours, mins, secs } = countdownParts(ms);
        for (const v of [days, hours, mins, secs]) {
          expect(Number.isInteger(v)).toBe(true);
          expect(v).toBeGreaterThanOrEqual(0);
        }
        expect(hours).toBeLessThan(24);
        expect(mins).toBeLessThan(60);
        expect(secs).toBeLessThan(60);
        if (ms === null || !Number.isFinite(ms) || ms <= 0) {
          expect({ days, hours, mins, secs }).toEqual({ days: 0, hours: 0, mins: 0, secs: 0 });
        }
      }),
      { numRuns: 200 },
    );
  });

  it('recomposes to floor(ms/1000)*1000 for positive finite ms', () => {
    fc.assert(
      fc.property(fc.double({ min: 1e-3, max: 1e15, noNaN: true }), (ms) => {
        const { days, hours, mins, secs } = countdownParts(ms);
        const total = days * 86400000 + hours * 3600000 + mins * 60000 + secs * 1000;
        expect(total).toBe(Math.floor(ms / 1000) * 1000);
      }),
      { numRuns: 200 },
    );
  });
});
