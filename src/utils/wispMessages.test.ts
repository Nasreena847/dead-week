import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { CHECKED_LINE, CLICK_LINES, greetingFor, pickLine } from './wispMessages';
import { GREETING_MS } from '../hooks/useWisp';

describe('wispMessages', () => {
  // Feature: wisp-mascot-polish, Property 3: Greeting text reflects the subject count
  // **Validates: Requirements 3.1, 3.2**
  it('Property 3: greeting text reflects the subject count', () => {
    fc.assert(
      fc.property(fc.nat(), (n) => {
        const expected =
          n >= 1
            ? `Welcome back... ${n} souls await.`
            : "It's quiet here... add a subject to begin.";
        return greetingFor(n) === expected;
      }),
      { numRuns: 100 },
    );
  });

  // Feature: wisp-mascot-polish, Property 7: Line picking stays inside the list
  // **Validates: Requirements 5.1**
  it('Property 7: line picking stays inside the list', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string(), { minLength: 1, maxLength: 20 }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (lines, r) => lines.includes(pickLine(lines, () => r)),
      ),
      { numRuns: 100 },
    );
  });
});

describe('Wisp text limits', () => {
  // **Validates: Requirements 10.3, 10.6, 10.9**
  it('has exactly 8 click lines, each 1-60 characters', () => {
    expect(CLICK_LINES.length).toBe(8);
    for (const line of CLICK_LINES) {
      expect(line.length).toBeGreaterThanOrEqual(1);
      expect(line.length).toBeLessThanOrEqual(60);
    }
  });

  it('shows the greeting for at most 5000 ms', () => {
    expect(GREETING_MS).toBeLessThanOrEqual(5000);
  });

  it("uses '+10' as the checked line", () => {
    expect(CHECKED_LINE).toBe('+10');
  });
});
