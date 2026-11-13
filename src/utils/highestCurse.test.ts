import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { highestCurse } from './highestCurse';
import type { Subject } from '../types';

const subjectArb: fc.Arbitrary<Subject> = fc.record({
  id: fc.string(),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  examDate: fc.constant('2030-01-01'),
  topics: fc.constant([]),
  curseLevel: fc.integer({ min: 0, max: 100 }),
});

describe('highestCurse', () => {
  // Feature: wisp-mascot-polish, Property 1: Highest curse is the bounded maximum
  // **Validates: Requirements 4.1, 4.2, 4.6**
  it('returns the bounded maximum curse level, or 0 for an empty list', () => {
    fc.assert(
      fc.property(fc.array(subjectArb, { maxLength: 20 }), subjects => {
        const result = highestCurse(subjects);
        expect(result).toBeGreaterThanOrEqual(0);
        expect(result).toBeLessThanOrEqual(100);
        if (subjects.length === 0) {
          expect(result).toBe(0);
          return;
        }
        const levels = subjects.map(s => s.curseLevel);
        for (const level of levels) expect(result).toBeGreaterThanOrEqual(level);
        expect(levels).toContain(result);
      }),
      { numRuns: 100 }
    );
  });
});
