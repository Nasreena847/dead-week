import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { nextUnstudiedTopic } from './nextRite';
import type { Subject, Topic } from '../types';

const topicArb: fc.Arbitrary<Topic> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  studied: fc.boolean(),
});

const subjectArb: fc.Arbitrary<Subject> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  examDate: fc.constant('2025-10-31'),
  topics: fc.array(topicArb, { maxLength: 20 }),
  curseLevel: fc.integer({ min: 0, max: 100 }),
});

describe('nextUnstudiedTopic', () => {
  // Feature: tombstones-page, Property 10: Next unstudied topic is the first unstudied topic, or none
  // **Validates: Requirements 5.10, 5.11**
  it('returns the first unstudied topic, or null when all studied or none', () => {
    fc.assert(
      fc.property(subjectArb, (subject) => {
        const result = nextUnstudiedTopic(subject);
        const idx = subject.topics.findIndex((t) => !t.studied);
        if (idx === -1) {
          expect(result).toBeNull();
        } else {
          expect(result).toBe(subject.topics[idx]);
          expect(result?.studied).toBe(false);
        }
      }),
      { numRuns: 100 },
    );
  });
});
