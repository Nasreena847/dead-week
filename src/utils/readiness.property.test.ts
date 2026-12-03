import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import type { Subject } from '../types';
import { readinessPercent, readinessTone } from './readiness';

// Feature: witching-hour-page, Property 9: Readiness percent and tone bands
// **Validates: Requirements 5.9**
describe('Property 9: Readiness percent and tone bands', () => {
  it('readinessPercent is an integer 0..100 equal to round(100*studied/total), 0 with no topics', () => {
    fc.assert(
      fc.property(fc.array(fc.boolean(), { maxLength: 40 }), (flags) => {
        const subject = {
          id: 's',
          name: 'S',
          topics: flags.map((studied, i) => ({ id: `t${i}`, name: `T${i}`, studied })),
        } as unknown as Subject;
        const pct = readinessPercent(subject);
        const studied = flags.filter(Boolean).length;
        const expected = flags.length === 0 ? 0 : Math.round((100 * studied) / flags.length);
        expect(Number.isInteger(pct)).toBe(true);
        expect(pct).toBeGreaterThanOrEqual(0);
        expect(pct).toBeLessThanOrEqual(100);
        expect(pct).toBe(expected);
      }),
      { numRuns: 100 },
    );
  });

  it('readinessTone maps <40 low, 40..74 mid, >=75 high for every integer 0..100', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (p) => {
        const expected = p < 40 ? 'low' : p < 75 ? 'mid' : 'high';
        expect(readinessTone(p)).toBe(expected);
      }),
      { numRuns: 100 },
    );
  });
});
