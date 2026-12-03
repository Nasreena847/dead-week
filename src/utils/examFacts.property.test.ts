import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { examFacts, examCardMockTime, examCardDateLabel } from './examFacts';

// Feature: witching-hour-page, Property 11: Exam facts are deterministic and plausible
describe('examFacts properties', () => {
  /** **Validates: Requirements 5.7, 5.8** */
  it('examFacts is deterministic and plausible for any name', () => {
    fc.assert(
      fc.property(fc.string(), (name) => {
        const a = examFacts(name);
        expect(examFacts(name)).toEqual(a);
        expect(typeof a.material).toBe('string');
        expect(a.material.length).toBeGreaterThan(0);
        expect(Number.isInteger(a.durationMin)).toBe(true);
        expect(a.durationMin).toBeGreaterThan(0);
        expect(Number.isInteger(a.weightPercent)).toBe(true);
        expect(a.weightPercent).toBeGreaterThanOrEqual(0);
        expect(a.weightPercent).toBeLessThanOrEqual(100);
      }),
      { numRuns: 100 },
    );
  });

  it('examCardMockTime is deterministic and formatted hh:mm AM/PM', () => {
    fc.assert(
      fc.property(fc.string(), (name) => {
        const t = examCardMockTime(name);
        expect(examCardMockTime(name)).toBe(t);
        expect(t).toMatch(/^\d{2}:\d{2} (AM|PM)$/);
      }),
      { numRuns: 100 },
    );
  });

  it('examCardDateLabel formats real YYYY-MM-DD dates', () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date('2000-01-01T00:00:00Z'), max: new Date('2100-12-31T00:00:00Z'), noInvalidDate: true }),
        (d) => {
          const iso = d.toISOString().slice(0, 10);
          expect(examCardDateLabel(iso)).toMatch(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), [A-Z][a-z]{2} \d{1,2}$/);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('examCardDateLabel returns "" for garbage', () => {
    expect(examCardDateLabel('')).toBe('');
    expect(examCardDateLabel('not a date')).toBe('');
    fc.assert(
      fc.property(fc.stringMatching(/^[a-z]{3,12}$/), (s) => {
        expect(examCardDateLabel(`zz${s}`)).toBe('');
      }),
      { numRuns: 100 },
    );
  });
});
