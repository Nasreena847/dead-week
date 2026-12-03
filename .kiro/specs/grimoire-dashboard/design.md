# Design Document

## Overview

Grimoire Dashboard replaces the current `Dashboard` tree (`TopBar`, `HeroStrip`, `StatsRow`, `SoulsBar`, `SubjectGrid`, `Graveyard`, old `AddSubjectForm`, ghost `BackgroundWisps`) with a new app-shell layout: a persistent/drawer `Sidebar`, a richer `TopBar`, a `HeroCard` with Witching Hour / Soul Power panels and Pomodoro controls, a `SubjectsOfTheCrypt` grid of `SubjectCard`s (built on the existing `Tombstone` visuals), a right column of `HauntedCauldron`, `ArcaneFeats` and `CovenPanel`, a `RitualChecklist`, and a `WispCard`. All gamification (XP, levels, streak, feats, cauldron, Cursed Surge, daily rite, Trance Bonus) is centralized in a new `gameStore` module persisted under `"dead-week:grimoire"`, fully separate from the existing `"dead-week:subjects"` key and the `useSubjects` hook, which continue to own `Subject`/`Topic` data unchanged.

The user has explicitly authorized exceeding the normal "no features beyond spec" rule for this spec; scope is the full screenshot UI, using mock/demo data where no real data source exists (Coven panel, crypt temperature line).

## Architecture

```mermaid
graph TD
    LSG[(localStorage: dead-week:grimoire)]
    LSS[(localStorage: dead-week:subjects)]
    App["App (root)"]
    Shell["AppShell"]
    SB["Sidebar / SidebarDrawer"]
    TB["TopBar"]
    HC["HeroCard"]
    SOC["SubjectsOfTheCrypt"]
    SC["SubjectCard (wraps Tombstone)"]
    ASD["AddSubjectDrawer (SubjectModal, reused)"]
    HCau["HauntedCauldron"]
    AF["ArcaneFeats"]
    CP["CovenPanel"]
    RC["RitualChecklist"]
    WC["WispCard"]
    GS["useGameStore"]
    US["useSubjects (existing, unchanged)"]

    App --> Shell
    Shell --> SB
    Shell --> TB
    Shell --> HC
    Shell --> SOC
    Shell --> HCau
    Shell --> AF
    Shell --> CP
    Shell --> RC
    Shell --> WC
    SOC --> SC
    Shell --> ASD
    GS -- "reads/writes" --> LSG
    US -- "reads/writes" --> LSS
    App --> US
    App --> GS
    TB --> GS
    HC --> GS
    HCau --> GS
    AF --> GS
    RC --> US
    RC --> GS
    SC --> US
    ASD --> US
```

**Data flow:**
1. `App` owns both `useSubjects()` (unchanged) and the new `useGameStore()` hook, and passes down narrow slices/handlers to each widget — no React Context is introduced, keeping the existing prop-drilling style.
2. `useGameStore` initializes from `localStorage["dead-week:grimoire"]` via `loadGameStore`, exposes a small set of intent functions (`markTopicStudied`, `claimDailyRite`, `toggleCursedSurge`, `drinkCauldron`, `addPomodoroXp`, `toggleGhostLightMode`, `toggleAmbientSound`), and persists the full state via `saveGameStore` after every mutation.
3. Every intent function is a thin wrapper around a pure reducer function (`gameReducer`-style, one pure function per action) so all gamification logic is independently testable without React.
4. `RitualChecklist` and `SubjectCard` both call `useSubjects().toggleTopic(...)` **and** `useGameStore().markTopicStudied(wasStudied, subjects)` — the two stores are updated side by side from the same UI event, but neither reads or writes the other's storage key (Requirement 12.11).
5. `AppShell` owns the active-section id and viewport-width-derived "is sidebar a drawer" boolean; `IntersectionObserver`-free scroll-into-view is used for nav activation (`scrollIntoView` on click, `data-section` id matching for the active pill while scrolling).

## Components and Interfaces

### Reused unchanged
- `Intro`, `IntroErrorBoundary` — mounted exactly as in current `App.tsx`.
- `AtmosphereLayer` (and its child `BackgroundWisps` **faint drifting wisps**, which are decorative atmosphere, not the old "ghost background" called out in Requirement 2.4 — see "Files to delete" below for what *is* removed).
- `Wisp` / `WispSprite` — the floating bottom-corner companion mascot. `WispSprite` already renders the chunky body, big shiny eyes, blush and tiny arms (decision b); no visual redraw is needed. `Wisp.tsx`'s existing wander/bounce/blink CSS and `+10 XP` pop-up pattern is generalized (see `WispCompanionBadge` below) and reused inside `WispCard`.
- `SubjectModal` (renamed in UI copy to "Add_Subject_Drawer" but the component and its validation/focus-trap logic are unchanged) — reused as-is for Requirement 6.
- `useFocusTrap`, `usePrefersReducedMotion`, `useSubjects` — reused unchanged.
- `draftChips.ts` (`addChip`, `removeChipAt`, `validateChip`, `validateSubjectName`, `validateExamDate`) and `topicValidation.ts` — reused unchanged for the Add Subject Drawer and Ritual Checklist's "Inscribe" input.
- `getTombstoneState`, `curseVisuals.ts` (`effectsFor`, `effectsForLevel`, `STATE_ICON`), `curseLevelFor` — reused unchanged to drive `SubjectCard` doom-severity visuals.
- `Tombstone`'s glow/flicker/cracks/aura CSS classes and `CurseMeter` — reused inside the new `SubjectCard` (see below).

### New components

#### `AppShell`
Top-level layout component rendered after the Intro. Owns the active-nav-section id and the `<1024px` drawer-vs-permanent sidebar split (via a `useViewportWidth`-style resize listener or CSS-only approach with a JS fallback for the burger button's existence). Renders `Sidebar`/`SidebarDrawer`, `TopBar`, and the scrollable main content (`HeroCard`, `SubjectsOfTheCrypt`, `RitualChecklist`, `WispCard`) plus the right column (`HauntedCauldron`, `ArcaneFeats`, `CovenPanel`) in a responsive grid (Requirement 14.1-14.2).

#### `Sidebar` / `SidebarDrawer`
`Sidebar` renders the logo badge, user card ("Casper", `Lv. <Level>`, quote), nav list, Cursed Surge toggle and version/help footer (Requirement 1.1-1.5). Below 1024px, the same content renders inside a `Drawer` (reusing `useFocusTrap`) triggered by a burger button in `TopBar`; closing returns focus to the burger button (Requirement 1.6-1.7), matching the existing `SubjectModal` focus-trap contract.

```ts
interface SidebarProps {
  level: number;
  rankTitle: string;
  activeSection: string;
  cursedSurge: boolean;
  onNavigate(section: string): void;
  onToggleCursedSurge(): void;
}
```

#### `TopBar` (new version)
Displays the streak chip, level/rank chip, XP bar (`<current> / <required> XP`), notification icon, sound toggle icon (`aria-pressed`), avatar, and (below 1024px) the burger button. Purely presentational; receives all values as props from `App`/`AppShell`.

#### `HeroCard`
Replaces `HeroStrip`. Renders the greeting, rank badge, streak subtitle (plus Cursed Surge banner), Witching Hour panel, Soul Power XP panel, the Pomodoro control, the Ambient Sound / Ghost Light Mode toggles, Claim Rite button, and the decorative Crypt Temperature line.

```ts
interface HeroCardProps {
  subjects: Subject[];
  streak: number;
  cursedSurge: boolean;
  level: number;
  rankTitle: string;
  xpIntoLevel: number;
  xpForLevel: number;
  dailyRiteClaimed: boolean;
  onClaimRite(): void;
  ambientSoundOn: boolean;
  onToggleAmbientSound(): void;
  ghostLightMode: boolean;
  onToggleGhostLightMode(): void;
  pomodoro: PomodoroView; // { secondsLeft, running, start(), stop() }
}
```

Witching Hour and Soul Power values are computed by pure helpers (`witchingHourFor`, `levelProgressFor`; see Data Models) and passed in or computed inline from props — no new derived-state duplication.

#### `AmbientSoundController` (non-visual hook, `useAmbientSound`)
Wraps the Web Audio API: creates an oscillator/gain graph lazily on first enable, exposes `enabled`, `toggle()`, and tears down all nodes on disable or unmount. Catches construction/`resume()` failures and reports them via a callback so `App` can show a Toast (Requirement 4.7).

#### `SubjectsOfTheCrypt`
Section wrapper rendering the header copy (`"<N> final examinations entombed..."`), the responsive grid (2 columns ≥768px / 1 column <768px via CSS), the `EmptyState` (reused), and one `SubjectCard` per `Subject`.

#### `SubjectCard`
New presentational wrapper around the existing `Tombstone` visuals (glow/flicker/cracks/aura classes, `CurseMeter`) but with the Grimoire-specific copy and controls: `R.I.P. <Subject_Code>` label, topic-count subtitle, exam-date chip, `<studied>/<total> Rites`, `DOOM SEVERITY` bar + percentage, `CRITICAL` badge (`curseLevel > 75`), `Next: <topic>` / `Next: All rites performed`, flame "open details" action (opens the existing `SubjectModal`-style detail view reusing its add/remove/toggle topic logic), and the existing two-step delete confirmation from `Tombstone`.

```ts
interface SubjectCardProps {
  subject: Subject;
  onDelete(): void;
  onAddTopic(name: string): string | null;
  onRemoveTopic(topicId: string): void;
  onToggleTopic(topicId: string): void; // also triggers gameStore.markTopicStudied
}
```

`Subject_Code` and `Next` topic are pure helpers (`subjectCode`, `nextUnstudiedTopic`; see Data Models), unit- and property-tested independently of the component.

#### `AddSubjectDrawer`
Thin rename wrapper: renders the existing `SubjectModal` with the "Carve New Tombstone" trigger copy and Toast-on-success wiring (Requirement 6.5). No new validation logic.

#### `HauntedCauldron`
Displays the static "Elixir of Focus +15% retention" line and the three `Ingredient` counts, the "Stir Cauldron & Drink (+10 min trance)" button (disabled with a "missing: X, Y" message when any count is 0), wired to `gameStore.drinkCauldron()`.

```ts
interface HauntedCauldronProps {
  ingredients: { eyeOfNewt: number; coldBrew: number; pumpkinAsh: number };
  canDrink: boolean;
  missing: string[];
  onDrink(): void;
}
```

#### `ArcaneFeats`
Renders the 12 `Feat` entries (list below) with name, progress bar/percentage, and locked/unlocked styling, plus the `"<unlocked> / 12 Unlocked"` summary. Feat progress values are computed by `computeFeats` (pure, see Data Models) from `subjects` + `gameStore` state; the widget itself only renders.

**The 12 Feats** (4 named in the requirements, 8 defined here per decision a):

| # | Name | Progress rule |
|---|---|---|
| 1 | Midnight Necromance | 100% once any Topic is marked studied between 00:00–03:59 local time, else 0% (Req 8.5) |
| 2 | Curse Cleanser | % of all Topics across all Subjects that are studied (Req 8.3) |
| 3 | Caffeine Lich | `brewsDrunk / 5 * 100`, capped at 100, displayed as `<n>/5 Brews` (Req 8.4) |
| 4 | Immortal 4.0 GPA | Locked (0%) until ≥1 Subject exists and every Subject has `curseLevel === 0`; then 100% (Req 8.6) |
| 5 | First Rites | 100% once at least 1 Topic has ever been marked studied, else 0% |
| 6 | Tomb Raiser | 100% once at least 1 Subject has been created, else 0% |
| 7 | Grave Collector | `min(subjectCount, 5) / 5 * 100` — unlocked at 5 or more Subjects |
| 8 | Streak Wraith | `min(streak, 7) / 7 * 100` — unlocked at a 7-day Streak |
| 9 | Century Soul | `min(totalXp, 1000) / 1000 * 100` — unlocked at 1000 total XP |
| 10 | Surge Sorcerer | 100% once Cursed Surge has been toggled on at least once, else 0% |
| 11 | Cauldron Adept | `min(ingredientsCollectedTotal, 15) / 15 * 100` — unlocked after 15 total ingredients ever collected |
| 12 | Doomsday Survivor | 100% once any Subject's Witching-Hour countdown has reached 0 days while its `curseLevel` is 0, else 0% |

A Feat is "unlocked" when its progress reaches 100%. Toast-on-unlock (Req 8.8) fires when a feat's progress transitions from <100% to 100% during a `gameStore` update.

#### `CovenPanel`
Renders the three hard-coded familiars (Req 9.1) from a `const COVEN_DEMO_DATA` array annotated with a `// demo data — not derived from real study sessions` comment (Req 9.2), and a "Send Ghost Whisper" button that only shows a Toast (Req 9.3, no network call exists anywhere in the app).

#### `RitualChecklist`
Renders the summary line, `<studied> / <total> Rituals Dispelled` count, the list of all Topics across all Subjects (name, subject name, `+<XP> XP` tag, status tag from `ritualStatus`), the Subject `<select>` (shown only when >1 Subject), and the "Inscribe" input + button that calls `useSubjects().addTopic` with the existing `topicValidation` rules.

```ts
interface RitualChecklistProps {
  subjects: Subject[];
  onToggleTopic(subjectId: string, topicId: string): void;
  onAddTopic(subjectId: string, name: string): string | null;
}
```

`ritualStatus(topic, subjectExamDate, now)` is a pure helper (see Data Models) returning `'Exorcised' | 'Urgent' | 'Pending'`.

#### `WispCard`
"Casper Whispers" card: renders `WispSprite` (mood `'calm'`), the title, the current tip in an `aria-live="polite"` region, and rotates through `WISP_TIPS` (≥8 entries) every 20s via `setInterval`, skipping the CSS transition when `usePrefersReducedMotion()` is true (Req 11.3). This is the "small companion" placement of the mascot described in decision (b); the floating bottom-corner `Wisp` component remains a separate, independent instance.

```ts
const WISP_TIPS: readonly string[] = [ /* 8+ short tips */ ];
function nextTipIndex(current: number, length: number): number {
  return (current + 1) % length;
}
```

#### `useGameStore` (new hook)
```ts
export interface GameState {
  xp: number;
  streak: number;
  lastActiveDate: string | null;      // YYYY-MM-DD, local
  cursedSurge: boolean;
  ghostLightMode: boolean;
  ambientSoundOn: boolean;
  ingredients: { eyeOfNewt: number; coldBrew: number; pumpkinAsh: number };
  ingredientRotation: number;         // index into the rotation order
  brewsDrunk: number;
  tranceBonusMinutes: number;
  dailyRiteClaimedDate: string | null;
  midnightFeatUnlocked: boolean;
  everUnstudiedToStudiedCount: number; // backs "First Rites"
  everSurgeToggledOn: boolean;         // backs "Surge Sorcerer"
  ingredientsCollectedTotal: number;   // backs "Cauldron Adept"
}

export interface UseGameStoreResult {
  state: GameState;
  markTopicStudied(wasStudied: boolean, nowStudied: boolean, now: Date): void;
  claimDailyRite(now: Date): void;
  toggleCursedSurge(): void;
  drinkCauldron(): void;
  addPomodoroXp(): void;
  consumeTranceBonus(): number; // returns bonus minutes and clears it
  toggleGhostLightMode(): void;
  toggleAmbientSound(): void;
}
```

## Data Models

### `GameState` persistence (localStorage key `"dead-week:grimoire"`)

```ts
const GRIMOIRE_STORAGE_KEY = "dead-week:grimoire";

function saveGameStore(state: GameState): string | null {
  try {
    localStorage.setItem(GRIMOIRE_STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return 'Could not save progress — changes may be lost after refresh.';
  }
}

function loadGameStore(): GameState {
  const defaults = defaultGameState();
  try {
    const raw = localStorage.getItem(GRIMOIRE_STORAGE_KEY);
    if (raw === null) return defaults;
    const parsed = JSON.parse(raw);
    return mergeWithDefaults(parsed, defaults); // per-field fallback, never throws
  } catch {
    return defaults;
  }
}
```

`mergeWithDefaults` validates each field's type individually (number fields must be `typeof === 'number'` and finite, booleans must be `typeof === 'boolean'`, date strings must match `YYYY-MM-DD` or be `null`) and substitutes the default for any field that fails, satisfying Requirement 12.9 without rejecting the whole object.

### Level curve

```ts
/** XP required to go from level N to level N+1: 2400 + 400*(N-1) for N>=1 (Req 12.4). */
function xpRequiredForLevel(level: number): number {
  return 2400 + 400 * (level - 1);
}

/** Pure derivation of level, rank title, xp-into-level and xp-required from total XP. */
function levelProgressFor(totalXp: number): {
  level: number;
  rankTitle: string;
  xpIntoLevel: number;
  xpForLevel: number;
  percent: number;
} {
  let level = 1;
  let remaining = Math.max(0, totalXp);
  let required = xpRequiredForLevel(level);
  while (remaining >= required) {
    remaining -= required;
    level += 1;
    required = xpRequiredForLevel(level);
  }
  return {
    level,
    rankTitle: rankTitleFor(level),
    xpIntoLevel: remaining,
    xpForLevel: required,
    percent: Math.floor((remaining / required) * 100),
  };
}
```

### XP gain (`gameStore.ts`)

```ts
/** Base 10 XP per studied topic, x1.25 and floored when Cursed Surge is on (Req 12.1). */
function xpForStudyAction(cursedSurge: boolean): number {
  const base = 10;
  return cursedSurge ? Math.floor(base * 1.25) : base;
}
```

### Streak

```ts
/** Pure day-difference-driven streak transition (Req 12.5-12.7). */
function streakFor(lastActiveDate: string | null, today: string, currentStreak: number): number {
  if (lastActiveDate === null) return 1;
  const diffDays = daysBetween(lastActiveDate, today); // today - lastActiveDate, in whole days
  if (diffDays === 0) return currentStreak;
  if (diffDays === 1) return currentStreak + 1;
  return 1; // diffDays > 1 (or negative/clock skew) resets
}
```

### Ingredient rotation

```ts
const INGREDIENT_ORDER = ['eyeOfNewt', 'coldBrew', 'pumpkinAsh'] as const;

/** Round-robin: each studied topic adds 1 to the next ingredient in rotation (Req 7.2). */
function nextIngredient(rotationIndex: number): { key: (typeof INGREDIENT_ORDER)[number]; nextIndex: number } {
  const key = INGREDIENT_ORDER[rotationIndex % 3];
  return { key, nextIndex: (rotationIndex + 1) % 3 };
}
```

### Subject Code

```ts
/** First 3 letters uppercased + first digit run, e.g. "Calc 2" -> "CAL2" (Req: Subject_Code glossary). */
function subjectCode(name: string): string {
  const letters = (name.match(/[A-Za-z]/g) ?? []).slice(0, 3).join('').toUpperCase();
  const digits = name.match(/\d+/);
  return letters + (digits ? digits[0] : '');
}
```

### Next unstudied topic

```ts
function nextUnstudiedTopic(topics: readonly Topic[]): string {
  const next = topics.find((t) => !t.studied);
  return next ? next.name : 'All rites performed';
}
```

### Witching Hour

```ts
function nearestExamSubject(subjects: readonly Subject[], now: Date): Subject | null {
  const upcoming = subjects.filter((s) => Date.parse(s.examDate) >= startOfDay(now).getTime());
  if (upcoming.length === 0) return null;
  return upcoming.reduce((a, b) => (Date.parse(a.examDate) < Date.parse(b.examDate) ? a : b));
}

function witchingHourFor(subjects: readonly Subject[], now: Date): { days: number; hours: number } | null {
  const subject = nearestExamSubject(subjects, now);
  if (!subject) return null;
  const msLeft = Date.parse(subject.examDate) - now.getTime();
  const totalHours = Math.max(0, Math.floor(msLeft / 3_600_000));
  return { days: Math.floor(totalHours / 24), hours: totalHours % 24 };
}
```

### Ritual status

```ts
function ritualStatus(studied: boolean, examDate: string, now: Date): 'Exorcised' | 'Urgent' | 'Pending' {
  if (studied) return 'Exorcised';
  const hoursLeft = (Date.parse(examDate) - now.getTime()) / 3_600_000;
  return hoursLeft <= 48 ? 'Urgent' : 'Pending';
}
```

## Files to create

- `src/components/AppShell.tsx`, `src/components/Sidebar.tsx`, `src/components/SidebarDrawer.tsx`
- `src/components/HeroCard.tsx` (replaces `HeroStrip` usage in the new tree)
- `src/components/SubjectsOfTheCrypt.tsx`, `src/components/SubjectCard.tsx`
- `src/components/AddSubjectDrawer.tsx` (wraps `SubjectModal`)
- `src/components/HauntedCauldron.tsx`, `src/components/ArcaneFeats.tsx`, `src/components/CovenPanel.tsx`
- `src/components/RitualChecklist.tsx`
- `src/components/WispCard.tsx`
- `src/components/Toast.tsx`
- `src/hooks/useGameStore.ts`
- `src/hooks/useAmbientSound.ts`
- `src/utils/gameStore.ts` (pure reducer-style functions: `xpForStudyAction`, `streakFor`, `nextIngredient`, `defaultGameState`, `mergeWithDefaults`)
- `src/utils/levelCurve.ts` (`xpRequiredForLevel`, `levelProgressFor`, `rankTitleFor`)
- `src/utils/feats.ts` (`computeFeats`, `FEAT_DEFINITIONS`)
- `src/utils/subjectCode.ts`
- `src/utils/witchingHour.ts` (`nearestExamSubject`, `witchingHourFor`)
- `src/utils/ritualStatus.ts`
- `src/styles/shell.css`, `src/styles/heroCard.css`, `src/styles/cauldron.css`, `src/styles/feats.css`, `src/styles/ritualChecklist.css`, `src/styles/coven.css`, `src/styles/toast.css`
- Corresponding `*.test.ts(x)` and `*.property.test.ts(x)` files per the Testing Strategy below.

## Files to delete

- `src/components/Graveyard.tsx` and `src/components/Graveyard.test.tsx` — superseded by `SubjectsOfTheCrypt` + `SubjectCard`.
- `src/components/AddSubjectForm.tsx` and `src/components/AddSubjectForm.test.tsx` — the old inline add-subject form (Req 2.3); replaced entirely by the reused `SubjectModal` via `AddSubjectDrawer`.
- `src/components/HeroStrip.tsx`, `src/components/StatsRow.tsx`, `src/components/SoulsBar.tsx`, `src/components/SubjectGrid.tsx`, `src/components/StatCard.tsx`, `src/components/TopBar.tsx`, `src/components/AppHeader.tsx`, `src/components/FloatingAddButton.tsx`, `src/components/DaysLeftChip.tsx` (folded into `SubjectCard`'s exam-date chip), `src/utils/dashboardStats.ts`, `src/utils/soulsSaved.ts`, `src/utils/highestCurse.ts` (superseded by Feats/Witching-Hour logic — confirm no other callers before deleting) — superseded by the new shell/cards. `Dashboard.tsx` itself is replaced by `AppShell.tsx`.
- Any "old ghost background" shapes referenced by Requirement 2.4: the current `BackgroundWisps.tsx` renders faint drifting *wisps* (not ghost silhouettes) and is kept as part of `AtmosphereLayer`; if a separate ghost-silhouette background exists under a different name it is removed, but no such component was found in the current tree — this requirement is satisfied by confirming `AtmosphereLayer` keeps only the wisp/fog/stars/moon decorations already in place.
- `EmptyState.tsx`, `TopicList.tsx`, `TopicItem.tsx`, `TopicChip.tsx`, `CurseMeter.tsx`, `CurseLevelBadge.tsx`, `Tombstone.tsx`, `AddTopicForm.tsx` are **kept** (reused by `SubjectCard`/`RitualChecklist`/`AddSubjectDrawer`).

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage.setItem("dead-week:grimoire", ...)` throws | Catch; keep in-memory `GameState`; surface a Toast ("Could not save progress..."); continue (Req 12.10). |
| `"dead-week:grimoire"` missing / unparseable / wrong field types | `loadGameStore` falls back to per-field defaults via `mergeWithDefaults`; never throws (Req 12.9). |
| Web Audio API unavailable or `AudioContext`/`resume()` throws | `useAmbientSound` catches the error, keeps `ambientSoundOn: false`, and reports a Toast via callback (Req 4.7). |
| Stir Cauldron pressed with any ingredient at 0 | Button is disabled client-side; `drinkCauldron()` is a no-op guard as defense in depth (Req 7.4). |
| Claim Rite pressed twice same local day | `claimDailyRite` is a no-op if `dailyRiteClaimedDate === today`; button is also disabled (Req 3.7-3.8). |
| Inscribe with empty/too-long/duplicate name | `useSubjects().addTopic` returns the existing validation error string; `RitualChecklist` shows it inline, no Topic added (Req 10.12). |
| No Subjects exist | `RitualChecklist` disables "Inscribe" and shows the "carve a tombstone first" prompt; `SubjectsOfTheCrypt` shows `EmptyState` (Req 5.13, 10.13). |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Witching Hour picks the nearest non-past exam

For any list of Subjects and any reference time `now`, `witchingHourFor` returns `null` if and only if no Subject's `examDate` is on or after `now`'s calendar day; otherwise the returned days/hours are non-negative and correspond to the Subject with the earliest `examDate` among those on or after `now`'s calendar day.

**Validates: Requirements 3.4, 3.5**

### Property 2: Level progress is always well-formed and monotonic

For any non-negative total XP, `levelProgressFor` returns a `level >= 1`, `xpIntoLevel` in `[0, xpForLevel)`, and `percent` in `[0, 100]`; for any two totals `a < b`, the resulting `level` for `b` is never less than the resulting `level` for `a`.

**Validates: Requirements 3.6, 12.4**

### Property 3: Claiming the daily rite is idempotent per local day

For any `GameState` and any date, calling `claimDailyRite` twice on the same local date adds 50 XP exactly once and leaves `dailyRiteClaimedDate` equal to that date after both calls.

**Validates: Requirements 3.7, 3.8**

### Property 4: Studying a topic grants surge-adjusted XP and leaves unstudying unchanged

For any `GameState` and any transition of a topic's studied flag, marking a topic studied (false → true) increases XP by exactly `xpForStudyAction(cursedSurge)`, and marking a topic unstudied (true → false) leaves XP unchanged.

**Validates: Requirements 12.1, 12.3**

### Property 5: Streak transitions follow the day-difference rule

For any `lastActiveDate`, `today`, and `currentStreak`, `streakFor` returns `currentStreak` unchanged when the day difference is 0, `currentStreak + 1` when the difference is 1, and `1` when the difference is greater than 1 (or `lastActiveDate` is `null`).

**Validates: Requirements 12.5, 12.6, 12.7**

### Property 6: GameState round-trip through localStorage preserves values

For any valid `GameState`, serializing it via `saveGameStore` and reading it back via `loadGameStore` produces a structurally equivalent `GameState`.

**Validates: Requirements 12.8**

### Property 7: Malformed stored data falls back to defaults without throwing

For any JSON-serializable value with missing fields, wrong-typed fields, or that is not an object at all, `loadGameStore`/`mergeWithDefaults` never throws and returns a `GameState` where every field matches its expected type, substituting defaults field-by-field.

**Validates: Requirements 12.9**

### Property 8: Cauldron ingredients rotate round-robin and only change on studying

For any sequence of topic study/unstudy actions, each studied (false → true) transition increases exactly one ingredient count by 1, cycling through Eye of Newt, Cold Brew and Pumpkin Ash in order across successive calls, and unstudy transitions leave all ingredient counts unchanged.

**Validates: Requirements 7.2, 7.5**

### Property 9: Drinking the cauldron requires and consumes all three ingredients atomically

For any `GameState`, `drinkCauldron` subtracts exactly 1 from each ingredient and increments `brewsDrunk` by 1 only when every ingredient count is at least 1 beforehand; otherwise it is a no-op and all counts are unchanged.

**Validates: Requirements 7.3, 7.4**

### Property 10: Subject code derivation is deterministic and bounded

For any Subject name, `subjectCode` returns a string composed of at most 3 uppercase letters followed by at most one run of digits taken from the name, and is deterministic for the same input.

**Validates: Requirements 5.3**

### Property 11: Next-ritual selection matches the first unstudied topic

For any list of Topics, `nextUnstudiedTopic` returns the name of the first Topic whose `studied` flag is false, or `"All rites performed"` when every Topic is studied (including the empty list).

**Validates: Requirements 5.8, 5.9**

### Property 12: CRITICAL badge threshold matches curse level exactly

For any integer curse level in `[0, 100]`, the CRITICAL badge is shown if and only if the curse level is strictly greater than 75.

**Validates: Requirements 5.7**

### Property 13: Ritual status is a pure function of studied flag and time-to-exam

For any studied flag, exam date, and reference time, `ritualStatus` returns `'Exorcised'` whenever studied is true; otherwise it returns `'Urgent'` when the exam is within 48 hours of the reference time and `'Pending'` otherwise.

**Validates: Requirements 10.4, 10.5, 10.6**

### Property 14: Feat progress values are always within [0, 100] and feats unlock exactly at 100

For any combination of Subjects and `GameState`, every value returned by `computeFeats` is an integer in `[0, 100]`, and a Feat is marked unlocked if and only if its progress equals 100.

**Validates: Requirements 8.3, 8.4, 8.5, 8.6, 8.7**

## Testing Strategy

### Unit Tests (Vitest)

Concrete examples and edge cases, mirroring the existing project's test style (`*.test.ts(x)` colocated with source):

- `levelCurve.test.ts` — exact XP thresholds (2400, 2800, ...), level 1/2/3 boundaries, rank titles.
- `gameStore.test.ts` — `xpForStudyAction` with/without surge (10 vs 12), `streakFor` boundary days (0, 1, 2), ingredient rotation sequence (0,1,2,0,...), `claimDailyRite` same-day no-op, `drinkCauldron` with a zero ingredient.
- `feats.test.ts` — each of the 12 feats at 0%, partial, and 100% with concrete `GameState`/`subjects` fixtures; Toast-worthy unlock transition.
- `witchingHour.test.ts` — no-subjects case, all-past case, exam exactly today, tie-break between two same-day exams.
- `subjectCode.test.ts` — names with no digits, multiple digit runs, fewer than 3 letters, non-ASCII input.
- `ritualStatus.test.ts` — boundary at exactly 48 hours.
- `useAmbientSound` / Ambient Sound Toast — mock `AudioContext` throwing, assert Toast callback invoked and state stays off.
- `RitualChecklist`, `HauntedCauldron`, `ArcaneFeats`, `CovenPanel`, `AddSubjectDrawer` — rendering/interaction tests with `@testing-library/react`, reusing the project's existing patterns (see `SubjectModal.test.tsx`, `Tombstone.test.tsx`).
- Integration/example test confirming a sequence of `useGameStore` operations never calls `localStorage.setItem`/`getItem` with `"dead-week:subjects"` (Req 12.11).

### Property-Based Tests (fast-check)

Minimum 100 iterations each, tagged per the project's existing convention (see `CurseMeter.property.test.tsx`, `SubjectModal.property.test.tsx`):

| Property | Tag |
|---|---|
| Property 1 — Witching Hour nearest exam | `Feature: grimoire-dashboard, Property 1: witching hour picks the nearest non-past exam` |
| Property 2 — Level progress well-formed/monotonic | `Feature: grimoire-dashboard, Property 2: level progress is always well-formed and monotonic` |
| Property 3 — Daily rite idempotent | `Feature: grimoire-dashboard, Property 3: claiming the daily rite is idempotent per local day` |
| Property 4 — Study XP gain / unstudy no-op | `Feature: grimoire-dashboard, Property 4: studying grants surge-adjusted xp, unstudying is a no-op` |
| Property 5 — Streak day-difference rule | `Feature: grimoire-dashboard, Property 5: streak transitions follow the day-difference rule` |
| Property 6 — GameState round trip | `Feature: grimoire-dashboard, Property 6: gamestate round-trip through localstorage preserves values` |
| Property 7 — Malformed data falls back safely | `Feature: grimoire-dashboard, Property 7: malformed stored data falls back to defaults without throwing` |
| Property 8 — Ingredient rotation | `Feature: grimoire-dashboard, Property 8: cauldron ingredients rotate round-robin and only change on studying` |
| Property 9 — Atomic cauldron drink | `Feature: grimoire-dashboard, Property 9: drinking the cauldron requires and consumes all three ingredients atomically` |
| Property 10 — Subject code deterministic | `Feature: grimoire-dashboard, Property 10: subject code derivation is deterministic and bounded` |
| Property 11 — Next ritual selection | `Feature: grimoire-dashboard, Property 11: next-ritual selection matches the first unstudied topic` |
| Property 12 — CRITICAL badge threshold | `Feature: grimoire-dashboard, Property 12: critical badge threshold matches curse level exactly` |
| Property 13 — Ritual status derivation | `Feature: grimoire-dashboard, Property 13: ritual status is a pure function of studied flag and time-to-exam` |
| Property 14 — Feat progress bounds/unlock | `Feature: grimoire-dashboard, Property 14: feat progress values are always within range and unlock exactly at 100` |

### Integration / Manual Checks

- Resize to 1023px/1024px to confirm the Sidebar/drawer breakpoint (Req 14.1-14.2) and 320px for no horizontal scroll (Req 14.3).
- Keyboard-only walkthrough of the Sidebar Drawer and Add Subject Drawer focus traps (reusing the existing `useFocusTrap` test coverage as the base guarantee).
- `prefers-reduced-motion: reduce` smoke check across Wisp floating, flicker, drawer sliding, XP pop-ups and Wisp Card tip rotation (Req 14.7, 11.3).
- Axe/Lighthouse pass targeting 0 critical violations, plus a manual contrast check of body text (Req 13.5).
