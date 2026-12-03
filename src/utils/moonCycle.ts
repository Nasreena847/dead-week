// MOCK content: the moon phases and day themes below are decorative and are not
// astronomically accurate. They are a deterministic cycle keyed on the UTC day.

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const MOON_PHASES = [
  'New Moon',
  'Waxing Crescent',
  'First Quarter',
  'Waxing Gibbous',
  'Full Moon',
  'Waning Gibbous',
  'Last Quarter',
  'Waning Crescent',
] as const;

// MOCK: day theme titles with their matching study vigil labels.
export const DAY_THEMES: ReadonlyArray<{ title: string; vigilLabel: string }> = [
  { title: 'Crypt Cramming', vigilLabel: 'Study Vigil' },
  { title: 'Midnight Review', vigilLabel: 'Candlelit Review' },
  { title: 'Spectral Silence', vigilLabel: 'Silent Vigil' },
  { title: 'Grimoire Grind', vigilLabel: 'Deep Focus' },
  { title: 'Ghostly Recall', vigilLabel: 'Recall Ritual' },
  { title: 'Raven Rest', vigilLabel: 'Rest & Recover' },
  { title: 'Tomb Triage', vigilLabel: 'Weak-Spot Hunt' },
];

/** UTC day number since the epoch; always a non-negative-safe integer index source. */
function utcDayIndex(date: Date): number {
  const t = date.getTime();
  if (Number.isNaN(t)) return 0;
  return Math.floor(t / MS_PER_DAY);
}

/** Positive modulo so dates before 1970 still map into range. */
function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** Mock moon phase name for the date's UTC day. Deterministic. */
export function moonPhase(date: Date): string {
  return MOON_PHASES[mod(utcDayIndex(date), MOON_PHASES.length)];
}

/** Mock theme title and study vigil label for the date's UTC day. Deterministic. */
export function dayTheme(date: Date): { title: string; vigilLabel: string } {
  const theme = DAY_THEMES[mod(utcDayIndex(date), DAY_THEMES.length)];
  return { title: theme.title, vigilLabel: theme.vigilLabel };
}
