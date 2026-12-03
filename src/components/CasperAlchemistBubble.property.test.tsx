// Feature: cauldron-page, Property 8: Casper's message reflects slot fullness exactly
// **Validates: Requirements 6.2, 6.3**
import { describe, it, expect } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import {
  CasperAlchemistBubble,
  TOSS_MESSAGE,
  BREW_PROMPT_MESSAGE,
} from './CasperAlchemistBubble';

describe('CasperAlchemistBubble property', () => {
  it("Property 8: Casper's message reflects slot fullness exactly", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 3 }), (filledCount) => {
        cleanup();
        render(<CasperAlchemistBubble filledCount={filledCount} />);
        const status = screen.getByRole('status');
        const expected = filledCount < 3 ? TOSS_MESSAGE : BREW_PROMPT_MESSAGE;
        const other = filledCount < 3 ? BREW_PROMPT_MESSAGE : TOSS_MESSAGE;
        expect(status.textContent).toBe(expected);
        expect(status.textContent).not.toBe(other);
        cleanup();
      }),
      { numRuns: 100 },
    );
  }, 30000); // 100 full renders can exceed the 5s default on slow machines
});
