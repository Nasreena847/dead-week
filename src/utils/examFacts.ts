/** Mock content: three made-up facts shown in an Exam_Card info panel. Never persisted. */
export interface ExamFacts {
  /** Allowed material, e.g. "Open Grimoire". */
  material: string;
  /** Positive integer minutes. */
  durationMin: number;
  /** Integer 0 to 100: curse impact as a grade weight. */
  weightPercent: number;
}

/** Mock content: fixed list of allowed-material phrases. */
const MATERIALS = ['Open Grimoire', 'Closed Tomes', 'One Cursed Page', 'Candle & Quill Only', 'Spellbook Allowed'] as const;

/** Mock content: fixed list of exam durations in minutes. */
const DURATIONS = [45, 60, 90, 120, 150, 180] as const;

/** Mock content: fixed list of mock exam start times. */
const TIMES = ['09:00 AM', '10:30 AM', '01:00 PM', '02:30 PM', '04:00 PM', '06:00 PM'] as const;

/**
 * Mock content: 32-bit FNV-1a hash (same approach as demoProfile.ts).
 * Deterministic, no Math.random or Date.
 */
function hash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mock content: salted hash so each field varies independently. */
function field(name: string, salt: string): number {
  return hash(`${salt}:${name}`);
}

/** Mock content: facts for a Subject name; same name always yields the same facts. */
export function examFacts(name: string): ExamFacts {
  return {
    material: MATERIALS[field(name, 'material') % MATERIALS.length],
    durationMin: DURATIONS[field(name, 'duration') % DURATIONS.length],
    // 10 to 50 in steps of 5: a plausible grade weight
    weightPercent: 10 + 5 * (field(name, 'weight') % 9),
  };
}

/** Mock content: deterministic "09:00 AM"-style exam time for a Subject name. */
export function examCardMockTime(name: string): string {
  return TIMES[field(name, 'time') % TIMES.length];
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/**
 * Real date (not mock): formats an examDate like "Mon, Dec 15".
 * Uses UTC getters to match the UTC-midnight convention of "YYYY-MM-DD" dates used elsewhere.
 * Returns "" for an unparseable date.
 */
export function examCardDateLabel(examDate: string): string {
  const ms = Date.parse(examDate);
  if (Number.isNaN(ms)) return '';
  const d = new Date(ms);
  return `${WEEKDAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}
