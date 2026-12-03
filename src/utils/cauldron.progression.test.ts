import { describe, it, expect } from 'vitest';
import { manaFor, rankFor } from './cauldron';

describe('manaFor', () => {
  it('returns 0 for no xp and no brews, giving rank 1 Potion Apprentice', () => {
    const mana = manaFor(0, 0);
    expect(mana).toBe(0);
    expect(rankFor(mana)).toEqual({ number: 1, title: 'Potion Apprentice' });
  });

  it('computes xp + brewsDrunk * 10', () => {
    expect(manaFor(50, 3)).toBe(80);
    expect(manaFor(0, 7)).toBe(70);
  });

  it('treats negative inputs as 0', () => {
    expect(manaFor(-5, 2)).toBe(20);
    expect(manaFor(10, -3)).toBe(10);
    expect(manaFor(-5, -3)).toBe(0);
  });
});

describe('rankFor thresholds', () => {
  it.each([
    [0, 1],
    [99, 1],
    [100, 2],
    [399, 2],
    [400, 3],
    [999, 3],
    [1000, 4],
  ])('mana %i gives rank %i', (mana, rank) => {
    expect(rankFor(mana).number).toBe(rank);
  });
});

describe('rankFor monotonicity', () => {
  it('rank number never decreases as mana increases', () => {
    let prev = 0;
    for (let mana = 0; mana <= 1500; mana++) {
      const n = rankFor(mana).number;
      expect(n).toBeGreaterThanOrEqual(prev);
      prev = n;
    }
  });
});
