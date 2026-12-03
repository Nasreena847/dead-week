import { describe, it } from 'vitest';
import fc from 'fast-check';
import { canBrew } from './cauldron';

describe('canBrew property', () => {
  // Feature: cauldron-page, Property 17: Brew eligibility matches the documented precedence exactly
  // **Validates: Requirements 13.2, 13.3, 13.4, 13.5**
  it('follows the documented precedence', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 3 }),
        fc.integer({ min: 0, max: 100 }),
        (filled, stability) => {
          const r = canBrew(filled, stability);
          if (filled < 3) {
            return !r.ok && r.reason === 'Fill all 3 rune slots to brew';
          }
          if (stability < 40) {
            return !r.ok && r.reason === 'Brew is too unstable. Stir the broth';
          }
          if (stability > 85) {
            return !r.ok && r.reason === 'Brew is boiling over. Let it cool';
          }
          return r.ok === true && r.reason === undefined;
        },
      ),
      { numRuns: 200 },
    );
  });
});
