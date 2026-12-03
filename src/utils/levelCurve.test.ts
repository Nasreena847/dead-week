import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  xpRequiredForLevel,
  rankTitleFor,
  toRoman,
  levelChipLabel,
  levelProgressFor,
} from './levelCurve';

describe('xpRequiredForLevel', () => {
  it('uses 2400 for level 1 and +400 per level', () => {
    expect(xpRequiredForLevel(1)).toBe(2400);
    expect(xpRequiredForLevel(2)).toBe(2800);
    expect(xpRequiredForLevel(3)).toBe(3200);
  });
});

describe('levelProgressFor boundaries', () => {
  it('starts at level 1 with 0 XP', () => {
    expect(levelProgressFor(0)).toMatchObject({ level: 1, xpIntoLevel: 0, xpForLevel: 2400, percent: 0 });
  });

  it('stays on level 1 at 2399 XP', () => {
    const p = levelProgressFor(2399);
    expect(p.level).toBe(1);
    expect(p.xpIntoLevel).toBe(2399);
    expect(p.percent).toBe(99);
  });

  it('reaches level 2 exactly at 2400 XP', () => {
    expect(levelProgressFor(2400)).toMatchObject({ level: 2, xpIntoLevel: 0, xpForLevel: 2800, percent: 0 });
  });

  it('stays on level 2 at 5199 and reaches level 3 at 5200 (2400 + 2800)', () => {
    expect(levelProgressFor(5199).level).toBe(2);
    expect(levelProgressFor(5200)).toMatchObject({ level: 3, xpIntoLevel: 0, xpForLevel: 3200 });
  });

  it('treats negative and non-finite XP as 0', () => {
    expect(levelProgressFor(-50).level).toBe(1);
    expect(levelProgressFor(NaN).xpIntoLevel).toBe(0);
  });
});

describe('rank titles', () => {
  it('returns distinct titles per level and clamps out-of-range levels', () => {
    expect(rankTitleFor(1)).toBe('Crypt Keeper In-Training');
    expect(rankTitleFor(2)).toBe('Gravedigger');
    expect(rankTitleFor(7)).toBe('Necromancer');
    expect(rankTitleFor(0)).toBe(rankTitleFor(1));
    expect(rankTitleFor(10)).toBe('Eternal Reaper');
    expect(rankTitleFor(99)).toBe('Eternal Reaper');
  });

  it('exposes the title through levelProgressFor', () => {
    expect(levelProgressFor(2400).rankTitle).toBe('Gravedigger');
  });
});

describe('roman numerals and level chip label', () => {
  it('converts numbers to roman numerals', () => {
    expect(toRoman(1)).toBe('I');
    expect(toRoman(4)).toBe('IV');
    expect(toRoman(6)).toBe('VI');
    expect(toRoman(9)).toBe('IX');
    expect(toRoman(14)).toBe('XIV');
  });

  it('builds an uppercase chip label', () => {
    expect(levelChipLabel(7)).toBe('NECROMANCER VII');
    expect(levelChipLabel(1)).toBe('CRYPT KEEPER IN-TRAINING I');
  });
});

describe('levelProgressFor properties', () => {
  // Feature: grimoire-dashboard, Property 2: level progress is always well-formed and monotonic
  // **Validates: Requirements 3.6, 12.4**
  it('Feature: grimoire-dashboard, Property 2: level progress is always well-formed and monotonic', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 5_000_000 }),
        fc.integer({ min: 0, max: 5_000_000 }),
        (x, y) => {
          const a = Math.min(x, y);
          const b = Math.max(x, y);
          const pa = levelProgressFor(a);
          const pb = levelProgressFor(b);
          for (const p of [pa, pb]) {
            expect(p.level).toBeGreaterThanOrEqual(1);
            expect(p.xpIntoLevel).toBeGreaterThanOrEqual(0);
            expect(p.xpIntoLevel).toBeLessThan(p.xpForLevel);
            expect(p.percent).toBeGreaterThanOrEqual(0);
            expect(p.percent).toBeLessThanOrEqual(100);
          }
          expect(pb.level).toBeGreaterThanOrEqual(pa.level);
        },
      ),
      { numRuns: 100 },
    );
  });
});
