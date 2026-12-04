# Design Document

## Overview

The Coven Study Hub is a new top-level page (`PageId = 'coven'`, hash `#/coven`) that follows the page pattern already used for `tombstones`, `cauldron` and `witching`: `App` owns page state and heading focus, `AppShell` renders `TopBar` + `Sidebar` + a page component, and each component has its own CSS file under `src/styles/`.

All logic that can be pure lives in small modules under `src/utils/` (`covenData`, `covenState`, `covenStorage`, `covenRooms`, `leaderboard`, `buddy`, `roomTimer`). Components are presentational and small. Real data: `Player_XP` from the game store, plus the `useNow`, `useSoundscape` and `useBreakTimer` hooks. Mock data: rooms, ghosts, base karma and the two other leaderboard rows, each flagged with a `// MOCK:` comment in `covenData.ts`.

Language: TypeScript. Tests: Vitest, fast-check, React Testing Library (no jest-dom, `afterEach(cleanup)` in every component test file).

## Architecture

```
App.tsx
 ├─ PAGE_HEADING_IDS.coven = 'coven-page-title'
 ├─ passes game.state.xp and game.addXp, showToast to AppShell
 └─ AppShell.tsx
     ├─ activeSection: page === 'coven' ? 'coven' : ...
     └─ main: page === 'coven' ? <CovenHubPage .../> : ...

CovenHubPage.tsx           owns useCovenState (reducer + storage), useNow(1000),
 │                         useSoundscape, useBreakTimer, live-region message
 ├─ CovenHero.tsx          chips, heading, text, pills
 │   └─ TranceCard.tsx     ring, title, ghost count, join button
 ├─ RoomGrid.tsx
 │   └─ RoomCard.tsx       banner (RoomBanner svg), badge, tags, button
 ├─ GhostList.tsx
 │   └─ GhostRow.tsx
 ├─ CasperHostCard.tsx
 └─ Leaderboard.tsx

Pure modules (src/utils/):
 covenData.ts    ROOMS, GHOSTS, BASE_KARMA, MOCK_LEADERS (mock)
 covenState.ts   CovenState, defaultCovenState, enterRoom, leaveRoom, sendWhisper, setBuddy, roomGhostCount
 covenStorage.ts COVEN_STORAGE_KEY, parseCovenState(raw), serializeCovenState, loadCoven, saveCoven
 roomTimer.ts    tagSeconds(startSeconds, elapsedSeconds, cycleSeconds), ringFraction, focusXp
 buddy.ts        pickBuddy(ghosts, currentId, rand)
 leaderboard.ts  rankLeaderboard(entries, playerXp)
 formatNumber.ts formatCount(n) -> "1,280"
```

Reused unchanged: `useNow`, `useSoundscape`, `useBreakTimer`, `formatTimer`, `POMODORO_XP` (25) and `useGameStore().addXp`, `useToast`, `usePrefersReducedMotion`, `WispSprite` (avatar on Casper card, optional).

## Components and Interfaces

### Types and routing

`src/types.ts`:
```ts
export type PageId = 'grimoire' | 'tombstones' | 'cauldron' | 'witching' | 'coven';

export interface NavTarget {
  page: PageId;
}
```
The `sectionId` field is removed: `'coven'` was its only remaining value, and `AppShell` stops handling in-page scrolling for nav items (see below).

`src/utils/hashRouting.ts` (Map-based, as before):
```ts
const HASH_TO_PAGE = new Map<string, PageId>([
  ['#/tombstones', 'tombstones'],
  ['#/cauldron', 'cauldron'],
  ['#/witching', 'witching'],
  ['#/coven', 'coven'],
]);
export function hashForPage(page: PageId): string {
  if (page === 'tombstones') return '#/tombstones';
  if (page === 'cauldron') return '#/cauldron';
  if (page === 'witching') return '#/witching';
  if (page === 'coven') return '#/coven';
  return '';
}
```

`src/components/Sidebar.tsx`:
```ts
{ id: 'coven', label: 'Coven Study Hub', target: { page: 'coven' } },
```

`src/components/AppShell.tsx`:
- `activeSection` gets a `page === 'coven' ? 'coven'` branch.
- `handleNavigate` just calls `onNavigatePage(target.page)` for every item. The `lastGrimoireSection`, `pendingScroll`, `scrollToSection` and `reducedMotionSmooth` code existed only for the old "Coven Study Hub" scroll item. Task 4.1 removes it if nothing else uses it (the Grimoire `CovenPanel` keeps `id="coven"`; nothing scrolls to it any more, which is harmless).
- New main branch: `page === 'coven' ? <CovenHubPage xp={props.playerXp} onAddXp={props.onAddXp} onToast={props.onToast} reducedMotion={prefersReducedMotion} now={now} />`.
- New props on `AppShellProps`: `playerXp: number`, `onAddXp(amount: number): void`, `onToast(message: string): void` (check whether an equivalent toast prop already exists and reuse it).

`src/App.tsx`: add `coven: 'coven-page-title'` to `PAGE_HEADING_IDS`, pass `playerXp={game.state.xp}` and `onAddXp={game.addXp}`.

### CovenHubPage

```ts
export interface CovenHubPageProps {
  /** Real player XP from the game store. */
  xp: number;
  onAddXp(amount: number): void;
  onToast(message: string, kind?: 'info' | 'success' | 'error'): void;
  reducedMotion: boolean;
  /** Injectable clock for tests; defaults to useNow(1000). */
  now?: Date;
  /** Injectable random source for the buddy pick; defaults to Math.random. */
  random?: () => number;
}
```

Behavior:
- `const [state, dispatch] = useCovenState()` wraps `covenState` pure functions and persists to `dead-week:coven` in an effect (try/catch on write).
- `const sound = useSoundscape({ onError: (m) => onToast(m, 'error') })` feeds the Soundscape pill. This is separate from the global ambient toggle in `App`; the pill reflects `sound.enabled`.
- `const timer = useBreakTimer({ initialSeconds: 1500, onComplete })`. `onComplete` calls `onAddXp(focusXp(POMODORO_XP))` and a toast. The join button calls `timer.toggle()`; leaving calls `timer.reset()`. `trance joined` is `timer.running`.
- `const now = props.now ?? useNow(1000)` (hook called unconditionally; the override replaces the value). Elapsed seconds for room tags are `floor((now - mountedAt) / 1000)` where `mountedAt` is a ref set once.
- `message` state (string) rendered in a single `<p role="status" aria-live="polite" className="coven__live">`. Room, whisper and buddy handlers set it.

### Child components

```ts
interface CovenHeroProps { karma: number; soundOn: boolean; onToggleSound(): void; trance: TranceCardProps }
interface TranceCardProps {
  roomTitle: string;            // joined room title or 'Midnight Trance Coven'
  label: string;                // '25:00'
  fraction: number;             // 0..1 elapsed
  ghosts: number;               // 68 or 69
  joined: boolean;
  onToggle(): void;
}
interface RoomCardProps {
  room: Room; ghostCount: number; joined: boolean; timerLabel: string; onEnter(): void; onLeave(): void;
}
interface GhostRowProps { ghost: Ghost; sent: boolean; onWhisper(): void }
interface CasperHostCardProps { onSummon(): void }   // message is shown in the shared live region
interface LeaderboardProps { rows: RankedRow[]; }
```

The Trance_Card progress ring is an inline SVG with two `<circle>` elements using `stroke-dasharray`; the time label and "FOCUS" are HTML text over it. Room banners (`RoomBanner`) are inline SVGs keyed by `room.scene` (`'catacomb' | 'calculus' | 'alchemy' | 'organ'`) with gradients and simple shapes; they are `aria-hidden`.

Casper's summon message is held in `CovenHubPage`, so the single Live_Region announces room, whisper and buddy messages. The Casper card also renders the Buddy_Message visibly under the button (same string, second element without `aria-live` to avoid double announcements).

### Styling

New files in `src/styles/`: `covenPage.css` (page grid, section headers, live region), `covenHero.css`, `covenRooms.css`, `covenGhosts.css`, `covenLeaderboard.css`. They use tokens already in `tokens.css` (`--color-panel`, `--color-border-subtle`, `--color-accent-orange`, `--shadow-glow-orange`, `--font-display`, `--radius-panel`). New tokens (added once, in task 1.1 only): `--coven-purple-gradient-start`, `--coven-purple-gradient-end`, `--coven-room-min: 240px`.

Responsive rules:
- `.coven-rooms { display: grid; grid-template-columns: repeat(4, 1fr); }`, 2 columns under 1024px, 1 column under 600px.
- `.coven-hero` is two columns above 900px and stacked below. `.coven-presence` is two columns above 900px and stacked below.
- Buttons use `min-height: 44px`. Text truncation uses `overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0`.
- `@media (prefers-reduced-motion: reduce)` disables transitions, pulses and glow animation; `reducedMotion` also adds a `coven--static` class for JSDOM-testable behavior.

## Data Models

```ts
export type RoomId = 'catacomb' | 'calculus' | 'alchemy' | 'organ';
export interface Room {
  id: RoomId; title: string; description: string;
  baseGhosts: number; tags: [string, string];
  timer: { label: string; startSeconds: number; cycleSeconds: number }; // e.g. Focus 18:40 -> 1120, cycle 1500
  scene: 'catacomb' | 'calculus' | 'alchemy' | 'organ';
}
export type GhostId = 'betty' | 'pete' | 'sam' | 'phil';
export interface Ghost { id: GhostId; name: string; minutesLeft: number; activity: string }

export interface CovenState {
  joinedRoom: RoomId | null;
  whispered: GhostId[];          // unique
  karma: number;                 // non-negative integer
  buddy: GhostId | null;
}
export const BASE_KARMA = 1280;
export const WHISPER_KARMA = 5;
export const COVEN_STORAGE_KEY = 'dead-week:coven';
```

Timer starts: Focus 18:40 = 1120 s, Sprint 22:15 = 1335 s, Break 04:10 = 250 s (cycle 300), Focus 12:55 = 775 s. Cycle is 1500 s except the break room (300 s).

Pure functions:
```ts
enterRoom(s, id): CovenState            // sets joinedRoom = id (leaving any previous room)
leaveRoom(s): CovenState                // joinedRoom = null
roomGhostCount(room, s): number         // room.baseGhosts + (s.joinedRoom === room.id ? 1 : 0)
sendWhisper(s, id): CovenState          // no-op if id already in whispered or unknown
setBuddy(s, id): CovenState
tagSeconds(start, elapsed, cycle): number   // ((start - elapsed) mod cycle + cycle) mod cycle, but cycle (not 0) is shown after a wrap
ringFraction(secondsLeft, total): number    // clamp((total - left) / total, 0, 1)
focusXp(base): number                       // Math.round(base * 1.2) -> 30 for 25
pickBuddy(ghosts, currentId, rand): Ghost   // rand in [0,1); excludes currentId when ghosts.length > 1
rankLeaderboard(entries, playerXp): RankedRow[]
  // entries: { id, name, xp, isPlayer? }; the player entry's xp is replaced by playerXp;
  // sorted by xp desc, player first on ties; rank 1..n; barPercent = round(xp / maxXp * 100) in [0,100]
parseCovenState(raw: string | null): CovenState
serializeCovenState(s): string
formatCount(n): string                      // 1280 -> '1,280' (Intl.NumberFormat('en-US'))
```

`tagSeconds` is `((start - elapsed) % cycle + cycle) % cycle`, so the value ranges from 0 to cycle-1 and, after showing 00:00, continues at cycle-1 (24:59 or 04:59), as Requirement 7.2 states.

`parseCovenState` is safe: wrapped in try/catch, checks types, drops unknown ids, dedupes `whispered`, and clamps `karma` with `Math.max(0, Math.floor(n))`, falling back to `BASE_KARMA` when non-finite. Karma is never reduced below the stored value by `sendWhisper` (it only adds 5).

## Error Handling

- Corrupt or missing `dead-week:coven`: defaults, no throw (Requirement 13.3, 13.4, 13.5).
- `localStorage` write failure: swallowed in `saveCoven`; state stays in memory (Requirement 13.6).
- `useSoundscape` failure: `onError` shows a toast; the pill stays OFF (Requirement 3.3).
- Unknown `rand` input (NaN, out of range): `pickBuddy` clamps to `[0, 1)`.
- `addXp` with a non-positive amount is already a no-op in the game store.
- Duplicate whisper activation: `sendWhisper` is a no-op and the button is disabled.

## Testing Strategy

- Property tests (fast-check, at least 100 runs, tag `Feature: coven-hub-page, Property N: ...`) only for the pure modules.
- A few example tests for `CovenHubPage` and routing wiring: enter/leave rooms, whisper, summon buddy, join trance with fake timers, leaderboard with a given `xp`, Sidebar/hash navigation.
- Update the existing tests that assert the old behavior (tests that expect the "Coven Study Hub" item to land on the Grimoire page or to call a scroll, `hashRouting.property.test.ts` `ALL_PAGES`, and any test enumerating `NAV_ITEMS`/`PageId`).
- Component tests do not use jest-dom and call `afterEach(cleanup)`.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Hash routing round trip and totality

For any PageId, `pageFromHash(hashForPage(page))` equals that page, and for any string that is not one of the four known hashes, `pageFromHash` returns `'grimoire'`.

**Validates: Requirements 1.1, 1.2**

### Property 2: Room occupancy invariant

For any sequence of `enterRoom` and `leaveRoom` operations on any starting state, at most one Room is the Joined_Room, and for every Room `roomGhostCount` equals its base count plus 1 if and only if it is the Joined_Room.

**Validates: Requirements 6.1, 6.3, 6.4, 6.5**

### Property 3: Whisper karma accounting

For any sequence of `sendWhisper` calls with any Ghost ids, Karma equals the starting Karma plus 5 times the number of distinct known Ghost ids sent, and repeating a whisper to the same Ghost leaves the state unchanged.

**Validates: Requirements 8.4, 8.5**

### Property 4: Room timer stays within bounds and counts down

For any start value, cycle length greater than 0 and elapsed seconds of 0 or more, `tagSeconds` returns a whole number from 0 to the cycle length minus 1, and for the same start and cycle, the value at elapsed+1 is either one less than the value at elapsed or, when the value at elapsed is 0, equals the cycle length minus 1.

**Validates: Requirements 7.1, 7.2, 7.3**

### Property 5: Leaderboard ranking

For any list of leaderboard entries with non-negative XP and any non-negative Player_XP, `rankLeaderboard` returns rows sorted by XP in descending order, with ranks 1 to n in order, bar percentages from 0 to 100 (100 for the row with the highest XP when it is above 0), and the player row XP equal to Player_XP.

**Validates: Requirements 10.2, 10.3, 10.5, 10.6, 10.7**

### Property 6: Buddy pick differs from the current buddy

For any Ghost list with at least 2 Ghosts, any current buddy id and any random value in [0, 1), `pickBuddy` returns a Ghost from the list whose id differs from the current buddy id.

**Validates: Requirements 9.2, 9.3, 9.4**

### Property 7: Coven state storage safety and round trip

For any valid CovenState, `parseCovenState(serializeCovenState(state))` equals the state, and for any arbitrary string or null, `parseCovenState` does not throw and returns a state with an integer Karma of 0 or more, a Joined_Room that is null or a known Room id, and only known, unique Ghost ids.

**Validates: Requirements 8.6, 13.1, 13.3, 13.4, 13.5**
