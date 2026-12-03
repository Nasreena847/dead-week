import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { countdownLabel } from './countdownLabel';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

// Feature: tombstones-page, Property 7: Countdown label reflects the exam's distance from now
describe('countdownLabel property', () => {
  it('reflects the exam distance from now', () => {
    // **Validates: Requirements 5.6, 5.7, 5.8**
    fc.assert(
      fc.property(
        // now: any instant between 2020 and 2035
        fc.integer({ min: Date.UTC(2020, 0, 1), max: Date.UTC(2035, 0, 1) }),
        // exam day relative to now's UTC day: past, today, near and far future
        fc.integer({ min: -10, max: 400 }),
        (nowMs, dayOffset) => {
          const todayIndex = Math.floor(nowMs / DAY);
          const examIndex = todayIndex + dayOffset;
          const examDate = new Date(examIndex * DAY).toISOString().slice(0, 10);

          const label = countdownLabel(examDate, new Date(nowMs));

          if (dayOffset < 0) {
            expect(label).toBe('Already Entombed');
            return;
          }
          const remaining = examIndex * DAY - nowMs;
          const hours = Math.max(0, Math.floor(remaining / HOUR));
          if (hours < 72) {
            expect(label).toBe(`Demise in ${hours} Hours`);
          } else {
            expect(label).toBe(`Death Knell in ${Math.floor(hours / 24)} Days`);
          }
        },
      ),
      { numRuns: 200 },
    );
  });
});
