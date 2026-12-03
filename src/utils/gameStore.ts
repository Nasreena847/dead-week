// Gamification state for the Grimoire dashboard.
// Persisted under its own key; never reads or writes "dead-week:subjects".

export const GRIMOIRE_STORAGE_KEY = 'dead-week:grimoire';

export const DAILY_RITE_XP = 50;
export const POMODORO_XP = 25;
export const TRANCE_MINUTES_PER_BREW = 10;

export const INGREDIENT_ORDER = ['eyeOfNewt', 'coldBrew', 'pumpkinAsh'] as const;
export type IngredientKey = (typeof INGREDIENT_ORDER)[number];

export interface Ingredients {
  eyeOfNewt: number;
  coldBrew: number;
  pumpkinAsh: number;
}

export interface GameState {
  xp: number;
  streak: number;
  lastActiveDate: string | null; // YYYY-MM-DD, local
  cursedSurge: boolean;
  ghostLightMode: boolean;
  ambientSoundOn: boolean;
  ingredients: Ingredients;
  ingredientRotation: number;
  brewsDrunk: number;
  tranceBonusMinutes: number;
  dailyRiteClaimedDate: string | null;
  midnightFeatUnlocked: boolean;
  everUnstudiedToStudiedCount: number;
  everSurgeToggledOn: boolean;
  ingredientsCollectedTotal: number;
}

export function defaultGameState(): GameState {
  return {
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    cursedSurge: false,
    ghostLightMode: false,
    ambientSoundOn: false,
    ingredients: { eyeOfNewt: 0, coldBrew: 0, pumpkinAsh: 0 },
    ingredientRotation: 0,
    brewsDrunk: 0,
    tranceBonusMinutes: 0,
    dailyRiteClaimedDate: null,
    midnightFeatUnlocked: false,
    everUnstudiedToStudiedCount: 0,
    everSurgeToggledOn: false,
    ingredientsCollectedTotal: 0,
  };
}

// ---------- Date helpers ----------

/** Local calendar date as YYYY-MM-DD. */
export function localDateString(d: Date): string {
  const y = String(d.getFullYear()).padStart(4, '0');
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Whole days from `from` to `to` (both YYYY-MM-DD). Uses UTC so DST cannot skew the result. */
export function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  const a = Date.UTC(fy, fm - 1, fd);
  const b = Date.UTC(ty, tm - 1, td);
  return Math.round((b - a) / 86_400_000);
}

// ---------- Pure helpers ----------

/** Base 10 XP per studied topic; x1.25 rounded down while Cursed Surge is on. */
export function xpForStudyAction(cursedSurge: boolean): number {
  return cursedSurge ? Math.floor(10 * 1.25) : 10;
}

/** Streak transition driven by the day difference since the last active date. */
export function streakFor(
  lastActiveDate: string | null,
  today: string,
  currentStreak: number,
): number {
  if (lastActiveDate === null) return 1;
  const diff = daysBetween(lastActiveDate, today);
  if (diff === 0) return Math.max(currentStreak, 1);
  if (diff === 1) return currentStreak + 1;
  return 1; // gap, or clock skew
}

/** Round-robin ingredient choice. */
export function nextIngredient(rotationIndex: number): { key: IngredientKey; nextIndex: number } {
  const idx = ((Math.trunc(rotationIndex) % 3) + 3) % 3;
  return { key: INGREDIENT_ORDER[idx], nextIndex: (idx + 1) % 3 };
}

// ---------- Persistence ----------

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;
}
function int(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : fallback;
}
function bool(v: unknown, fallback: boolean): boolean {
  return typeof v === 'boolean' ? v : fallback;
}
function dateOrNull(v: unknown, fallback: string | null): string | null {
  if (v === null) return null;
  return typeof v === 'string' && DATE_RE.test(v) ? v : fallback;
}

/** Validates each field on its own, substituting defaults for bad ones. Never throws. */
export function mergeWithDefaults(
  parsed: unknown,
  defaults: GameState = defaultGameState(),
): GameState {
  try {
    if (!isObject(parsed)) return defaults;
    const ing = isObject(parsed.ingredients) ? parsed.ingredients : {};
    return {
      xp: num(parsed.xp, defaults.xp),
      streak: int(parsed.streak, defaults.streak),
      lastActiveDate: dateOrNull(parsed.lastActiveDate, defaults.lastActiveDate),
      cursedSurge: bool(parsed.cursedSurge, defaults.cursedSurge),
      ghostLightMode: bool(parsed.ghostLightMode, defaults.ghostLightMode),
      ambientSoundOn: bool(parsed.ambientSoundOn, defaults.ambientSoundOn),
      ingredients: {
        eyeOfNewt: int(ing.eyeOfNewt, defaults.ingredients.eyeOfNewt),
        coldBrew: int(ing.coldBrew, defaults.ingredients.coldBrew),
        pumpkinAsh: int(ing.pumpkinAsh, defaults.ingredients.pumpkinAsh),
      },
      ingredientRotation: int(parsed.ingredientRotation, defaults.ingredientRotation) % 3,
      brewsDrunk: int(parsed.brewsDrunk, defaults.brewsDrunk),
      tranceBonusMinutes: int(parsed.tranceBonusMinutes, defaults.tranceBonusMinutes),
      dailyRiteClaimedDate: dateOrNull(parsed.dailyRiteClaimedDate, defaults.dailyRiteClaimedDate),
      midnightFeatUnlocked: bool(parsed.midnightFeatUnlocked, defaults.midnightFeatUnlocked),
      everUnstudiedToStudiedCount: int(
        parsed.everUnstudiedToStudiedCount,
        defaults.everUnstudiedToStudiedCount,
      ),
      everSurgeToggledOn: bool(parsed.everSurgeToggledOn, defaults.everSurgeToggledOn),
      ingredientsCollectedTotal: int(
        parsed.ingredientsCollectedTotal,
        defaults.ingredientsCollectedTotal,
      ),
    };
  } catch {
    return defaults;
  }
}

export function loadGameStore(): GameState {
  const defaults = defaultGameState();
  try {
    const raw = localStorage.getItem(GRIMOIRE_STORAGE_KEY);
    if (raw === null) return defaults;
    return mergeWithDefaults(JSON.parse(raw), defaults);
  } catch {
    return defaults;
  }
}

/** Returns an error message on failure, or null on success. */
export function saveGameStore(state: GameState): string | null {
  try {
    localStorage.setItem(GRIMOIRE_STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return 'Could not save progress. Changes may be lost after refresh.';
  }
}

// ---------- Pure transitions ----------

/** A topic went from unstudied to studied at `now`. */
export function applyStudied(state: GameState, now: Date): GameState {
  const today = localDateString(now);
  const { key, nextIndex } = nextIngredient(state.ingredientRotation);
  return {
    ...state,
    xp: state.xp + xpForStudyAction(state.cursedSurge),
    streak: streakFor(state.lastActiveDate, today, state.streak),
    lastActiveDate: today,
    ingredients: { ...state.ingredients, [key]: state.ingredients[key] + 1 },
    ingredientRotation: nextIndex,
    ingredientsCollectedTotal: state.ingredientsCollectedTotal + 1,
    everUnstudiedToStudiedCount: state.everUnstudiedToStudiedCount + 1,
    // Midnight Necromance: studied between 00:00 and 03:59 local time
    midnightFeatUnlocked: state.midnightFeatUnlocked || now.getHours() < 4,
  };
}

/** Unstudying changes nothing: no XP loss, no ingredient change. */
export function applyUnstudied(state: GameState): GameState {
  return state;
}

/** +50 XP once per local date. */
export function claimDailyRite(state: GameState, now: Date): GameState {
  const today = localDateString(now);
  if (state.dailyRiteClaimedDate === today) return state;
  return { ...state, xp: state.xp + DAILY_RITE_XP, dailyRiteClaimedDate: today };
}

/** Consumes one of each ingredient; no-op unless all three are available. */
export function drinkCauldron(state: GameState): GameState {
  const { eyeOfNewt, coldBrew, pumpkinAsh } = state.ingredients;
  if (eyeOfNewt < 1 || coldBrew < 1 || pumpkinAsh < 1) return state;
  return {
    ...state,
    ingredients: {
      eyeOfNewt: eyeOfNewt - 1,
      coldBrew: coldBrew - 1,
      pumpkinAsh: pumpkinAsh - 1,
    },
    tranceBonusMinutes: state.tranceBonusMinutes + TRANCE_MINUTES_PER_BREW,
    brewsDrunk: state.brewsDrunk + 1,
  };
}

export function addPomodoroXp(state: GameState): GameState {
  return { ...state, xp: state.xp + POMODORO_XP };
}

/** Clears the trance bonus (the caller reads the minutes first). */
export function consumeTranceBonus(state: GameState): GameState {
  if (state.tranceBonusMinutes === 0) return state;
  return { ...state, tranceBonusMinutes: 0 };
}

export function toggleCursedSurge(state: GameState): GameState {
  const next = !state.cursedSurge;
  return {
    ...state,
    cursedSurge: next,
    everSurgeToggledOn: state.everSurgeToggledOn || next,
  };
}

export function toggleGhostLight(state: GameState): GameState {
  return { ...state, ghostLightMode: !state.ghostLightMode };
}

export function toggleAmbientSound(state: GameState): GameState {
  return { ...state, ambientSoundOn: !state.ambientSoundOn };
}

// ---------- Cauldron page transitions ----------

/** Generic XP grant. Zero, negative, or non-finite amounts change nothing. */
export function addXp(state: GameState, amount: number): GameState {
  if (!Number.isFinite(amount) || amount <= 0) return state;
  return { ...state, xp: state.xp + amount };
}

export interface BrewRequest {
  /** ingredientKey -> units to consume, one per Real_Reagent slot. */
  consume: Partial<Record<IngredientKey, number>>;
  xpAward: number;
}

export interface BrewResult {
  state: GameState;
  ok: boolean;
  missingIngredientKey?: IngredientKey; // set when ok is false
}

/**
 * Atomically consumes ingredients and awards XP, or does neither.
 * All-or-nothing: on insufficient stock the original state is returned untouched.
 */
export function brewPotion(state: GameState, request: BrewRequest): BrewResult {
  const entries = (Object.entries(request.consume) as [IngredientKey, number | undefined][])
    .filter(([, units]) => typeof units === 'number' && units > 0) as [IngredientKey, number][];

  // Check every ingredient first so nothing is applied partially.
  for (const [key, units] of entries) {
    if (state.ingredients[key] < units) {
      return { state, ok: false, missingIngredientKey: key };
    }
  }
  const ingredients = { ...state.ingredients };
  for (const [key, units] of entries) {
    ingredients[key] -= units;
  }
  return {
    state: addXp({ ...state, ingredients }, request.xpAward),
    ok: true,
  };
}
