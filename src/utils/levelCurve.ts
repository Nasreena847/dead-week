// Pure level curve helpers for the Grimoire dashboard (Req 3.6, 12.4).

export interface LevelProgress {
  level: number;
  rankTitle: string;
  xpIntoLevel: number;
  xpForLevel: number;
  percent: number;
}

/** Rank titles, one per level. Levels past the end keep the last title. */
const RANK_TITLES = [
  'Crypt Keeper In-Training',
  'Gravedigger',
  'Candle Bearer',
  'Spectral Scholar',
  'Hex Apprentice',
  'Warlock',
  'Necromancer',
  'Lich Lord',
  'Archlich',
  'Eternal Reaper',
] as const;

/** XP required to go from level N to level N+1: 2400 + 400*(N-1) for N>=1. */
export function xpRequiredForLevel(level: number): number {
  return 2400 + 400 * (level - 1);
}

/** Spooky rank title for a level (levels below 1 are treated as 1). */
export function rankTitleFor(level: number): string {
  const index = Math.min(Math.max(Math.floor(level), 1), RANK_TITLES.length) - 1;
  return RANK_TITLES[index];
}

/** Roman numeral for a positive integer (e.g. 6 -> "VI"). */
export function toRoman(n: number): string {
  const steps: Array<[number, string]> = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let rest = Math.max(1, Math.floor(n));
  let out = '';
  for (const [value, symbol] of steps) {
    while (rest >= value) {
      out += symbol;
      rest -= value;
    }
  }
  return out;
}

/** Level chip label, e.g. "NECROMANCER VI". */
export function levelChipLabel(level: number): string {
  return `${rankTitleFor(level).toUpperCase()} ${toRoman(level)}`;
}

/** Derive level, rank title, XP into the level, XP required and percent from total XP. */
export function levelProgressFor(totalXp: number): LevelProgress {
  let level = 1;
  // Negative, NaN or infinite input is treated as 0 XP.
  let remaining = Number.isFinite(totalXp) ? Math.max(0, totalXp) : 0;
  let required = xpRequiredForLevel(level);
  while (remaining >= required) {
    remaining -= required;
    level += 1;
    required = xpRequiredForLevel(level);
  }
  return {
    level,
    rankTitle: rankTitleFor(level),
    xpIntoLevel: remaining,
    xpForLevel: required,
    percent: Math.floor((remaining / required) * 100),
  };
}
