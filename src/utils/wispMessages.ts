// All Wisp text lives here. Components and hooks must import from this module.

export const WISP_LABEL = 'Wisp the ghost';

export const GREETING_EMPTY = "It's quiet here... add a subject to begin.";

/** Greeting shown on load. Wording is fixed by the spec ("N souls await"). */
export function greetingFor(soulCount: number): string {
  if (soulCount <= 0) return GREETING_EMPTY;
  return `Welcome back... ${soulCount} souls await.`;
}

/** Shown when the highest curse rises above the worried threshold. */
export const WORRIED_LINES: readonly string[] = [
  'The exam is close!',
  'Something wicked is rising...',
  'The curse grows stronger!',
];

/** Shown when a subject becomes fully studied. */
export const HAPPY_LINES: readonly string[] = [
  'The curse is lifted!',
  'Another soul set free!',
  'Wonderful! Rest easy now.',
];

/** Shown when a topic is checked. */
export const CHECKED_LINE = '+10';

/** Shown when Wisp is clicked. Exactly 8 lines. */
export const CLICK_LINES: readonly string[] = [
  'Boo! Did I scare you?',
  'Hee hee, that tickles!',
  'Keep studying... I believe in you.',
  'Ooooh, hello there!',
  'Floating is my favorite hobby.',
  'The graveyard is cozy tonight.',
  'Psst... take a little break soon.',
  'I am a very friendly ghost.',
];

/**
 * Picks a random line. The index is clamped so an rng() of exactly 1
 * cannot go out of range.
 */
export function pickLine(
  lines: readonly string[],
  rng: () => number = Math.random,
): string {
  const index = Math.min(Math.floor(rng() * lines.length), lines.length - 1);
  return lines[index];
}
