import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { heatToneFor, sceneIntensityFor } from './cauldron';

// Feature: cauldron-page, Property 7: Heat tone bands partition [0, 100] and intensity is monotonic
// **Validates: Requirements 8.6, 8.7**
describe('Property 7: Heat tone bands partition [0, 100] and intensity is monotonic', () => {
  const stability = fc.integer({ min: 0, max: 100 });

  it('heatToneFor returns cool below 40, amber for 40-85, red above 85', () => {
    fc.assert(
      fc.property(stability, (s) => {
        const expected = s < 40 ? 'cool' : s <= 85 ? 'amber' : 'red';
        expect(heatToneFor(s)).toBe(expected);
      }),
      { numRuns: 100 },
    );
  });

  it('sceneIntensityFor is non-decreasing in stability', () => {
    fc.assert(
      fc.property(stability, stability, (a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        expect(sceneIntensityFor(lo)).toBeLessThanOrEqual(sceneIntensityFor(hi));
      }),
      { numRuns: 100 },
    );
  });

  it('red intensity is strictly greater than amber intensity', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 40, max: 85 }),
        fc.integer({ min: 86, max: 100 }),
        (amber, red) => {
          expect(sceneIntensityFor(red)).toBeGreaterThan(sceneIntensityFor(amber));
        },
      ),
      { numRuns: 100 },
    );
  });
});
