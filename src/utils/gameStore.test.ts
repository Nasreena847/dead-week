import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fc from 'fast-check';
import {
  GRIMOIRE_STORAGE_KEY,
  addXp,
  brewPotion,
  applyStudied,
  applyUnstudied,
  claimDailyRite,
  defaultGameState,
  drinkCauldron,
  loadGameStore,
  localDateString,
  mergeWithDefaults,
  saveGameStore,
  streakFor,
  xpForStudyAction,
  INGREDIENT_ORDER,
  type GameState,
} from './gameStore';

const RUNS = { numRuns: 100 };

// ---------- Generators ----------

const dayArb = fc.integer({ min: 0, max: 20000 }); // days since 2000-01-01
function dateStr(offset: number): string {
  return localDateString(new Date(2000, 0, 1 + offset, 12));
}
const dateStrArb = dayArb.map(dateStr);
const nowArb = fc.tuple(dayArb, fc.integer({ min: 0, max: 23 })).map(
  ([d, h]) => new Date(2000, 0, 1 + d, h, 30),
);
const count = fc.integer({ min: 0, max: 1000 });

const gameStateArb: fc.Arbitrary<GameState> = fc.record({
  xp: count,
  streak: count,
  lastActiveDate: fc.option(dateStrArb, { nil: null }),
  cursedSurge: fc.boolean(),
  ghostLightMode: fc.boolean(),
  ambientSoundOn: fc.boolean(),
  ingredients: fc.record({ eyeOfNewt: count, coldBrew: count, pumpkinAsh: count }),
  ingredientRotation: fc.integer({ min: 0, max: 2 }),
  brewsDrunk: count,
  tranceBonusMinutes: count,
  dailyRiteClaimedDate: fc.option(dateStrArb, { nil: null }),
  midnightFeatUnlocked: fc.boolean(),
  everUnstudiedToStudiedCount: count,
  everSurgeToggledOn: fc.boolean(),
  ingredientsCollectedTotal: count,
});

function ingredientSum(s: GameState): number {
  const i = s.ingredients;
  return i.eyeOfNewt + i.coldBrew + i.pumpkinAsh;
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('gameStore unit tests', () => {
  it('surge XP is 12 and normal XP is 10', () => {
    expect(xpForStudyAction(false)).toBe(10);
    expect(xpForStudyAction(true)).toBe(12);
  });

  it('streak boundaries: same day, next day, two days later', () => {
    expect(streakFor('2025-10-30', '2025-10-30', 4)).toBe(4);
    expect(streakFor('2025-10-30', '2025-10-31', 4)).toBe(5);
    expect(streakFor('2025-10-30', '2025-11-01', 4)).toBe(1);
    expect(streakFor(null, '2025-10-30', 0)).toBe(1);
    // Same date with streak 0 still counts as a streak of 1
    expect(streakFor('2025-10-30', '2025-10-30', 0)).toBe(1);
  });

  it('rotates Eye of Newt, Cold Brew, Pumpkin Ash, then repeats', () => {
    let s = defaultGameState();
    const now = new Date(2025, 9, 30, 12);
    for (let i = 0; i < 4; i++) s = applyStudied(s, now);
    expect(s.ingredients).toEqual({ eyeOfNewt: 2, coldBrew: 1, pumpkinAsh: 1 });
    expect(s.ingredientRotation).toBe(1);
  });

  it('same-day daily rite is a no-op the second time', () => {
    const now = new Date(2025, 9, 30, 9);
    const once = claimDailyRite(defaultGameState(), now);
    expect(once.xp).toBe(50);
    expect(claimDailyRite(once, new Date(2025, 9, 30, 23))).toEqual(once);
  });

  it('brew with a zero ingredient is a no-op', () => {
    const s = { ...defaultGameState(), ingredients: { eyeOfNewt: 3, coldBrew: 0, pumpkinAsh: 3 } };
    expect(drinkCauldron(s)).toEqual(s);
  });

  it('save failure returns an error string and does not throw', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    let result: string | null = null;
    expect(() => {
      result = saveGameStore(defaultGameState());
    }).not.toThrow();
    expect(typeof result).toBe('string');
  });

  it('never reads or writes the subjects key', () => {
    const get = vi.spyOn(Storage.prototype, 'getItem');
    const set = vi.spyOn(Storage.prototype, 'setItem');
    saveGameStore(defaultGameState());
    loadGameStore();
    const keys = [...get.mock.calls, ...set.mock.calls].map((c) => c[0]);
    expect(keys).toContain(GRIMOIRE_STORAGE_KEY);
    expect(keys).not.toContain('dead-week:subjects');
  });
});

describe('gameStore properties', () => {
  it('Feature: grimoire-dashboard, Property 3: claiming the daily rite is idempotent per local day', () => {
    // **Validates: Requirements 3.7, 3.8**
    fc.assert(
      fc.property(gameStateArb, nowArb, (state, now) => {
        const today = localDateString(now);
        const once = claimDailyRite(state, now);
        const twice = claimDailyRite(once, now);
        expect(twice).toEqual(once);
        expect(once.dailyRiteClaimedDate).toBe(today);
        const expectedXp = state.dailyRiteClaimedDate === today ? state.xp : state.xp + 50;
        expect(once.xp).toBe(expectedXp);
      }),
      RUNS,
    );
  });

  it('Feature: grimoire-dashboard, Property 4: studying grants surge-adjusted xp, unstudying is a no-op', () => {
    // **Validates: Requirements 12.1, 12.3**
    fc.assert(
      fc.property(gameStateArb, nowArb, (state, now) => {
        expect(applyStudied(state, now).xp).toBe(state.xp + xpForStudyAction(state.cursedSurge));
        const un = applyUnstudied(state);
        expect(un.xp).toBe(state.xp);
        expect(un).toEqual(state);
      }),
      RUNS,
    );
  });

  it('Feature: grimoire-dashboard, Property 5: streak transitions follow the day-difference rule', () => {
    // **Validates: Requirements 12.5, 12.6, 12.7**
    fc.assert(
      fc.property(
        dayArb,
        fc.integer({ min: 0, max: 400 }),
        fc.integer({ min: 1, max: 1000 }),
        (base, gap, streak) => {
          const last = dateStr(base);
          const today = dateStr(base + gap);
          const r = streakFor(last, today, streak);
          if (gap === 0) expect(r).toBe(streak);
          else if (gap === 1) expect(r).toBe(streak + 1);
          else expect(r).toBe(1);
          expect(streakFor(null, today, streak)).toBe(1);
        },
      ),
      RUNS,
    );
  });

  it('Feature: grimoire-dashboard, Property 6: gamestate round-trip through localstorage preserves values', () => {
    // **Validates: Requirements 12.8**
    fc.assert(
      fc.property(gameStateArb, (state) => {
        expect(saveGameStore(state)).toBeNull();
        expect(loadGameStore()).toEqual(state);
      }),
      RUNS,
    );
  });

  it('Feature: grimoire-dashboard, Property 7: malformed stored data falls back to defaults without throwing', () => {
    // **Validates: Requirements 12.9**
    const check = (s: GameState) => {
      expect(Number.isFinite(s.xp)).toBe(true);
      expect(Number.isInteger(s.streak)).toBe(true);
      expect(s.lastActiveDate === null || typeof s.lastActiveDate === 'string').toBe(true);
      expect(typeof s.cursedSurge).toBe('boolean');
      expect(typeof s.ghostLightMode).toBe('boolean');
      expect(typeof s.ambientSoundOn).toBe('boolean');
      expect(typeof s.midnightFeatUnlocked).toBe('boolean');
      expect(typeof s.everSurgeToggledOn).toBe('boolean');
      expect([0, 1, 2]).toContain(s.ingredientRotation);
      for (const k of INGREDIENT_ORDER) expect(Number.isInteger(s.ingredients[k])).toBe(true);
      expect(s.ingredients.eyeOfNewt).toBeGreaterThanOrEqual(0);
    };
    fc.assert(
      fc.property(fc.jsonValue(), (value) => {
        localStorage.setItem(GRIMOIRE_STORAGE_KEY, JSON.stringify(value));
        check(loadGameStore());
        check(mergeWithDefaults(value));
      }),
      RUNS,
    );
    fc.assert(
      fc.property(fc.string(), (raw) => {
        localStorage.setItem(GRIMOIRE_STORAGE_KEY, raw);
        check(loadGameStore());
      }),
      RUNS,
    );
  });

  it('Feature: grimoire-dashboard, Property 8: cauldron ingredients rotate round-robin and only change on studying', () => {
    // **Validates: Requirements 7.2, 7.5**
    fc.assert(
      fc.property(
        gameStateArb,
        fc.array(fc.boolean(), { maxLength: 30 }),
        nowArb,
        (start, actions, now) => {
          let s = start;
          for (const study of actions) {
            const before = s;
            s = study ? applyStudied(s, now) : applyUnstudied(s);
            if (study) {
              const expectedKey = INGREDIENT_ORDER[before.ingredientRotation];
              expect(ingredientSum(s)).toBe(ingredientSum(before) + 1);
              expect(s.ingredients[expectedKey]).toBe(before.ingredients[expectedKey] + 1);
              expect(s.ingredientRotation).toBe((before.ingredientRotation + 1) % 3);
            } else {
              expect(s.ingredients).toEqual(before.ingredients);
            }
          }
        },
      ),
      RUNS,
    );
  });

  it('Feature: grimoire-dashboard, Property 9: drinking the cauldron requires and consumes all three ingredients atomically', () => {
    // **Validates: Requirements 7.3, 7.4**
    fc.assert(
      fc.property(gameStateArb, (state) => {
        const after = drinkCauldron(state);
        const i = state.ingredients;
        if (i.eyeOfNewt >= 1 && i.coldBrew >= 1 && i.pumpkinAsh >= 1) {
          expect(after.ingredients).toEqual({
            eyeOfNewt: i.eyeOfNewt - 1,
            coldBrew: i.coldBrew - 1,
            pumpkinAsh: i.pumpkinAsh - 1,
          });
          expect(after.brewsDrunk).toBe(state.brewsDrunk + 1);
        } else {
          expect(after).toEqual(state);
        }
      }),
      RUNS,
    );
  });
});

describe('addXp (unit)', () => {
  // Validates: Requirements 16.1, 16.5
  it('leaves state unchanged for zero, negative, NaN and infinite amounts', () => {
    const state = { ...defaultGameState(), xp: 40 };
    for (const amount of [0, -5, NaN, Infinity, -Infinity]) {
      expect(addXp(state, amount)).toEqual(state);
    }
  });

  it('adds a positive amount to xp only', () => {
    const state = { ...defaultGameState(), xp: 40, brewsDrunk: 2 };
    const next = addXp(state, 15);
    expect(next.xp).toBe(55);
    expect({ ...next, xp: 0 }).toEqual({ ...state, xp: 0 });
  });
});

describe('brewPotion (unit)', () => {
  // Validates: Requirements 13.8, 13.10, 13.12
  const stocked = (): GameState => ({
    ...defaultGameState(),
    xp: 10,
    brewsDrunk: 3,
    tranceBonusMinutes: 20,
    ingredients: { eyeOfNewt: 2, coldBrew: 1, pumpkinAsh: 0 },
  });

  it('succeeds at the exact stock boundary, consuming ingredients and awarding XP', () => {
    const state = stocked();
    const result = brewPotion(state, { consume: { eyeOfNewt: 2, coldBrew: 1 }, xpAward: 30 });
    expect(result.ok).toBe(true);
    expect(result.missingIngredientKey).toBeUndefined();
    expect(result.state.ingredients).toEqual({ eyeOfNewt: 0, coldBrew: 0, pumpkinAsh: 0 });
    expect(result.state.xp).toBe(40);
  });

  it('reports the missing ingredient and leaves state untouched when stock is short', () => {
    const state = stocked();
    const before = structuredClone(state);
    const result = brewPotion(state, {
      consume: { eyeOfNewt: 1, pumpkinAsh: 1 },
      xpAward: 30,
    });
    expect(result.ok).toBe(false);
    expect(result.missingIngredientKey).toBe('pumpkinAsh');
    expect(result.state).toEqual(before);
    expect(state).toEqual(before);
  });

  it('does not change brewsDrunk, tranceBonusMinutes, or the state shape on success', () => {
    const state = stocked();
    const result = brewPotion(state, { consume: { eyeOfNewt: 1 }, xpAward: 5 });
    expect(result.ok).toBe(true);
    expect(result.state.brewsDrunk).toBe(3);
    expect(result.state.tranceBonusMinutes).toBe(20);
    expect(Object.keys(result.state).sort()).toEqual(Object.keys(state).sort());
  });

  it('does not change brewsDrunk or tranceBonusMinutes on failure', () => {
    const state = stocked();
    const result = brewPotion(state, { consume: { pumpkinAsh: 1 }, xpAward: 5 });
    expect(result.ok).toBe(false);
    expect(result.state.brewsDrunk).toBe(3);
    expect(result.state.tranceBonusMinutes).toBe(20);
  });
});
