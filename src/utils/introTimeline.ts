export type IntroPhase = 'rise' | 'open' | 'write' | 'wave' | 'fade' | 'done';

/** Ordered intro phases with their durations in milliseconds. */
export const INTRO_PHASES: readonly { phase: Exclude<IntroPhase, 'done'>; ms: number }[] = [
  { phase: 'rise', ms: 1200 },
  { phase: 'open', ms: 1000 },
  { phase: 'write', ms: 2400 },
  { phase: 'wave', ms: 900 },
  { phase: 'fade', ms: 500 },
];

export const INTRO_TOTAL_MS: number = INTRO_PHASES.reduce((sum, p) => sum + p.ms, 0); // 6000

/** Returns the phase active at the given elapsed time. Negative or NaN input counts as 0. */
export function introPhaseAt(elapsedMs: number): IntroPhase {
  const t = Number.isNaN(elapsedMs) ? 0 : Math.max(0, elapsedMs);
  let end = 0;
  for (const { phase, ms } of INTRO_PHASES) {
    end += ms;
    // A phase owns [start, end), so the boundary time belongs to the next phase.
    if (t < end) return phase;
  }
  return 'done';
}
