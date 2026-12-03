import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { examBadge, EXAM_BADGES } from './examBadge';

describe('examBadge properties', () => {
  // Feature: witching-hour-page, Property 10: Exam badge is deterministic and bounded
  it('is deterministic and always one of EXAM_BADGES', () => {
    // **Validates: Requirements 5.4**
    fc.assert(
      fc.property(fc.string(), (name) => {
        const first = examBadge(name);
        const second = examBadge(name);
        expect(first).toBe(second);
        expect(EXAM_BADGES).toContain(first);
      }),
      { numRuns: 100 },
    );
  });
});
