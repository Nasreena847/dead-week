import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  brewPotion,
  defaultGameState,
  INGREDIENT_ORDER,
  type BrewRequest,
  type GameState,
  type IngredientKey,
} from './gameStore';

const stockArb = fc.integer({ min: 0, max: 10 });

const stateArb: fc.Arbitrary<GameState> = fc
  .record({
    eyeOfNewt: stockArb,
    coldBrew: stockArb,
    pumpkinAsh: stockArb,
    xp: fc.integer({ min: 0, max: 100000 }),
  })
  .map(({ xp, ...ingredients }) => ({ ...defaultGameState(), xp, ingredients }));

const requestArb: fc.Arbitrary<BrewRequest> = fc.record({
  consume: fc.record(
    { eyeOfNewt: stockArb, coldBrew: stockArb, pumpkinAsh: stockArb },
    { requiredKeys: [] },
  ),
  xpAward: fc.integer({ min: 0, max: 500 }),
});

describe('brewPotion property', () => {
  // Feature: cauldron-page, Property 18: Brewing is all-or-nothing on ingredient stock
  // **Validates: Requirements 13.6, 13.7, 13.10**
  it('Property 18: Brewing is all-or-nothing on ingredient stock', () => {
    fc.assert(
      fc.property(stateArb, requestArb, (state, request) => {
        const before = structuredClone(state);
        const result = brewPotion(state, request);
        const need = (k: IngredientKey) => request.consume[k] ?? 0;
        const sufficient = INGREDIENT_ORDER.every((k) => state.ingredients[k] >= need(k));

        // Input is never mutated.
        expect(state).toEqual(before);

        if (sufficient) {
          expect(result.ok).toBe(true);
          const expectedIngredients = { ...state.ingredients };
          for (const k of INGREDIENT_ORDER) expectedIngredients[k] -= need(k);
          expect(result.state).toEqual({
            ...state,
            ingredients: expectedIngredients,
            xp: state.xp + request.xpAward,
          });
        } else {
          expect(result.ok).toBe(false);
          const missing = result.missingIngredientKey;
          expect(missing).toBeDefined();
          expect(state.ingredients[missing as IngredientKey]).toBeLessThan(need(missing as IngredientKey));
          expect(result.state).toEqual(before);
        }
      }),
      { numRuns: 200 },
    );
  });
});
