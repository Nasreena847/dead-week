import type { Ghost, GhostId } from './covenData';

/**
 * Picks a buddy. With 2+ ghosts the current buddy is excluded.
 * `rand` is injected (expected in [0, 1)); out-of-range or NaN values are clamped.
 */
export function pickBuddy(ghosts: readonly Ghost[], currentId: GhostId | null, rand: () => number): Ghost {
  const others = ghosts.length > 1 ? ghosts.filter((g) => g.id !== currentId) : ghosts;
  const raw = rand();
  const r = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.999999999) : 0;
  return others[Math.floor(r * others.length)];
}
