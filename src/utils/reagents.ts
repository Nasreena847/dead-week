import type { IngredientKey } from './gameStore';

export interface Reagent {
  id: string;
  name: string;
  effect: string;
  kind: 'real' | 'demo';
  /** Present only for kind: 'real'; the Game_Store ingredient that backs the stock. */
  ingredientKey?: IngredientKey;
}

export const REAGENTS: readonly Reagent[] = [
  { id: 'eyeOfNewt', name: 'Eye of Newt', effect: 'Test comprehension +15 Focus', kind: 'real', ingredientKey: 'eyeOfNewt' },
  { id: 'coldBrew', name: 'Cold Brew Crypt', effect: 'Graveyard eye-opener +25 Alert', kind: 'real', ingredientKey: 'coldBrew' },
  { id: 'spiderSilk', name: 'Spider Silk Yarn', effect: 'Thesis outline logic +10 Caliber', kind: 'demo' },
  { id: 'pumpkinAsh', name: 'Pumpkin Ember', effect: 'Purges procrastination +20 Cleanse', kind: 'real', ingredientKey: 'pumpkinAsh' },
  { id: 'toadstoolSpore', name: 'Toadstool Spore', effect: 'Anchors formulas +15 Memory', kind: 'demo' },
  { id: 'batWing', name: 'Bat Wing Shavings', effect: 'Midnight cram fuel +30 Stamina', kind: 'demo' },
];

// MOCK DATA: demo reagents have a fixed, local-only starting stock.
// It is never persisted and does not come from the Game_Store.
export const DEMO_REAGENT_INITIAL_STOCK = 4;
