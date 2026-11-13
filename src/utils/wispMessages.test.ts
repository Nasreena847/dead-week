import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { greetingFor, pickLine } from './wispMessages';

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
