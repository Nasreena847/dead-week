import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { burdenStats } from './burdenStats';
import type { Subject } from '../types';

const topicArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 20 }),
  studied: fc.boolean(),
});

const subjectArb: fc.Arbitrary<Subject> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 20 }),
  examDate: fc.constant('2025-10-31'),
  topics: fc.array(topicArb, { maxLength: 8 }),
  curseLevel: fc.integer({ min: 0, max: 100 }),
});

describe('burdenStats properties', () => {
  // Feature: witching-hour-page, Property 7: Burden stats are consistent with topic counts
  // **Validates: Requirements 3.2, 3.3, 3.4, 3.5**
  it('is consistent with topic counts, or the mock when there are no topics', () => {
    fc.assert(
      fc.property(fc.array(subjectArb, { maxLength: 6 }), (subjects) => {
        const all = subjects.flatMap((s) => s.topics);
        const result = burdenStats(subjects);
        if (all.length === 0) {
          expect(result).toEqual({ percent: 64, purged: 9, milestonesLeft: 5 });
          return;
        }
        const studied = all.filter((t) => t.studied).length;
        expect(result.percent).toBe(Math.round((100 * studied) / all.length));
        expect(result.percent).toBeGreaterThanOrEqual(0);
        expect(result.percent).toBeLessThanOrEqual(100);
        expect(result.purged).toBe(studied);
        expect(result.milestonesLeft).toBe(
          subjects.filter((s) => s.topics.some((t) => !t.studied)).length,
        );
      }),
      { numRuns: 100 },
    );
  });
});
