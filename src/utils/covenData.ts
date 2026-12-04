// Coven Study Hub data. Everything in this file is mock content, except where noted.

export type RoomId = 'catacomb' | 'calculus' | 'alchemy' | 'organ';
export type GhostId = 'betty' | 'pete' | 'sam' | 'phil';

export interface RoomTimerSpec {
  label: string;
  /** Seconds shown when the page mounts. */
  startSeconds: number;
  /** Length of one cycle; the timer wraps to cycleSeconds - 1 after 00:00. */
  cycleSeconds: number;
}

export interface Room {
  id: RoomId;
  title: string;
  description: string;
  baseGhosts: number;
  tags: [string, string];
  timer: RoomTimerSpec;
  scene: RoomId;
}

export interface Ghost {
  id: GhostId;
  name: string;
  minutesLeft: number;
  activity: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  xp: number;
  isPlayer?: boolean;
}

// MOCK: starting collective karma when no saved state exists.
export const BASE_KARMA = 1280;
export const WHISPER_KARMA = 5;

// MOCK: base ghost count shown in the group trance card.
export const BASE_TRANCE_GHOSTS = 68;
export const TRANCE_SECONDS = 1500;
export const DEFAULT_TRANCE_TITLE = 'Midnight Trance Coven';

// MOCK: the four haunted study rooms and their live counts and timers.
export const ROOMS: readonly Room[] = [
  {
    id: 'catacomb',
    title: 'Catacomb Silent Vigil',
    description: 'Total silence among the bones. No chatter, only the scratch of quills.',
    baseGhosts: 28,
    tags: ['Silent', 'Focus'],
    timer: { label: 'Focus', startSeconds: 18 * 60 + 40, cycleSeconds: 1500 },
    scene: 'catacomb',
  },
  {
    id: 'calculus',
    title: 'Necro-Calculus Cramming',
    description: 'Raise the dead equations. Fast sprints for proofs, limits and problem sets.',
    baseGhosts: 14,
    tags: ['STEM', 'Sprint'],
    timer: { label: 'Sprint', startSeconds: 22 * 60 + 15, cycleSeconds: 1500 },
    scene: 'calculus',
  },
  {
    id: 'alchemy',
    title: 'Dark Alchemy Lab Prep',
    description: 'Bubbling beakers and lab write-ups. Swap notes between brews.',
    baseGhosts: 19,
    tags: ['Lab Prep', 'Break'],
    timer: { label: 'Break', startSeconds: 4 * 60 + 10, cycleSeconds: 300 },
    scene: 'alchemy',
  },
  {
    id: 'organ',
    title: 'Midnight Lo-Fi & Organ',
    description: 'Haunted organ over slow lo-fi beats for long reading and essay hours.',
    baseGhosts: 41,
    tags: ['Lo-Fi Beats', 'Focus'],
    timer: { label: 'Focus', startSeconds: 12 * 60 + 55, cycleSeconds: 1500 },
    scene: 'organ',
  },
];

// MOCK: the four live ghosts. Activity text is pre-truncated with an ellipsis.
export const GHOSTS: readonly Ghost[] = [
  { id: 'betty', name: 'Banshee Betty', minutesLeft: 18, activity: 'Cramming: Abnormal Ps…' },
  { id: 'pete', name: 'Poltergeist Pete', minutesLeft: 24, activity: 'Debugging: Data Struct…' },
  { id: 'sam', name: 'Spooky Sam', minutesLeft: 9, activity: 'Reviewing: Organic Che…' },
  { id: 'phil', name: 'Phantom Phil', minutesLeft: 41, activity: 'Drafting: Constitutional…' },
];

export const PLAYER_ENTRY_ID = 'casper-you';
// MOCK: used for the player row when real Player_XP is not available.
export const MOCK_PLAYER_XP = 3840;

// MOCK: weekly leaderboard rows. The player's xp is replaced by the real XP at render time.
export const LEADERBOARD_ENTRIES: readonly LeaderboardEntry[] = [
  { id: 'betty', name: 'Banshee Betty', xp: 4920 },
  { id: 'phil', name: 'Phantom Phil', xp: 4310 },
  { id: PLAYER_ENTRY_ID, name: 'Casper (You)', xp: MOCK_PLAYER_XP, isPlayer: true },
];

export function isRoomId(value: unknown): value is RoomId {
  return typeof value === 'string' && ROOMS.some((r) => r.id === value);
}

export function isGhostId(value: unknown): value is GhostId {
  return typeof value === 'string' && GHOSTS.some((g) => g.id === value);
}
