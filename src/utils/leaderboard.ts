import type { LeaderboardEntry } from './covenData';

export interface RankedRow extends LeaderboardEntry {
  rank: number;
  /** Width of the XP bar, 0 to 100. */
  barPercent: number;
}

/** Replaces the player's XP with the real value, sorts desc (player wins ties) and ranks 1..n. */
export function rankLeaderboard(entries: readonly LeaderboardEntry[], playerXp: number): RankedRow[] {
  const adjusted = entries.map((e) => (e.isPlayer ? { ...e, xp: playerXp } : e));
  const sorted = adjusted
    .map((e, i) => ({ e, i }))
    .sort((a, b) => b.e.xp - a.e.xp || Number(!!b.e.isPlayer) - Number(!!a.e.isPlayer) || a.i - b.i)
    .map(({ e }) => e);
  const max = sorted.reduce((m, e) => Math.max(m, e.xp), 0);
  return sorted.map((e, i) => ({
    ...e,
    rank: i + 1,
    barPercent: max > 0 ? Math.min(100, Math.max(0, Math.round((e.xp / max) * 100))) : 0,
  }));
}
