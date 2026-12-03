import { afterEach, describe, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import fc from 'fast-check';
import { CurseMeter } from './CurseMeter';
import { getTombstoneState } from '../utils/getTombstoneState';
import { intensityFor } from '../utils/curseVisuals';

const LABELS = {
  calm: 'Calm',
  flickering: 'Flickering',
  cracked: 'Cracked',
  haunted: 'Haunted',
} as const;

const levelArb = fc.integer({ min: 0, max: 100 });

describe('CurseMeter display property', () => {
  // Unmount between iterations so queries never hit stale nodes
  afterEach(cleanup);

  // Feature: product-redesign-grave-ledger, Property 9: Curse meter display
  // **Validates: Requirements 8.3, 8.5**
  it('shows exact level and state label; intensity is within 0..1 and non-decreasing', () => {
    fc.assert(
      fc.property(levelArb, (level) => {
        const state = getTombstoneState(level);
        const { container, unmount } = render(<CurseMeter curseLevel={level} state={state} />);
        const num = container.querySelector('.curse-meter__number')?.textContent;
        const label = container.querySelector('.curse-meter__state')?.textContent;
        unmount();

        const i = intensityFor(level);
        const next = intensityFor(Math.min(100, level + 1));
        return (
          num === String(level) &&
          label === LABELS[state] &&
          i >= 0 &&
          i <= 1 &&
          next >= i
        );
      }),
      { numRuns: 100 },
    );
  });
});
