import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { remainingCaption } from './cauldron';

// Feature: cauldron-page, Property 9: Remaining-reagent caption matches count and pluralizes correctly
describe('remainingCaption property', () => {
  it('**Validates: Requirements 9.1, 9.3, 9.4** caption matches count and pluralizes', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 3 }), (count) => {
        const caption = remainingCaption(count);
        if (count === 0) {
          expect(caption).toBe('The cauldron is ready to brew');
        } else {
          const noun = count === 1 ? 'Reagent' : 'Reagents';
          expect(caption).toBe(`Simmering: Needs ${count} Catalyst ${noun}`);
        }
      }),
      { numRuns: 100 },
    );
  });
});
