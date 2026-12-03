import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { ritualStatus, isCritical } from './ritualStatus';

const HOUR = 3_600_000;
const NOW = Date.UTC(2025, 9, 31, 12, 0, 0);

describe('ritualStatus', () => {
  it('is Urgent at exactly 48 hours', () => {
    expect(ritualStatus(false, new Date(NOW + 48 * HOUR).toISOString(), NOW)).toBe('Urgent');
  });

  it('is Pending just over 48 hours', () => {
    expect(ritualStatus(false, new Date(NOW + 48 * HOUR + 1).toISOString(), NOW)).toBe('Pending');
  });

  it('is Urgent for past exams', () => {
    expect(ritualStatus(false, new Date(NOW - 5 * HOUR).toISOString(), NOW)).toBe('Urgent');
  });

  it('is Exorcised when studied', () => {
    expect(ritualStatus(true, new Date(NOW + HOUR).toISOString(), NOW)).toBe('Exorcised');
  });
});

describe('isCritical', () => {
  it('is false at 75 and true at 76', () => {
    expect(isCritical(75)).toBe(false);
    expect(isCritical(76)).toBe(true);
  });
});

describe('properties', () => {
  // Feature: grimoire-dashboard, Property 12: critical badge threshold matches curse level exactly
  it('Property 12: critical iff level > 75', () => {
    // **Validates: Requirements 5.7**
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (level) => {
        expect(isCritical(level)).toBe(level > 75);
      }),
      { numRuns: 100 },
    );
  });

  // Feature: grimoire-dashboard, Property 13: ritual status is a pure function of studied flag and time-to-exam
  it('Property 13: status depends only on studied flag and time-to-exam', () => {
    // **Validates: Requirements 10.4, 10.5, 10.6**
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.integer({ min: -500 * 60, max: 500 * 60 }), // offset in minutes
        (studied, offsetMin) => {
          const exam = new Date(NOW + offsetMin * 60_000).toISOString();
          const result = ritualStatus(studied, exam, NOW);
          if (studied) expect(result).toBe('Exorcised');
          else expect(result).toBe(offsetMin <= 48 * 60 ? 'Urgent' : 'Pending');
          // pure: same inputs, same output, Date or number reference
          expect(ritualStatus(studied, exam, new Date(NOW))).toBe(result);
        },
      ),
      { numRuns: 100 },
    );
  });
});
