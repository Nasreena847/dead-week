// Pure domain helpers for the Cauldron page. No React, no side effects.

// ---- Stability ----

export type StabilityLabel = 'OPTIMAL' | 'STABLE' | 'UNSTABLE' | 'BOILING OVER';

/** Clamps to an integer in [0, 100]. Non-finite input clamps to 0. */
export function clampStability(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

/**
 * Maps stability to its label. Bands (inclusive):
 * 0-39 UNSTABLE, 40-69 STABLE, 70-85 OPTIMAL, 86-100 BOILING OVER.
 */
export function stabilityLabel(stability: number): StabilityLabel {
  const s = clampStability(stability);
  if (s <= 39) return 'UNSTABLE';
  if (s <= 69) return 'STABLE';
  if (s <= 85) return 'OPTIMAL';
  return 'BOILING OVER';
}

/** One decay tick: max(0, stability - 1). */
export function decayStability(stability: number): number {
  return clampStability(stability - 1);
}

/** One stir: min(100, stability + 5). */
export function stirStability(stability: number): number {
  return clampStability(stability + 5);
}

/** Title-cases a label: "BOILING OVER" -> "Boiling over". */
function sentenceCase(label: string): string {
  return label.charAt(0) + label.slice(1).toLowerCase();
}

/** Status badge text, e.g. "74% Optimal". */
export function stabilityBadgeText(stability: number): string {
  const s = clampStability(stability);
  return `${s}% ${sentenceCase(stabilityLabel(s))}`;
}

// ---- Scene ----

export type HeatTone = 'cool' | 'amber' | 'red';

/** Scene palette: below 40 cool, 40-85 amber, above 85 red. */
export function heatToneFor(stability: number): HeatTone {
  const s = clampStability(stability);
  if (s < 40) return 'cool';
  if (s <= 85) return 'amber';
  return 'red';
}

/**
 * Scene intensity multiplier (flame height, bubble rate, splashes).
 * Non-decreasing with stability; above 85 it exceeds the OPTIMAL range.
 */
export function sceneIntensityFor(stability: number): number {
  const tone = heatToneFor(stability);
  if (tone === 'cool') return 0.6;
  if (tone === 'amber') return 1;
  return 1.6;
}

/** State word used in the scene text alternative, following the stability label. */
const SCENE_STATE_WORD: Record<StabilityLabel, string> = {
  OPTIMAL: 'simmering',
  STABLE: 'warming',
  UNSTABLE: 'cooling',
  'BOILING OVER': 'boiling over',
};

/** Text alternative for the scene, e.g. "Cauldron simmering, heat 74%". */
export function sceneCaption(stability: number): string {
  const s = clampStability(stability);
  return `Cauldron ${SCENE_STATE_WORD[stabilityLabel(s)]}, heat ${s}%`;
}

/** Caption under the scene: "Simmering: Needs 2 Catalyst Reagents", singular at 1, ready message at 0. */
export function remainingCaption(emptySlotCount: number): string {
  if (emptySlotCount <= 0) return 'The cauldron is ready to brew';
  const noun = emptySlotCount === 1 ? 'Reagent' : 'Reagents';
  return `Simmering: Needs ${emptySlotCount} Catalyst ${noun}`;
}

// ---- Rune slots ----

/** A slot holds a reagent id, or null when empty. */
export type RuneSlotValue = string | null;

/** Places `reagentId` in the lowest-index empty slot; returns the same array if none is free. */
export function addReagentToSlots(
  slots: readonly RuneSlotValue[],
  reagentId: string,
): RuneSlotValue[] {
  const index = slots.indexOf(null);
  const next = [...slots];
  if (index === -1) return next;
  next[index] = reagentId;
  return next;
}

/** Empties one slot; out-of-range indexes leave slots unchanged. */
export function removeFromSlot(
  slots: readonly RuneSlotValue[],
  index: number,
): RuneSlotValue[] {
  return slots.map((s, i) => (i === index ? null : s));
}

export function purgeSlots(slots: readonly RuneSlotValue[]): RuneSlotValue[] {
  return slots.map(() => null);
}

export function canPurge(slots: readonly RuneSlotValue[]): boolean {
  return slots.some((s) => s !== null);
}

/** Units of `reagentId` already committed to slots. */
export function slotsUsing(slots: readonly RuneSlotValue[], reagentId: string): number {
  return slots.filter((s) => s === reagentId).length;
}

/** Total stock minus units already in slots; never negative. */
export function availableStock(
  totalStock: number,
  slots: readonly RuneSlotValue[],
  reagentId: string,
): number {
  return Math.max(0, totalStock - slotsUsing(slots, reagentId));
}

/** True iff a slot is free AND the reagent has available stock. */
export function canAddReagent(
  totalStock: number,
  slots: readonly RuneSlotValue[],
  reagentId: string,
): boolean {
  return slots.includes(null) && availableStock(totalStock, slots, reagentId) > 0;
}

// ---- Mana / rank ----

/** Mana awarded per brew already drunk. */
export const MANA_PER_BREW = 10;

/** Mana = xp + brewsDrunk * MANA_PER_BREW. Negative inputs count as 0. */
export function manaFor(xp: number, brewsDrunk: number): number {
  return Math.max(0, xp) + Math.max(0, brewsDrunk) * MANA_PER_BREW;
}

export interface Rank {
  number: number;
  title: string;
}

/** Minimum mana for each rank, ascending. Rank 1 starts at 0. */
const RANK_TABLE: readonly (Rank & { minMana: number })[] = [
  { number: 1, title: 'Potion Apprentice', minMana: 0 },
  { number: 2, title: 'Potion Adept', minMana: 100 },
  { number: 3, title: 'Potion Master', minMana: 400 },
  { number: 4, title: 'Potion Archmage', minMana: 1000 },
];

/** Highest rank whose threshold the mana reaches. */
export function rankFor(mana: number): Rank {
  let current = RANK_TABLE[0];
  for (const entry of RANK_TABLE) {
    if (mana >= entry.minMana) current = entry;
  }
  return { number: current.number, title: current.title };
}

// ---- Brewing ----

export interface BrewOutcome {
  ok: boolean;
  reason?: string;
}

/**
 * Brew eligibility. Precedence: slots not full, then stability < 40, then > 85.
 * Enabled only with 3 filled slots and stability in [40, 85].
 */
export function canBrew(filledCount: number, stability: number): BrewOutcome {
  if (filledCount < 3) return { ok: false, reason: 'Fill all 3 rune slots to brew' };
  if (stability < 40) return { ok: false, reason: 'Brew is too unstable. Stir the broth' };
  if (stability > 85) return { ok: false, reason: 'Brew is boiling over. Let it cool' };
  return { ok: true };
}
