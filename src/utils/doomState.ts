export type DoomState = 'haunted' | 'restless' | 'grim-hazard' | 'critical';

/** Clamp a curse level to an integer in 0..100. Non-finite input becomes 0. */
export function doomPercent(curseLevel: number): number {
  if (!Number.isFinite(curseLevel)) return 0;
  return Math.min(100, Math.max(0, Math.round(curseLevel)));
}

/** Map a doom percent to its state: <50, 50-69, 70-84, 85-100. */
export function doomStateFor(doomPercent: number): DoomState {
  if (doomPercent >= 85) return 'critical';
  if (doomPercent >= 70) return 'grim-hazard';
  if (doomPercent >= 50) return 'restless';
  return 'haunted';
}
