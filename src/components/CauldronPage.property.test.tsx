import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import fc from 'fast-check';
import CauldronPage from './CauldronPage';
import { FORMULAS } from '../utils/formulas';
import { REAGENTS } from '../utils/reagents';

afterEach(cleanup);

const ingredients = { eyeOfNewt: 5, coldBrew: 5, pumpkinAsh: 5 } as never;

describe('CauldronPage property', () => {
  // Feature: cauldron-page, Property 16: Changing the Formula selection never changes the Rune_Slots
  // **Validates: Requirements 11.8**
  it('keeps the Rune slots unchanged across any sequence of formula tab clicks', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: REAGENTS.length - 1 }), { maxLength: 3 }),
        fc.array(fc.integer({ min: 0, max: FORMULAS.length - 1 }), { minLength: 1, maxLength: 10 }),
        (reagentIdxs, tabIdxs) => {
          const { container, getAllByRole, getByLabelText, unmount } = render(
            <CauldronPage
              xp={0}
              brewsDrunk={0}
              ingredients={ingredients}
              reducedMotion
              onBrew={() => ({ ok: true }) as never}
              onReturn={() => {}}
              onToast={() => {}}
            />,
          );
          for (const i of reagentIdxs) {
            fireEvent.click(getByLabelText(`Add ${REAGENTS[i].name} to cauldron`));
          }
          const slotsText = () => container.querySelector('.rune-slots__list')!.textContent;
          const before = slotsText();

          const tabs = getAllByRole('tab');
          for (const t of tabIdxs) {
            fireEvent.click(tabs[t]);
            expect(slotsText()).toBe(before);
          }
          unmount();
          cleanup();
        },
      ),
      { numRuns: 100 },
    );
  }, 60000);
});
