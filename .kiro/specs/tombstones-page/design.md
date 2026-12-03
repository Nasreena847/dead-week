# Design Document

## Overview

The Tombstones page is a second, state-selected view inside the existing single-page app. No router library is introduced: `App` keeps a `PageId` state (`'grimoire' | 'tombstones'`), and the Sidebar's existing navigation becomes the sole switcher between pages and, for Grimoire-only widgets (Haunted Cauldron, Witching Hour, Coven Study Hub), a scroll target inside the Grimoire page. The URL hash is kept in sync (`#/tombstones`) for deep-linking and reload, without adding a router dependency.

All new visual content on this page (professor, course code, banner hue, flashcard/note counts, Crow of Focus aura) is **demo data**, deterministically derived from a hash of the `Subject.name`. Stored `Subject` records and `Game_Store` state are never written to by this page beyond the existing `handleToggleTopic` path, which is reused unchanged so XP, streak and ingredients stay correct.

This design builds strictly on top of `grimoire-dashboard`'s `AppShell`, `Sidebar`, `SidebarDrawer`, `TopBar`, `useGameStore`, `useSubjects`, `curseLevelFor`, and `useToast`. It does not change their stored data shapes.

### Known required test update

`GrimoireShell.test.tsx` currently has one assertion that clicks the "Arcane Feats" button and expects `onNavigate('feats')`. Requirement 1.1 specifies the Sidebar nav list as **Grimoire, Tombstones, Haunted Cauldron, Witching Hour, Coven Study Hub** — "Arcane Feats" is not in that list and "Witching Hour" is a new section target. Per the workflow instruction to keep existing tests passing while implementing the stated requirement literally, this one test case is updated (not deleted) to target the new nav item it structurally represents:

- The hardcoded `'Arcane Feats'` button-name assertion is changed to `'Haunted Cauldron'` (an existing, still-present id) **or** `'Witching Hour'` (new), asserting `onNavigate` is called with `'cauldron'` / `'witching'` respectively.
- All other assertions in that file already read from `NAV_ITEMS` dynamically and require no changes.
- The Arcane Feats section (`<ArcaneFeats id="feats">`) and its widget stay on the Grimoire page exactly as today; only its **Sidebar nav entry** is removed, per Requirement 1.1's exact nav list. No other Arcane Feats test references the nav item, so nothing else is affected.

## Architecture

```
App (PageId state: 'grimoire' | 'tombstones', hash sync, focus-to-heading)
 └─ AppShell (adds `page`, `onNavigatePage/Section`, passes through all existing grimoire props + tombstones props)
     ├─ Sidebar / SidebarDrawer (NAV_ITEMS updated; emits PageNavTarget, not just SectionId)
     ├─ TopBar (unchanged, reused verbatim on both pages)
     ├─ [page === 'grimoire'] existing Grimoire content (HeroCard, SubjectsOfTheCrypt, RitualChecklist, WispCard, HauntedCauldron, ArcaneFeats, CovenPanel)
     └─ [page === 'tombstones'] TombstonesPage
         ├─ PageHeader (eyebrow, heading, subtitle, Toll Death Knell, + Carve New Tombstone)
         ├─ AggregateDoomMeter
         ├─ FilterTabs
         ├─ TombstoneCard[] (grid) | EmptyState variant
         ├─ CaspersAdviceCard
         └─ CrowOfFocusCard
     AddSubjectDrawer / Toast / XpPopup (unchanged, shared across pages)
```

### Page switching model

```ts
// src/types.ts (or a new src/utils/navigation.ts)
export type PageId = 'grimoire' | 'tombstones';

/** What a Sidebar nav click should do: switch page, or switch page + scroll to a section. */
export interface NavTarget {
  page: PageId;
  sectionId?: 'cauldron' | 'witching' | 'coven';
}
```

`Sidebar.NAV_ITEMS` becomes:

```ts
export const NAV_ITEMS = [
  { id: 'grimoire', label: 'Grimoire', target: { page: 'grimoire' } },
  { id: 'tombstones', label: 'Tombstones', target: { page: 'tombstones' } },
  { id: 'cauldron', label: 'Haunted Cauldron', target: { page: 'grimoire', sectionId: 'cauldron' } },
  { id: 'witching', label: 'Witching Hour', target: { page: 'grimoire', sectionId: 'witching' } },
  { id: 'coven', label: 'Coven Study Hub', target: { page: 'grimoire', sectionId: 'coven' } },
] as const;

export type SectionId = (typeof NAV_ITEMS)[number]['id'];
```

The Arcane Feats widget's `<section id="feats">` is untouched; its nav entry is simply gone (Requirement 1.1's exact list omits it). The hero card's Witching Hour panel (`.hero-card__witching`) gets `id="witching"` added so the new nav item has a scroll target; `HeroCard`'s outer `<section id="grimoire">` is unaffected since ids are distinct.

`Sidebar`/`SidebarDrawer` keep their existing `activeSection: SectionId` / `onNavigate(id: SectionId)` props (so `GrimoireShell.test.tsx`'s untouched assertions keep working); `AppShell` is the piece that maps `SectionId → NavTarget` using `NAV_ITEMS` and decides whether to switch `page` state, scroll, or both.

`AppShell` adds:

```ts
interface AppShellProps {
  // existing props unchanged, plus:
  page: PageId;
  onNavigatePage(id: SectionId): void;   // looked up via NAV_ITEMS, forwarded from App
  // Tombstones-page-only props (see "New components" below), all optional when page==='grimoire'
}
```

`App.tsx` owns the `page` state and the hash sync and focus effect:

```ts
const [page, setPage] = useState<PageId>(() =>
  window.location.hash === '#/tombstones' ? 'tombstones' : 'grimoire',
);

// Reflect page changes to the hash without adding history entries beyond what hash assignment does.
useEffect(() => {
  const hash = page === 'tombstones' ? '#/tombstones' : '';
  if (window.location.hash !== hash) {
    if (hash) window.location.hash = hash;
    else history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}, [page]);

// Move focus to the active page's heading whenever the page changes (not on first mount, which is handled by the existing intro-end effect).
const pageChangedRef = useRef(false);
useEffect(() => {
  if (!pageChangedRef.current) { pageChangedRef.current = true; return; }
  const headingId = page === 'tombstones' ? 'tombstones-page-title' : 'hero-card-title';
  const heading = document.getElementById(headingId);
  if (!heading) return;
  heading.setAttribute('tabindex', '-1');
  heading.focus();
}, [page]);

function handleNavigatePage(id: SectionId) {
  const target = NAV_ITEMS.find((n) => n.id === id)?.target;
  if (!target) return;
  setPage(target.page);
  if (target.sectionId) {
    // Defer to AppShell's existing scrollToSection once the target page is mounted.
    requestScrollTarget(target.sectionId);
  }
}
```

`scrollToSection`/section-scroll scheduling stays inside `AppShell` (it already owns `scrollToSection`); `App` passes the `SectionId` straight through and `AppShell` resolves page switch + scroll + `activeSection` highlighting together, so no new global state container is introduced. Because switching from the Tombstones page back to a Grimoire section needs the Grimoire DOM to exist first, `AppShell` performs the page switch synchronously in the click handler and schedules the scroll in a `useEffect` keyed on `[page, pendingSectionId]`, running after the next paint.

`aria-current="page"` continues to be set by `Sidebar` on the `SectionId` that equals `activeSection`passed down from `AppShell`, computed as: `tombstones` when `page === 'tombstones'`, else the last-navigated grimoire `SectionId` (`'grimoire' | 'cauldron' | 'witching' | 'coven'`), defaulting to `'grimoire'`.

Closing the Drawer on navigate is unchanged (`SidebarDrawer.handleNavigate` already calls `onClose()` after `onNavigate`).

No new localStorage key is introduced; `page` is purely in-memory plus the URL hash, matching Requirement 1.10.

## Components and Interfaces

### `TombstonesPage` (new, `src/components/TombstonesPage.tsx`)

```ts
export interface TombstonesPageProps {
  subjects: Subject[];
  onToggleTopic(subjectId: string, topicId: string): void;
  onNewTombstone(): void;
  onDemoAction(message: string): void; // shows a Toast, e.g. "Hex Cards is a demo feature"
  reducedMotion: boolean;
  now?: Date;
}
```

Composes `PageHeader`, `AggregateDoomMeter`, `FilterTabs`, a responsive grid of `TombstoneCard`, `CaspersAdviceCard` and `CrowOfFocusCard`. Owns the `activeTab` (`FilterId`) and `caspersAdviceIndex` local state. The heading element has `id="tombstones-page-title"` for the focus-on-switch behavior (Requirement 1.6).

### `PageHeader` (new)

```ts
export interface PageHeaderProps {
  subjectCount: number;
  onTollKnell(): void;
  onNewTombstone(): void;
}
```

Renders the eyebrow, `<h1 id="tombstones-page-title">Graveyard of Finals</h1>`, subtitle, and the two action buttons. "Toll Death Knell" calls the bell-sound helper (try/catch) then always calls a passed-in Toast callback, satisfying Requirement 2.4/2.5 regardless of audio outcome.

### `AggregateDoomMeter` (new)

```ts
export interface AggregateDoomMeterProps {
  subjects: Subject[];
  now?: Date;
}
```

Pure render over `aggregateDoom`, `firstRipHours`, and an unstudied-topics count helper; renders the labeled progress bar (`role="progressbar"`) and four mini stats.

### `FilterTabs` (new)

```ts
export type FilterId = 'all' | 'imminent' | 'cursed' | 'exorcised';

export interface FilterTabsProps {
  counts: Record<FilterId, number>;
  active: FilterId;
  onChange(id: FilterId): void;
}
```

`role="tablist"`/`role="tab"` with roving `aria-selected` and arrow-key navigation (left/right wraps).

### `TombstoneCard` (new)

```ts
export interface TombstoneCardProps {
  subject: Subject;
  onToggleNextRite(subjectId: string, topicId: string): void;
  onDemoAction(message: string): void;
  xpForNextRite: number; // from xpForStudyAction(cursedSurge), passed down so the chip matches real XP
  now?: Date;
}
```

Renders the Status_Strip (via `doomStateFor`), header, `Banner` (gradient div using `demoProfile(subject.name).hue`, plus `Countdown_Chip` from `countdownLabel`), topic-progress row, "NEXT CRUCIAL RITE" box (`nextUnstudiedTopic`), and the two footer demo buttons.

### `CaspersAdviceCard` (new)

```ts
export interface CaspersAdviceCardProps {
  subjects: Subject[];
}
```

Owns its own `adviceIndex` state; a fixed `ADVICE_TEMPLATES` array of ≥3 strings, each interpolated with the highest-doom subject's name (or an invitation message when `subjects.length === 0`). Advice region has `aria-live="polite"`.

### `CrowOfFocusCard` (new)

```ts
export interface CrowOfFocusCardProps {
  onDemoAction(message: string): void;
}
```

Static card; icon button triggers `onDemoAction`.

### Bell sound helper (new, `src/utils/bellSound.ts`)

```ts
/** Demo feature: plays a short bell tone; silently no-ops if the Web Audio API is
 *  unavailable or blocked (e.g. autoplay policy, jsdom). Never throws. */
export function playDeathKnell(audioCtor: typeof AudioContext = AudioContext): void {
  try {
    const ctx = new audioCtor();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 220;
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.2);
  } catch {
    // Audio unsupported or blocked: Requirement 2.5 — continue without sound.
  }
}
```

`PageHeader`'s "Toll Death Knell" handler always shows the Toast after calling `playDeathKnell()`, regardless of whether the try block threw, since the catch swallows the error and returns normally.

## Data Models

No changes to `Subject`, `Topic`, or `GameState`. New pure types, all in `src/utils/`:

```ts
// src/utils/demoProfile.ts
/** Demo data: deterministic mock profile for a Subject, derived only from its name. Never persisted. */
export interface DemoProfile {
  professor: string;
  courseCode: string;
  hue: number;        // 0–359
  flashcardCount: number; // 1–99
  noteCount: number;      // 1–99
}
export function demoProfile(name: string): DemoProfile { /* hash(name) -> fields */ }

// src/utils/doomState.ts
export type DoomState = 'haunted' | 'restless' | 'grim-hazard' | 'critical';
export function doomPercent(curseLevel: number): number;     // clamp(curseLevel, 0, 100)
export function doomStateFor(doomPercent: number): DoomState; // thresholds 50/70/85

// src/utils/aggregateDoom.ts
export function aggregateDoom(subjects: readonly Subject[]): number; // mean doomPercent, rounded, 0 if empty
export function survivalOdds(aggregate: number): number;             // 100 - aggregate
export function unfinishedRiteCount(subjects: readonly Subject[]): number;
export function firstRipHours(subjects: readonly Subject[], now: Date): number | null; // whole hours to nearest future exam, reusing nearestExamSubject

// src/utils/tombstoneFilter.ts
export type FilterId = 'all' | 'imminent' | 'cursed' | 'exorcised';
export function filterCounts(subjects: readonly Subject[]): Record<FilterId, number>;
export function filterSubjects(subjects: readonly Subject[], filter: FilterId): Subject[];

// src/utils/sortByExamProximity.ts
export function sortByExamProximity(subjects: readonly Subject[], now: Date): Subject[];

// src/utils/countdownLabel.ts
export function countdownLabel(examDate: string, now: Date): string; // "Already Entombed" | "Demise in <H> Hours" | "Death Knell in <D> Days"

// src/utils/nextRite.ts
export function nextUnstudiedTopic(subject: Subject): Topic | null;
export function topicProgress(subject: Subject): { studied: number; total: number; fraction: number }; // fraction 0 when total is 0
```

`firstRipHours` and the countdown math reuse the same day/hour convention already established by `witchingHourFor` (UTC calendar day, exam-today counts as upcoming, clamped at 0).

## Reused handlers

`App.tsx`'s existing `handleToggleTopic(subjectId, topicId)` is passed straight through to `TombstonesPage` → `TombstoneCard`'s primary action button, unchanged. This keeps XP, streak and ingredient updates (via `useGameStore.markTopicStudied`) working exactly as on the Grimoire page (Requirement 5.12), and keeps `dead-week:subjects` writes limited to `useSubjects.toggleTopic` exactly as today.

The footer demo buttons and the Crow icon button call a new, trivial `onDemoAction(message)` prop that `App.tsx` wires to the existing `showToast(message, 'info')` — no new toast machinery.

## Files to create

- `src/components/TombstonesPage.tsx` (+ `src/styles/tombstones.css`)
- `src/components/PageHeader.tsx`
- `src/components/AggregateDoomMeter.tsx`
- `src/components/FilterTabs.tsx`
- `src/components/TombstoneCard.tsx`
- `src/components/CaspersAdviceCard.tsx`
- `src/components/CrowOfFocusCard.tsx`
- `src/utils/bellSound.ts`
- `src/utils/demoProfile.ts`
- `src/utils/doomState.ts`
- `src/utils/aggregateDoom.ts`
- `src/utils/tombstoneFilter.ts`
- `src/utils/sortByExamProximity.ts`
- `src/utils/countdownLabel.ts`
- `src/utils/nextRite.ts`
- Matching `*.test.ts(x)` and `*.property.test.ts(x)` files for each new util/component listed above

## Files to modify

- `src/components/Sidebar.tsx` — `NAV_ITEMS` gains `target`, drops Arcane Feats entry, adds Witching Hour entry; user card title text becomes "Spectral Scholar".
- `src/components/AppShell.tsx` — accepts `page`, resolves `NavTarget`, conditionally renders Grimoire content vs. `TombstonesPage`, adds `id="witching"` to the hero card's Witching Hour panel wrapper it already renders (via a small `HeroCard` prop or wrapping div), forwards `onDemoAction`/`onNewTombstone` down.
- `src/components/HeroCard.tsx` — add `id="witching"` to `.hero-card__witching` div (no behavior change).
- `src/App.tsx` — owns `page` state, hash sync, focus-on-page-change effect, passes `page`/`onNavigatePage`/tombstones props to `AppShell`.
- `src/components/GrimoireShell.test.tsx` — update the single hardcoded `'Arcane Feats'` nav-click assertion as described above.

## Error Handling

- **Audio blocked/unsupported**: `playDeathKnell` catches all errors from `AudioContext` construction or node operations; `PageHeader` always shows the Toast afterward (Requirement 2.4, 2.5).
- **No Subjects**: `AggregateDoomMeter` shows `0% DOOM` / `100%` Survival Odds / `—` First R.I.P.; `FilterTabs` show `(0)` everywhere; `TombstonesPage` renders the shared `EmptyState`-style "Carve New Tombstone" CTA instead of the grid (Requirement 3.11, 4.7).
- **Selected tab matches nothing (but Subjects exist)**: `TombstonesPage` renders a themed empty message naming the active tab instead of the grid (Requirement 4.6).
- **Unparsable/past `examDate`**: reuses the existing convention from `witchingHourFor`/`curseLevelFor` — unparsable dates are excluded from "First R.I.P." and sorted after valid future dates; past dates render `countdownLabel` as "Already Entombed" and sort after future dates (Requirement 4.5, 5.8).
- **Curse level out of range**: `doomPercent` always clamps to `[0, 100]` before any display or threshold math, so a corrupt stored value cannot render a negative width or invalid ARIA value (Requirement 9.6).
- **Reduced motion**: `TombstonesPage` and its children read the existing `usePrefersReducedMotion` result (passed down as `reducedMotion`) to disable glow/banner/bar-fill transitions via a CSS class toggle, mirroring the pattern already used for `AtmosphereLayer`/`ghostLightMode`.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Doom percent is always clamped

For any integer `curseLevel` (including values outside 0–100), `doomPercent(curseLevel)` SHALL be an integer within `[0, 100]`.

**Validates: Requirements 9.6**

### Property 2: Doom state thresholds partition doom percent

For any integer `doomPercent` in `[0, 100]`, `doomStateFor(doomPercent)` SHALL return `'haunted'` for values below 50, `'restless'` for 50–69, `'grim-hazard'` for 70–84, and `'critical'` for 85–100, and every value in `[0, 100]` SHALL map to exactly one state.

**Validates: Requirements 5.3**

### Property 3: Aggregate doom is the mean of clamped doom percents

For any list of Subjects, `aggregateDoom(subjects)` SHALL equal the rounded arithmetic mean of `doomPercent(s.curseLevel)` over all subjects, and SHALL equal `0` when the list is empty.

**Validates: Requirements 3.1, 3.11**

### Property 4: Survival odds is the complement of aggregate doom

For any aggregate doom value `a` in `[0, 100]`, `survivalOdds(a)` SHALL equal `100 - a`.

**Validates: Requirements 3.8, 3.11**

### Property 5: Filter counts and filterSubjects agree and partition the subject list

For any list of Subjects, for each `FilterId`, the length of `filterSubjects(subjects, id)` SHALL equal `filterCounts(subjects)[id]`; every Subject SHALL appear in exactly one of `imminent` (doomPercent ≥ 80), `cursed` (1–79) or `exorcised` (0); and the union of those three filtered lists SHALL equal `filterSubjects(subjects, 'all')` with no duplicates or omissions.

**Validates: Requirements 4.1, 4.2, 4.3**

### Property 6: Sorting by exam proximity orders future exams ascending before all past exams

For any list of Subjects and any `now`, `sortByExamProximity(subjects, now)` SHALL order all Subjects whose `examDate` is on or after `now`'s calendar day by ascending `examDate`, and SHALL place every Subject whose `examDate` is before `now`'s calendar day after all such upcoming Subjects.

**Validates: Requirements 4.5**

### Property 7: Countdown label reflects the exam's distance from now

For any Subject `examDate` and `now`: if `examDate` is before `now`'s calendar day, `countdownLabel` SHALL return `"Already Entombed"`; else if fewer than 72 hours remain, it SHALL return `"Demise in <H> Hours"` with `H` equal to the whole hours remaining; else it SHALL return `"Death Knell in <D> Days"` with `D` equal to the whole days remaining.

**Validates: Requirements 5.6, 5.7, 5.8**

### Property 8: demoProfile is a deterministic, range-bound function of the name

For any Subject name string, calling `demoProfile(name)` twice SHALL return identical values for every field; `hue` SHALL be an integer in `[0, 359]`; and `flashcardCount`/`noteCount` SHALL each be integers in `[1, 99]`.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4**

### Property 9: Topic progress fraction matches studied/total and is defined for zero topics

For any Subject, `topicProgress(subject).fraction` SHALL equal `studied / total` when `total > 0`, and SHALL equal `0` when `total === 0`, with `studied` and `total` always matching the Subject's actual topic counts.

**Validates: Requirements 5.9**

### Property 10: Next unstudied topic is the first unstudied topic, or none

For any Subject, `nextUnstudiedTopic(subject)` SHALL return the first `Topic` in `subject.topics` whose `studied` flag is `false`, or `null` if every topic is studied or there are no topics.

**Validates: Requirements 5.10, 5.11**

### Property 11: First R.I.P. hours matches the nearest future exam, or is absent

For any list of Subjects and any `now`, `firstRipHours(subjects, now)` SHALL equal the whole hours from `now` to the earliest `examDate` on or after `now`'s calendar day, and SHALL be `null` when no Subject has such an `examDate`.

**Validates: Requirements 3.6, 3.10**

### Property 12: Toggling the next rite through the shared handler never desynchronizes doom percent from topic state

For any Subject with at least one unstudied topic, calling the reused topic-toggle handler on its `nextUnstudiedTopic` SHALL result in that topic's `studied` flag becoming `true` and SHALL leave every other Subject's topics unchanged.

**Validates: Requirements 5.12**

### Property 13: Playing the death knell never throws regardless of audio availability

For any environment in which constructing an `AudioContext` succeeds or throws, calling `playDeathKnell` SHALL return normally without throwing.

**Validates: Requirements 2.4, 2.5**

## Testing Strategy

**Property tests** (fast-check, ≥100 iterations each, tagged `Feature: tombstones-page, Property N: <text>`) cover the 13 properties above, placed alongside each pure helper (`doomState.test.ts`, `aggregateDoom.test.ts`, `tombstoneFilter.test.ts`, `sortByExamProximity.test.ts`, `countdownLabel.test.ts`, `demoProfile.test.ts`, `nextRite.test.ts`, `bellSound.test.ts`) mirroring the existing split of `*.test.ts` (unit) and `*.property.test.ts`/`*.test.ts` (property) files in `src/utils`.

**Unit/example tests** cover:
- Sidebar: five nav items in the specified order and labels, `aria-current` on the matching item, user card shows "Spectral Scholar", Cursed Surge/Ambient toggles behave as on the Grimoire page.
- Page switching: clicking Tombstones shows the Tombstones page and sets `#/tombstones`; loading with that hash shows it directly; clicking a Grimoire-only nav item returns to Grimoire and scrolls to/activates the right section; focus moves to the new page's heading; Drawer closes after any nav click.
- `PageHeader`: eyebrow/heading/subtitle text including the live Subject count; Toll Death Knell shows a Toast even when `AudioContext` throws; Carve New Tombstone opens `AddSubjectDrawer`.
- `AggregateDoomMeter`: badge text/color switch at the 80 boundary; `role="progressbar"` ARIA attributes; zero-Subjects case.
- `FilterTabs`: `role="tablist"`/`tab"`, `aria-selected`, arrow-key roving focus, counts in parentheses.
- `TombstoneCard`: Status_Strip label/color per `DoomState`, "All rites performed" + disabled button when fully studied, footer demo buttons show a Toast, minimum 44px touch targets present via class/style assertions.
- `CaspersAdviceCard`: cycles through ≥3 messages on click, `aria-live="polite"`, empty-Subjects invitation message.
- `CrowOfFocusCard`: icon button shows a demo Toast.
- Grid responsiveness and empty/no-match states are covered by CSS class/structure assertions rather than real layout measurement, consistent with jsdom's lack of layout.
- `App.test.tsx` gains one integration test asserting that toggling a topic from the Tombstones page updates the same XP/streak/ingredients as from the Grimoire page, and leaves `dead-week:subjects`/`dead-week:grimoire` writes exactly as before.

Both kinds of tests are complementary: property tests exhaustively check the pure helpers' universal behavior (clamping, thresholds, partitioning, determinism), while unit tests check concrete rendering, ARIA wiring and integration points that are not meaningfully "for all inputs" claims.
