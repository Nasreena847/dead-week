/** Demo data: deterministic mock profile for a Subject, derived only from its name. Never persisted. */
export interface DemoProfile {
  professor: string;
  courseCode: string;
  /** Banner hue, integer 0 to 359. */
  hue: number;
  /** Integer 1 to 99. */
  flashcardCount: number;
  /** Integer 1 to 99. */
  noteCount: number;
}

/** Demo data: fixed list of mock professor surnames. */
const DEMO_SURNAMES = ['Vane', 'Grimshaw', 'Mortimer', 'Blackwood', 'Thorne', 'Ravenscroft', 'Hollow', 'Nightingale'] as const;

/** Demo data: fixed list of mock professor creature titles. */
const DEMO_CREATURES = ['Arch-Lion', 'Lich', 'Wraith', 'Necromancer', 'Banshee', 'Gorgon', 'Revenant', 'Warlock'] as const;

/** Demo data: filler letters used when a name has fewer than 4 ASCII letters. */
const DEMO_CODE_FILLER = 'DEAD';

/**
 * Demo data: 32-bit FNV-1a hash of a string. Deterministic, no Math.random or Date.
 * Math.imul keeps the multiply within 32 bits; >>> 0 makes the result unsigned.
 */
function demoHash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Demo data: independent hash for a salted field so fields are not all correlated. */
function demoField(name: string, salt: string): number {
  return demoHash(`${salt}:${name}`);
}

/** Demo data: course code like "CHEM 304": first 4 letters of the name (padded) plus a hashed 3-digit number 100 to 499. */
function demoCourseCode(name: string): string {
  const letters = (name.match(/[A-Za-z]/g) ?? []).join('').toUpperCase();
  const prefix = (letters + DEMO_CODE_FILLER).slice(0, 4);
  const number = 100 + (demoField(name, 'code') % 400);
  return `${prefix} ${number}`;
}

/** Demo data: builds the mock profile for a Subject name; same name always yields the same profile. */
export function demoProfile(name: string): DemoProfile {
  const surname = DEMO_SURNAMES[demoField(name, 'surname') % DEMO_SURNAMES.length];
  const creature = DEMO_CREATURES[demoField(name, 'creature') % DEMO_CREATURES.length];
  return {
    professor: `Prof. ${surname} (${creature})`,
    courseCode: demoCourseCode(name),
    hue: demoField(name, 'hue') % 360,
    flashcardCount: 1 + (demoField(name, 'flashcards') % 99),
    noteCount: 1 + (demoField(name, 'notes') % 99),
  };
}
