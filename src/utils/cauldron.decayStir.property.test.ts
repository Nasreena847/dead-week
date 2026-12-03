import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { decayStability, stirStability } from './cauldron';

// Feature: cauldron-page, Property 6: Decay never drops below 0, stir never exceeds 100
describe('cauldron decay and stir bounds', () => {
  /** **Validates: Requirements 7.6, 7.7** */
  it('decay is max(0, s-1) and stir is min(100, s+5), both within [0, 100]', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (s) => {
        const decayed = decayStability(s);
        const stirred = stirStability(s);
        expect(decayed).toBe(Math.max(0, s - 1));
        expect(stirred).toBe(Math.min(100, s + 5));
        expect(decayed).toBeGreaterThanOrEqual(0);
        expect(decayed).toBeLessThanOrEqual(100);
        expect(stirred).toBeGreaterThanOrEqual(0);
        expect(stirred).toBeLessThanOrEqual(100);
      }),
      { numRuns: 100 },
    );
  });

  /** **Validates: Requirements 7.6** */
  it('repeated decay from any start reaches 0 and never goes below', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (start) => {
        let s = start;
        for (let i = 0; i < 100; i++) {
          const next = decayStability(s);
          expect(next).toBeGreaterThanOrEqual(0);
          expect(next).toBeLessThanOrEqual(s);
          s = next;
        }
        expect(s).toBe(0);
        expect(decayStability(s)).toBe(0);
      }),
      { numRuns: 100 },
    );
  });
});
