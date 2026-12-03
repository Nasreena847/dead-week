import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { topicProgress } from './nextRite';
import type { Subject } from '../types';

const topicArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  studied: fc.boolean(),
});

const subjectArb: fc.Arbitrary<Subject> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  examDate: fc.constant('2025-10-31'),
  topics: fc.array(topicArb, { maxLength: 30 }),
  curseLevel: fc.integer({ min: 0, max: 100 }),
});

describe('topicProgress properties', () => {
  // Feature: tombstones-page, Property 9: Topic progress fraction matches studied/total and is defined for zero topics
  // **Validates: Requirements 5.9**
  it('counts match topics and fraction is studied/total (0 when empty), within [0,1]', () => {
    fc.assert(
      fc.property(subjectArb, (subject) => {
        const { studied, total, fraction } = topicProgress(subject);
        expect(total).toBe(subject.topics.length);
        expect(studied).toBe(subject.topics.filter((t) => t.studied).length);
        expect(fraction).toBe(total > 0 ? studied / total : 0);
        expect(fraction).toBeGreaterThanOrEqual(0);
        expect(fraction).toBeLessThanOrEqual(1);
        expect(Number.isNaN(fraction)).toBe(false);
      }),
      { numRuns: 100 },
    );
  });
});
