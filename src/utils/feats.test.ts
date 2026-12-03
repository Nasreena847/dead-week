import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import type { Subject } from '../types';
import { defaultGameState, type GameState } from './gameStore';
import { computeFeats, newlyUnlocked, FEAT_DEFINITIONS, type Feat } from './feats';

const NOW = new Date(2025, 9, 20, 12, 0, 0);

function subject(over: Partial<Subject> = {}, studied: boolean[] = []): Subject {
  return {
    id: 's',
    name: 'Necromancy',
    examDate: '2025-12-01',
    topics: studied.map((st, i) => ({ id: `t${i}`, name: `T${i}`, studied: st })),
    curseLevel: 50,
    ...over,
  };
}

function progressOf(id: string, subjects: Subject[], state: GameState): number {
  return computeFeats(subjects, state, NOW).find((f) => f.id === id)!.progress;
}

const st = (over: Partial<GameState>): GameState => ({ ...defaultGameState(), ...over });

describe('computeFeats', () => {
  it('defines 12 feats', () => {
    expect(FEAT_DEFINITIONS).toHaveLength(12);
    expect(computeFeats([], defaultGameState(), NOW)).toHaveLength(12);
  });

  it('all feats are at 0 with no subjects and default state', () => {
    for (const f of computeFeats([], defaultGameState(), NOW)) {
      expect(f.progress).toBe(0);
      expect(f.unlocked).toBe(false);
    }
  });

  it('Midnight Necromance', () => {
    expect(progressOf('midnight-necromance', [], defaultGameState())).toBe(0);
    expect(progressOf('midnight-necromance', [], st({ midnightFeatUnlocked: true }))).toBe(100);
  });

  it('Curse Cleanser tracks studied/total topics', () => {
    expect(progressOf('curse-cleanser', [subject({}, [false, false])], defaultGameState())).toBe(0);
    expect(progressOf('curse-cleanser', [subject({}, [true, false, false])], defaultGameState())).toBe(33);
    expect(progressOf('curse-cleanser', [subject({}, [true, true])], defaultGameState())).toBe(100);
  });

  it('Caffeine Lich progresses with brews and shows "<n>/5 Brews"', () => {
    const labelOf = (s: GameState) =>
      computeFeats([], s, NOW).find((f) => f.id === 'caffeine-lich')!;
    expect(labelOf(st({ brewsDrunk: 0 })).label).toBe('0/5 Brews');
    expect(labelOf(st({ brewsDrunk: 2 })).progress).toBe(40);
    expect(labelOf(st({ brewsDrunk: 2 })).label).toBe('2/5 Brews');
    expect(labelOf(st({ brewsDrunk: 5 })).progress).toBe(100);
    expect(labelOf(st({ brewsDrunk: 9 })).label).toBe('5/5 Brews');
  });

  it('Immortal 4.0 GPA requires at least one subject, all at curse 0', () => {
    expect(progressOf('immortal-gpa', [], defaultGameState())).toBe(0);
    expect(progressOf('immortal-gpa', [subject({ curseLevel: 0 }), subject({ curseLevel: 10 })], defaultGameState())).toBe(0);
    expect(progressOf('immortal-gpa', [subject({ curseLevel: 0 })], defaultGameState())).toBe(100);
  });

  it('First Rites', () => {
    expect(progressOf('first-rites', [], defaultGameState())).toBe(0);
    expect(progressOf('first-rites', [], st({ everUnstudiedToStudiedCount: 1 }))).toBe(100);
  });

  it('Tomb Raiser', () => {
    expect(progressOf('tomb-raiser', [], defaultGameState())).toBe(0);
    expect(progressOf('tomb-raiser', [subject()], defaultGameState())).toBe(100);
  });

  it('Grave Collector', () => {
    const many = (n: number) => Array.from({ length: n }, () => subject());
    expect(progressOf('grave-collector', many(0), defaultGameState())).toBe(0);
    expect(progressOf('grave-collector', many(2), defaultGameState())).toBe(40);
    expect(progressOf('grave-collector', many(5), defaultGameState())).toBe(100);
  });

  it('Streak Wraith', () => {
    expect(progressOf('streak-wraith', [], st({ streak: 0 }))).toBe(0);
    expect(progressOf('streak-wraith', [], st({ streak: 3 }))).toBe(42);
    expect(progressOf('streak-wraith', [], st({ streak: 7 }))).toBe(100);
  });

  it('Century Soul', () => {
    expect(progressOf('century-soul', [], st({ xp: 0 }))).toBe(0);
    expect(progressOf('century-soul', [], st({ xp: 250 }))).toBe(25);
    expect(progressOf('century-soul', [], st({ xp: 5000 }))).toBe(100);
  });

  it('Surge Sorcerer', () => {
    expect(progressOf('surge-sorcerer', [], defaultGameState())).toBe(0);
    expect(progressOf('surge-sorcerer', [], st({ everSurgeToggledOn: true }))).toBe(100);
  });

  it('Cauldron Adept', () => {
    expect(progressOf('cauldron-adept', [], st({ ingredientsCollectedTotal: 0 }))).toBe(0);
    expect(progressOf('cauldron-adept', [], st({ ingredientsCollectedTotal: 3 }))).toBe(20);
    expect(progressOf('cauldron-adept', [], st({ ingredientsCollectedTotal: 15 }))).toBe(100);
  });

  it('Doomsday Survivor needs a past/today exam with curse 0', () => {
    const s = defaultGameState();
    expect(progressOf('doomsday-survivor', [subject({ examDate: '2025-10-20', curseLevel: 10 })], s)).toBe(0);
    expect(progressOf('doomsday-survivor', [subject({ examDate: '2025-12-01', curseLevel: 0 })], s)).toBe(0);
    expect(progressOf('doomsday-survivor', [subject({ examDate: '2025-10-20', curseLevel: 0 })], s)).toBe(100);
  });
});

describe('newlyUnlocked', () => {
  const feat = (id: string, progress: number): Feat => ({
    id,
    name: id,
    progress,
    unlocked: progress === 100,
  });

  it('returns only feats that crossed to 100', () => {
    const prev = [feat('a', 50), feat('b', 100), feat('c', 0)];
    const next = [feat('a', 100), feat('b', 100), feat('c', 20)];
    expect(newlyUnlocked(prev, next).map((f) => f.id)).toEqual(['a']);
  });

  it('treats feats absent from prev as locked', () => {
    expect(newlyUnlocked([], [feat('z', 100)]).map((f) => f.id)).toEqual(['z']);
  });

  it('returns nothing when nothing changed', () => {
    const same = [feat('a', 100), feat('b', 10)];
    expect(newlyUnlocked(same, same)).toEqual([]);
  });
});

// Feature: grimoire-dashboard, Property 14: feat progress is within [0, 100] and feats unlock exactly at 100
describe('Property 14', () => {
  const subjectArb = fc.record({
    id: fc.string(),
    name: fc.string({ minLength: 1 }),
    examDate: fc
      .date({ min: new Date(2020, 0, 1), max: new Date(2030, 0, 1), noInvalidDate: true })
      .map((d) => d.toISOString().slice(0, 10)),
    topics: fc.array(
      fc.record({ id: fc.string(), name: fc.string({ minLength: 1 }), studied: fc.boolean() }),
      { maxLength: 8 },
    ),
    curseLevel: fc.integer({ min: 0, max: 100 }),
  });
  const nat = fc.nat({ max: 5000 });
  const stateArb = fc.record({
    xp: nat,
    streak: nat,
    brewsDrunk: nat,
    midnightFeatUnlocked: fc.boolean(),
    everUnstudiedToStudiedCount: nat,
    everSurgeToggledOn: fc.boolean(),
    ingredientsCollectedTotal: nat,
  });

  it('progress is an integer in [0,100] and unlocked iff 100', () => {
    // **Validates: Requirements 8.3, 8.4, 8.5, 8.6, 8.7**
    fc.assert(
      fc.property(fc.array(subjectArb, { maxLength: 8 }), stateArb, (subjects, over) => {
        const feats = computeFeats(subjects, { ...defaultGameState(), ...over }, NOW);
        expect(feats).toHaveLength(12);
        for (const f of feats) {
          expect(Number.isInteger(f.progress)).toBe(true);
          expect(f.progress).toBeGreaterThanOrEqual(0);
          expect(f.progress).toBeLessThanOrEqual(100);
          expect(f.unlocked).toBe(f.progress === 100);
        }
      }),
      { numRuns: 100 },
    );
  });
});
