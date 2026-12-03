// Arcane Feats: pure progress computation from subjects + GameState.
import type { Subject } from '../types';
import { localDateString, type GameState } from './gameStore';

export interface FeatDefinition {
  id: string;
  name: string;
  description: string;
  /** Optional custom label shown instead of the percentage. */
  formatLabel?: (state: GameState) => string;
}

export interface Feat {
  id: string;
  name: string;
  progress: number; // integer 0..100
  unlocked: boolean; // progress === 100
  label?: string;
}

export const FEAT_DEFINITIONS: readonly FeatDefinition[] = [
  { id: 'midnight-necromance', name: 'Midnight Necromance', description: 'Study a topic between 00:00 and 03:59.' },
  { id: 'curse-cleanser', name: 'Curse Cleanser', description: 'Study every topic across all subjects.' },
  {
    id: 'caffeine-lich',
    name: 'Caffeine Lich',
    description: 'Drink 5 brews from the cauldron.',
    formatLabel: (s) => `${Math.min(s.brewsDrunk, 5)}/5 Brews`,
  },
  { id: 'immortal-gpa', name: 'Immortal 4.0 GPA', description: 'Lift every curse to 0 (with at least one subject).' },
  { id: 'first-rites', name: 'First Rites', description: 'Mark your first topic as studied.' },
  { id: 'tomb-raiser', name: 'Tomb Raiser', description: 'Create your first subject.' },
  { id: 'grave-collector', name: 'Grave Collector', description: 'Keep 5 subjects.' },
  { id: 'streak-wraith', name: 'Streak Wraith', description: 'Reach a 7-day streak.' },
  { id: 'century-soul', name: 'Century Soul', description: 'Earn 1000 XP.' },
  { id: 'surge-sorcerer', name: 'Surge Sorcerer', description: 'Toggle Cursed Surge on.' },
  { id: 'cauldron-adept', name: 'Cauldron Adept', description: 'Collect 15 ingredients.' },
  {
    id: 'doomsday-survivor',
    name: 'Doomsday Survivor',
    description: 'Reach an exam day with its curse at 0.',
  },
];

/** Integer percent of value/max, clamped to 0..100. */
function pct(value: number, max: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(100, Math.floor((value / max) * 100));
}

const flag = (b: boolean): number => (b ? 100 : 0);

/**
 * Doomsday Survivor rule (stateless): 100 if any subject's exam date is today
 * or earlier (local date) while its curseLevel is 0, otherwise 0.
 * `now` is injectable for tests.
 */
function doomsdaySurvivor(subjects: Subject[], now: Date): number {
  const today = localDateString(now);
  // ISO YYYY-MM-DD strings compare correctly as text.
  return flag(subjects.some((s) => s.curseLevel === 0 && s.examDate.slice(0, 10) <= today));
}

export function computeFeats(
  subjects: Subject[],
  state: GameState,
  now: Date = new Date(),
): Feat[] {
  const totalTopics = subjects.reduce((n, s) => n + s.topics.length, 0);
  const studiedTopics = subjects.reduce((n, s) => n + s.topics.filter((t) => t.studied).length, 0);

  const progressById: Record<string, number> = {
    'midnight-necromance': flag(state.midnightFeatUnlocked),
    'curse-cleanser': totalTopics === 0 ? 0 : pct(studiedTopics, totalTopics),
    'caffeine-lich': pct(state.brewsDrunk, 5),
    'immortal-gpa': flag(subjects.length >= 1 && subjects.every((s) => s.curseLevel === 0)),
    'first-rites': flag(state.everUnstudiedToStudiedCount >= 1),
    'tomb-raiser': flag(subjects.length >= 1),
    'grave-collector': pct(subjects.length, 5),
    'streak-wraith': pct(state.streak, 7),
    'century-soul': pct(state.xp, 1000),
    'surge-sorcerer': flag(state.everSurgeToggledOn),
    'cauldron-adept': pct(state.ingredientsCollectedTotal, 15),
    'doomsday-survivor': doomsdaySurvivor(subjects, now),
  };

  return FEAT_DEFINITIONS.map((def) => {
    const progress = progressById[def.id] ?? 0;
    const feat: Feat = { id: def.id, name: def.name, progress, unlocked: progress === 100 };
    if (def.formatLabel) feat.label = def.formatLabel(state);
    return feat;
  });
}

/** Feats that went from <100 (or absent) in `prev` to 100 in `next`. */
export function newlyUnlocked(prev: Feat[], next: Feat[]): Feat[] {
  const before = new Map(prev.map((f) => [f.id, f.progress]));
  return next.filter((f) => f.progress === 100 && (before.get(f.id) ?? 0) < 100);
}
