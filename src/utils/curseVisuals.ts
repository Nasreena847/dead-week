import type { TombstoneState } from '../types';
import { getTombstoneState } from './getTombstoneState';

export interface CurseEffects {
  glow: true;
  flicker: boolean;
  cracks: boolean;
  aura: boolean;
}

/** Visual intensity 0..1; non-decreasing in the curse level (clamped to 0..100). */
export function intensityFor(level: number): number {
  if (!Number.isFinite(level)) return 0;
  return Math.min(100, Math.max(0, level)) / 100;
}

/** Effects per state; every state glows, other effects replace each other by state. */
export function effectsFor(state: TombstoneState): CurseEffects {
  return {
    glow: true,
    flicker: state === 'flickering',
    cracks: state === 'cracked' || state === 'haunted',
    aura: state === 'haunted',
  };
}

/** Effects for a curse level, deriving the state with getTombstoneState. */
export function effectsForLevel(level: number): CurseEffects {
  return effectsFor(getTombstoneState(level));
}

/** A distinct icon per state. */
export const STATE_ICON: Record<TombstoneState, string> = {
  calm: '☾',
  flickering: '🕯',
  cracked: '⚡',
  haunted: '☠',
};
