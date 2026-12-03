# Design Document

## Overview

The Witching Hour page is a new top-level page (`PageId = 'witching'`) reached from the Sidebar and from the hash `#/witching`. It reuses the existing page-shell pattern (`AppShell` branches on `page`, renders `TopBar` + `Sidebar` + a page component) already used for `tombstones` and `cauldron`. All new logic lives in small pure helper modules under `src/utils/` (testable without rendering) and small presentational components under `src/components/`, each with its own CSS file under `src/styles/`.

No new localStorage keys are introduced. The page reads `subjects` and existing handlers from `App`/`AppShell` and renders everything else from pure, deterministic Mock_Content generators seeded only by a Subject's `name` or by a date, never by `Math.random()` or ambient state.

## Architecture

```
App.tsx
 ├─ PageId: 'grimoire' | 'tombstones' | 'cauldron' | 'witching'
 ├─ hashRouting.ts: '#/witching' <-> 'witching'
 ├─ PAGE_HEADING_IDS['witching'] = 'witching-page-title'
 └─ AppShell.tsx
     ├─ activeSection: adds 'witching' branch (page === 'witching' ? 'witching' : ...)
     └─ main content: page === 'witching' ? <WitchingPage ... /> : ...

WitchingPage.tsx (src/components/WitchingPage.tsx)
 ├─ CountdownMatrix.tsx
 ├─ BurdenPanel.tsx
 ├─ LunarStrip.tsx
 │   └─ DayCard.tsx  (x7)
 ├─ RitesList.tsx
 │   └─ ExamCard.tsx (xN, contains Purge_Button)
 ├─ SurvivalAlchemist.tsx
 ├─ PerpetualCandelabra.tsx
 ├─ CasperFamiliarCard.tsx
 └─ BellTollFooter.tsx

Pure helpers (src/utils/):
 ├─ examWeek.ts            examWeek(subjects, now) -> Date[7]
 ├─ countdownParts.ts       countdownParts(msRemaining) -> {days,hours,mins,secs}; tMinusLabel(ms)
 ├─ moonCycle.ts            moonPhase(date), dayTheme(date)
 ├─ examOrdinal.ts          examOrdinalLabels(examDaysInWeek)
 ├─ isUrgent.ts             isUrgent(msUntil)
 ├─ burdenStats.ts          burdenStats(subjects) -> {percent, purged, milestonesLeft}
 ├─ readiness.ts            readinessPercent(subject), readinessTone(percent)
 ├─ examBadge.ts            examBadge(name)
 ├─ examFacts.ts            examFacts(name) -> {material, durationMin, weightPercent}
 ├─ alchemy.ts              draughtsFor(studyHrs, sleepHrs), sanityFor(studyHrs, sleepHrs)
 ├─ formatHours.ts          formatHours(hrs) -> "6.0 hrs"
 └─ nowCardIndex.ts         nowCardIndex(week, now) -> index | -1

Hooks (src/hooks/):
 ├─ useNow.ts               useNow(intervalMs) -> Date, clears interval on unmount
 └─ useSoundscape.ts        useSoundscape({ onError }) -> { enabled, toggle }, built on audioContext.ts
```

### Reused, unmodified modules

- `sortByExamProximity(subjects, now)` — Exam_Card ordering (Requirement 5.2).
- `nextUnstudiedTopic(topics)` from `src/utils/subjectCode.ts` — Purge_Button target topic.
- `nearestExamSubject(subjects, now)` from `src/utils/witchingHour.ts` — Countdown_Matrix / Casper_Widget source exam.
- `formatExamDate(examDate)` — the "Mon, Dec 15"-style date used on Exam_Card (it already formats via `Intl.DateTimeFormat` with weekday... actually it currently omits weekday, see "New helpers" below for the small addition needed).
- `demoProfile(name)` — location/professor line and course code on Exam_Card.
- `WispSprite` — avatar on Casper_Widget.
- `useToast` / `onToast` — all toast messages.
- `AddSubjectDrawer` open state — "Carve first tombstone" empty-state button, via a new `onOpenAddDrawer` prop threaded the same way `setAddOpen(true)` is already threaded to `TombstonesPage`.

`formatExamDate` currently formats as `"Oct 31, 2025"` (no weekday). Requirement 5.7 needs `"Mon, Dec 15"` (weekday, short month, day, no year). Rather than change the existing, tested function, a new small formatter `examCardDateLabel(examDate)` is added in `src/utils/examFacts.ts` reusing the same UTC-midnight convention as `formatDaysLeft`/`witchingHourFor`.

## Components and Interfaces

### Type and routing changes

`src/types.ts`:
```ts
export type PageId = 'grimoire' | 'tombstones' | 'cauldron' | 'witching';
```

`src/utils/hashRouting.ts` (Map-based, unchanged pattern):
```ts
const HASH_TO_PAGE = new Map<string, PageId>([
  ['#/tombstones', 'tombstones'],
  ['#/cauldron', 'cauldron'],
  ['#/witching', 'witching'],
]);

export function hashForPage(page: PageId): string {
  if (page === 'tombstones') return '#/tombstones';
  if (page === 'cauldron') return '#/cauldron';
  if (page === 'witching') return '#/witching';
  return '';
}
```

`src/App.tsx`: add `witching: 'witching-page-title'` to `PAGE_HEADING_IDS`. No other App change — the existing hash-sync and focus-on-page-change effects are generic over `PageId`.

### Sidebar change

`src/components/Sidebar.tsx`, `NAV_ITEMS`:
```ts
{ id: 'witching', label: 'Witching Hour', target: { page: 'witching' } },
```
`sectionId` is dropped from this entry; the "Coven Study Hub" entry keeps `target: { page: 'grimoire', sectionId: 'coven' }` unchanged (Requirement 1.7). `NavTarget.sectionId` stays `'witching' | 'coven'` in `types.ts` for backward compatibility of the type, but only `'coven'` is produced going forward; narrowing it to `'coven'` only is a reasonable cleanup, done in the same change since `NavTarget` is an internal type with a single producer (`NAV_ITEMS`) and one consumer (`AppShell.handleNavigate`'s `sectionId` branch, which only special-cases Grimoire in-page scrolling).

Because `id: 'witching'` on `NAV_ITEMS` now maps to `target: { page: 'witching' }`, `AppShell.handleNavigate` sends it straight through `onNavigatePage('witching')` instead of the Grimoire-scroll branch — no `AppShell` change needed for the navigation itself, only for the rendering branch below.

### AppShell wiring

`AppShell.tsx`:
- `activeSection` gains a branch: `page === 'witching' ? 'witching' : page === 'tombstones' ? 'tombstones' : page === 'cauldron' ? 'cauldron' : lastGrimoireSection`.
- The `main` content ternary gains a branch for `page === 'witching'`, rendering `<WitchingPage ... />` alongside the existing `cauldron` / `tombstones` / Grimoire branches.
- New props required by `WitchingPage` that `AppShell` already has in scope: `subjects`, `onToggleTopic`, `onToast`, `now`, `prefersReducedMotion` (local variable, already computed). `onOpenAddDrawer` is `() => setAddOpen(true)`, the same closure already passed to `TombstonesPage` and the Grimoire column.
- `WitchingPage` takes no `onDemoAction`; footer/Casper "demo" actions reuse `onToast` directly per Requirements 9.5 and 10.3 (they are single-page actions, not cross-page demo actions like Tombstones' knell).

```tsx
) : page === 'witching' ? (
  <WitchingPage
    subjects={subjects}
    onToggleTopic={onToggleTopic}
    onOpenAddDrawer={() => setAddOpen(true)}
    onToast={props.onToast}
    reducedMotion={prefersReducedMotion}
    now={now}
  />
) : page === 'tombstones' ? (
  ...
```

### WitchingPage

`src/components/WitchingPage.tsx` / `src/styles/witchingPage.css`:

```ts
export interface WitchingPageProps {
  subjects: Subject[];
  onToggleTopic(subjectId: string, topicId: string): void;
  onOpenAddDrawer(): void;
  onToast(message: string): void;
  reducedMotion: boolean;
  /** Injectable clock for tests; defaults to `new Date()`. */
  now?: Date;
}
```

Responsibilities:
- Owns the live clock via `useNow(1000)` when passed no `now` override (tests pass a fixed `now` and the hook is bypassed — see "Testability" below).
- Computes `nearestExamSubject(subjects, now)`, `examWeek(subjects, now)`, `burdenStats(subjects)`, `sortByExamProximity(subjects, now)` once per render and passes results down; no child re-derives these from `subjects` directly, keeping one source of truth for "future vs. past" classification.
- Renders `<h1 id="witching-page-title">Witching Hour</h1>` (may be visually subtle per 12.11), then the two-column responsive layout (`.witching-page__main` / `.witching-page__side`, same CSS-grid-collapse pattern as `AppShell`'s `app-shell__main-col` / `app-shell__side-col`).
- Renders `RitesList`'s empty state (Requirement 11) when `subjects.length === 0` or no subject has a parseable future `examDate`, passing `onOpenAddDrawer`.

### CountdownMatrix

`src/components/CountdownMatrix.tsx` / `src/styles/countdownMatrix.css`:
```ts
export interface CountdownMatrixProps {
  subjects: Subject[];
  now: Date;
  reducedMotion: boolean;
}
```
- Derives `nearestExamSubject(subjects, now)`, then `msRemaining = exam ? Date.parse(exam.examDate) - now.getTime() : null`.
- Calls `countdownParts(msRemaining)` for `{days, hours, mins, secs}`, each pre-formatted to a zero-padded string (days up to 3 digits, others exactly 2).
- Renders four `<FlipDigitGroup>` groups (a small internal, unexported helper, not a separate file — it has no independent correctness properties and is purely presentational) separated by a `:` character between HOURS/MINS/MINS/SECS, and a labelled gap before DAYS.
- The whole digit row is wrapped in one element with `aria-label` set to a single human string (e.g. `"3 days 4 hours 12 minutes 9 seconds remaining"`), and the digit `<span>`s themselves are `aria-hidden="true"` so the live numbers are not announced every second (Requirement 2.10).
- When `reducedMotion` is true, digit groups render with a CSS class that disables the flip/pulse keyframes (Requirement 2.11); digits still update, only the animation is suppressed.
- Date-range chip: `exam ? examWeekRangeLabel(examWeek(subjects, now)) : 'Dec 13–19' /* mock */`.
- No `Nearest_Exam`: shows "No doom foretold" and all-zero digits (this falls out of `countdownParts(null)` below).

### BurdenPanel

`src/components/BurdenPanel.tsx` / `src/styles/burdenPanel.css`:
```ts
export interface BurdenPanelProps {
  subjects: Subject[];
}
```
- Calls `burdenStats(subjects)`, renders title, `role="progressbar"` bar with `aria-valuemin={0}`, `aria-valuemax={100}`, `aria-valuenow={stats.percent}`, and the two captions.

### LunarStrip / DayCard

`src/components/LunarStrip.tsx` / `src/styles/lunarStrip.css`
`src/components/DayCard.tsx` / `src/styles/dayCard.css`:
```ts
export interface LunarStripProps {
  subjects: Subject[];
  now: Date;
}

export interface DayCardProps {
  date: Date;
  now: Date;
  /** Real subject whose examDate falls on this day, if any. */
  examSubject: Subject | null;
  /** "EXAM I" | "EXAM II" | "EXAM III" | null, from examOrdinalLabels. */
  examLabel: string | null;
  isFinal: boolean;
  isToday: boolean;
}
```
- `LunarStrip` computes `week = examWeek(subjects, now)`, builds the per-day exam map (which Subject, if any, has `examDate` on that calendar day — matched by comparing UTC calendar days, same convention as `sortByExamProximity`), computes ordinal labels via `examOrdinalLabels` over the sub-list of week days that hold an exam, and determines `isFinal` for the last such day only when more than one exam day exists in the week.
- Each `DayCard` is a horizontally-scroll-snapped, keyboard-focusable (`tabIndex={0}`) list item; `moonPhase(date)` and `dayTheme(date)` supply the moon name and theme title; when `examLabel` is null it falls back to a fixed, deterministic Mock_Content "study vigil" label chosen by `dayTheme`'s own cycle (no separate function — `dayTheme` already returns a vigil label for non-exam days, documented as mock in its comment).
- Red edge accent class applied when `examSubject` exists and `isUrgent(Date.parse(examSubject.examDate) - now.getTime())` is true.

### RitesList / ExamCard

`src/components/RitesList.tsx` / `src/styles/ritesList.css`
`src/components/ExamCard.tsx` / `src/styles/examCard.css`:
```ts
export interface RitesListProps {
  subjects: Subject[];
  now: Date;
  onToggleTopic(subjectId: string, topicId: string): void;
  onOpenAddDrawer(): void;
  onToast(message: string): void;
}

export interface ExamCardProps {
  subject: Subject;
  now: Date;
  isMostUrgent: boolean;
  onToggleTopic(subjectId: string, topicId: string): void;
  onToast(message: string): void;
}
```
- `RitesList` filters subjects to those with a parseable `examDate`, sorts with `sortByExamProximity(subjects, now)`, and renders one `ExamCard` per result; the count chip counts only subjects whose exam time is `>= now` (future/active), matching the `nearestExamSubject`/`witchingHourFor` "today counts as upcoming" convention. The first future card in sorted order is `isMostUrgent`.
- Empty states (Requirement 11.1/11.3) render inside `RitesList` in place of the list when there are no subjects, or no subject has a parseable `examDate`.
- `ExamCard`:
  - `badge = examBadge(subject.name)`, `facts = examFacts(subject.name)`, `profile = demoProfile(subject.name)`.
  - `past = Date.parse(subject.examDate) < todayUtc(now)` (same convention as `nearestExamSubject`); if past, shows "Already Entombed" instead of the countdown.
  - Otherwise shows `tMinusLabel(Date.parse(subject.examDate) - now.getTime())`, re-rendered once a minute via the parent's shared clock (no own interval — `WitchingPage`'s `useNow(1000)` already ticks; `ExamCard` simply recomputes from `now`, and a `useMemo` keyed on the minute-truncated value avoids unnecessary re-renders, not a correctness requirement).
  - Readiness line uses `readinessPercent(subject)` and `readinessTone(percent)` to pick the dot's color class.
  - Purge_Button: `disabled` + "All rites performed" when `nextUnstudiedTopic(subject.topics)` is null; otherwise calls `onToggleTopic(subject.id, nextUnstudiedTopic(subject.topics)!.id)` then `onToast(`Purged: ${subject.name} — ${topic.name}`)`. Style is primary when `isMostUrgent`, ghost otherwise.

### SurvivalAlchemist

`src/components/SurvivalAlchemist.tsx` / `src/styles/survivalAlchemist.css`:
```ts
export interface SurvivalAlchemistProps {
  /** For tests only; component manages its own state otherwise. */
  initialStudyHours?: number;
  initialSleepHours?: number;
}
```
- Local `useState` for `studyHours` (0–14, step 0.5, default 6.0) and `sleepHours` (3–10, step 0.5, default 6.5); nothing persisted (Requirement 7.7).
- Derives `draughtsFor(studyHours, sleepHours)` and `sanityFor(studyHours, sleepHours)` on every render; displays via `formatHours`.
- Each `<input type="range">` has a matching `<label htmlFor>` and `aria-valuetext={formatHours(value)}`.

### PerpetualCandelabra

`src/components/PerpetualCandelabra.tsx` / `src/styles/perpetualCandelabra.css`:
```ts
export interface PerpetualCandelabraProps {
  reducedMotion: boolean;
  onToast(message: string): void;
}
```
- Wraps `useSoundscape({ onError: onToast })`; toggle button sets `aria-pressed` and label text from `enabled`.
- Three candles are inline SVG flame shapes with a CSS flicker `@keyframes` applied unless `reducedMotion` (mirrors the existing `usePrefersReducedMotion` convention used by `AtmosphereLayer`/`Intro`).
- `useSoundscape`'s cleanup runs the same `stop()`-on-unmount pattern as `useAmbientSound`.

### CasperFamiliarCard

`src/components/CasperFamiliarCard.tsx` / `src/styles/casperFamiliarCard.css`:
```ts
export interface CasperFamiliarCardProps {
  subjects: Subject[];
  now: Date;
  onToast(message: string): void;
}
```
- `nearestExamSubject(subjects, now)` drives the quote: with an exam, `` `The ${name} rite looms — ${tMinusLabel(ms)} until the gate opens.` `` (mock template, real name/value); without, a fixed mock prompt to carve a tombstone.
- Quote `<p>` has `aria-live="polite"`. `WispSprite` renders a fixed calm/neutral mood (Casper isn't reactive to game mood here, since no mood prop is specified by requirements).
- "Grant +5% Mana Ward" button calls `onToast('+5% Mana Ward granted (for show — nothing is saved)')` only; no state changes.

### BellTollFooter

`src/components/BellTollFooter.tsx` / `src/styles/bellTollFooter.css`:
```ts
export interface BellTollFooterProps {
  onToast(message: string): void;
}
```
- Two buttons each call `onToast(...)` with a fixed demo message; no `fetch`/XHR, no `Blob`/file APIs used anywhere in this component.

## Data Models

No new persisted shapes. New in-memory-only shapes:

```ts
// countdownParts.ts
export interface CountdownParts { days: number; hours: number; mins: number; secs: number }

// burdenStats.ts
export interface BurdenStats { percent: number; purged: number; milestonesLeft: number }

// examFacts.ts
export interface ExamFacts { material: string; durationMin: number; weightPercent: number }
```

All three are produced by pure functions and never written to `localStorage`.

## New Helper Signatures

```ts
// src/utils/examWeek.ts
/** 7 consecutive UTC calendar days starting on the Nearest_Exam's day, or today if none. */
export function examWeek(subjects: readonly Subject[], now: Date): Date[]; // length 7, ascending
export function examWeekRangeLabel(week: readonly Date[]): string; // "Dec 13–19"

// src/utils/countdownParts.ts
export function countdownParts(msRemaining: number | null): CountdownParts; // clamps at 0, null -> all 0
export function tMinusLabel(msRemaining: number): string; // "T-minus 3h 42m"

// src/utils/moonCycle.ts
export function moonPhase(date: Date): string;   // deterministic mock cycle, finite set
export function dayTheme(date: Date): { title: string; vigilLabel: string }; // deterministic mock cycle

// src/utils/examOrdinal.ts
export function examOrdinalLabels(examDayCount: number): string[]; // ["EXAM I", "EXAM II", ...]

// src/utils/isUrgent.ts
export function isUrgent(msUntil: number): boolean; // true iff 0 <= msUntil < 48h

// src/utils/burdenStats.ts
export function burdenStats(subjects: readonly Subject[]): BurdenStats; // mock 64/9/5 when 0 topics

// src/utils/readiness.ts
export function readinessPercent(subject: Subject): number; // 0..100
export type ReadinessTone = 'low' | 'mid' | 'high';
export function readinessTone(percent: number): ReadinessTone; // <40 / 40-74 / >=75

// src/utils/examBadge.ts
export function examBadge(name: string): 'FINAL TOLL' | 'HEAVY LABOR' | 'ORAL DEFENSE' | 'GRAND FINAL';

// src/utils/examFacts.ts
export function examFacts(name: string): ExamFacts;
export function examCardDateLabel(examDate: string): string; // "Mon, Dec 15"
export function examCardMockTime(name: string): string; // deterministic "09:00 AM"-style mock

// src/utils/alchemy.ts
export function draughtsFor(studyHours: number, sleepHours: number): number; // integer >= 0
export function sanityFor(studyHours: number, sleepHours: number): 'STABLE SANCTUARY' | 'FRAYING MIND' | 'BREAKDOWN IMMINENT';

// src/utils/formatHours.ts
export function formatHours(hours: number): string; // "6.0 hrs"

// src/utils/nowCardIndex.ts
export function nowCardIndex(week: readonly Date[], now: Date): number; // index of today in week, or -1
```

All date-based helpers reuse the UTC-midnight-day convention already established by `witchingHour.ts`, `sortByExamProximity.ts`, and `formatDaysLeft.ts`, so a `"YYYY-MM-DD"` `examDate` always means the same instant everywhere in the app.

## Hooks

```ts
// src/hooks/useNow.ts
/** Re-renders every intervalMs with the current Date. Clears its interval on unmount or intervalMs change. */
export function useNow(intervalMs: number): Date;
```
Implementation mirrors `useBreakTimer`'s interval-with-cleanup shape: `setInterval` in a `useEffect`, returning `clearInterval` from the same effect, with no interval at all if `intervalMs <= 0` (defensive, not required by the spec but cheap and consistent with "always return a cleanup").

```ts
// src/hooks/useSoundscape.ts
export interface UseSoundscapeOptions { onError?(message: string): void }
export interface UseSoundscapeResult { enabled: boolean; toggle(): void }
export function useSoundscape(options?: UseSoundscapeOptions): UseSoundscapeResult;
```
Built the same way as `useAmbientSound`: lazy `AudioContext` via `getAudioContextCtor()`, two noise-based layers (filtered white-noise buffer sources for rain/hearth) plus one 432Hz sine oscillator at low gain, all behind one `master` gain node with a short fade-in. `toggle()` starts on first call (off by default per 8.2), stops and fully disconnects/closes on the next call and on unmount; any construction or `resume()` failure calls `onError` and leaves `enabled` false, exactly like `useAmbientSound`'s `fail()` path. This hook is independent from `useAmbientSound` (different sound, different widget) but duplicates its proven error-handling shape rather than generalizing it, since the two have different audio graphs and generalizing now would touch working, tested code outside this spec's scope.

## Testability of the live clock

`WitchingPage` accepts an optional `now` prop. When provided (as `AppShell` already does for `HeroCard`/`TombstonesPage`/`SubjectsOfTheCrypt`), it is used as-is and `useNow` is not invoked; when omitted, `WitchingPage` calls `useNow(1000)` itself and feeds the live value to all children. This matches the existing `now?: Date` convention used across the codebase (`HeroCard`, `TombstonesPage`) and keeps `CountdownMatrix`/`ExamCard`/`LunarStrip`/`CasperFamiliarCard` themselves pure-props components with no internal timers, so their tests never need fake timers — only `WitchingPage`'s and `useNow`'s own tests do.

## Error Handling

- **Ambient sound failure** (`useSoundscape`): construction/resume errors are caught, audio is torn down, `enabled` stays `false`, and `onError` fires a Toast explaining the sound could not start (Requirement 8.5). Mirrors `useAmbientSound`.
- **Past exams**: any subject whose `examDate` is before `now`'s UTC calendar day is excluded from `nearestExamSubject` (already enforced by the reused function) and is rendered by `ExamCard` as "Already Entombed" rather than crashing on a negative countdown; it is excluded from the Rites_List active count and from `CountdownMatrix`'s digits.
- **No subjects / no exam dates**: every component that depends on an exam falls back to its documented Mock_Content or empty state (`CountdownMatrix` → "No doom foretold"; `BurdenPanel` → 64/9/5; `LunarStrip` → today-based week with vigil labels only; `RitesList`/`CasperFamiliarCard` → empty-state copy / tombstone-prompt quote) instead of throwing.
- **Unparsable `examDate`**: every date helper uses `Date.parse`, mirrors `nearestExamSubject`'s `isNaN(t)` guard, and treats an unparsable date the same as "no exam" for that subject (skipped from countdown/week/active-count, never rendered as a crash).
- **Toast failures**: `onToast` is a simple prop call; no new failure mode is introduced beyond what `useToast` already handles.

## Files to Create

```
src/types.ts                                   (modify: PageId, optionally narrow NavTarget.sectionId)
src/utils/hashRouting.ts                        (modify)
src/components/Sidebar.tsx                      (modify: NAV_ITEMS 'witching' entry)
src/components/AppShell.tsx                     (modify: activeSection, page branch)
src/App.tsx                                     (modify: PAGE_HEADING_IDS)

src/utils/examWeek.ts
src/utils/examWeek.property.test.ts
src/utils/countdownParts.ts
src/utils/countdownParts.property.test.ts
src/utils/moonCycle.ts
src/utils/moonCycle.property.test.ts
src/utils/examOrdinal.ts
src/utils/examOrdinal.property.test.ts
src/utils/isUrgent.ts
src/utils/isUrgent.property.test.ts
src/utils/burdenStats.ts
src/utils/burdenStats.property.test.ts
src/utils/readiness.ts
src/utils/readiness.property.test.ts
src/utils/examBadge.ts
src/utils/examBadge.property.test.ts
src/utils/examFacts.ts
src/utils/examFacts.property.test.ts
src/utils/alchemy.ts
src/utils/alchemy.property.test.ts
src/utils/formatHours.ts
src/utils/formatHours.property.test.ts
src/utils/nowCardIndex.ts
src/utils/nowCardIndex.test.ts

src/hooks/useNow.ts
src/hooks/useNow.test.ts
src/hooks/useSoundscape.ts
src/hooks/useSoundscape.test.ts

src/components/WitchingPage.tsx
src/components/WitchingPage.test.tsx
src/styles/witchingPage.css

src/components/CountdownMatrix.tsx
src/components/CountdownMatrix.test.tsx
src/styles/countdownMatrix.css

src/components/BurdenPanel.tsx
src/components/BurdenPanel.test.tsx
src/styles/burdenPanel.css

src/components/LunarStrip.tsx
src/components/LunarStrip.test.tsx
src/styles/lunarStrip.css

src/components/DayCard.tsx
src/components/DayCard.test.tsx
src/styles/dayCard.css

src/components/RitesList.tsx
src/components/RitesList.test.tsx
src/styles/ritesList.css

src/components/ExamCard.tsx
src/components/ExamCard.test.tsx
src/styles/examCard.css

src/components/SurvivalAlchemist.tsx
src/components/SurvivalAlchemist.test.tsx
src/styles/survivalAlchemist.css

src/components/PerpetualCandelabra.tsx
src/components/PerpetualCandelabra.test.tsx
src/styles/perpetualCandelabra.css

src/components/CasperFamiliarCard.tsx
src/components/CasperFamiliarCard.test.tsx
src/styles/casperFamiliarCard.css

src/components/BellTollFooter.tsx
src/components/BellTollFooter.test.tsx
src/styles/bellTollFooter.css
```

Test files to update (no behavior change for the cases they already cover, only adapting to the routing/nav change):

```
src/App.pageSwitching.test.tsx       — add #/witching hash + nav scenarios; existing Grimoire/Tombstones/Cauldron cases unchanged
src/components/GrimoireShell.test.tsx — the "Witching Hour" nav test now expects onNavigate('witching') to mean a page switch, not an in-grimoire scroll; HeroCard's own "renders ... witching hour" assertion (hero panel id="witching") is untouched since HeroCard itself does not change
src/components/Sidebar.property.test.tsx — no change needed; it already iterates all NAV_ITEMS ids generically
src/utils/hashRouting.property.test.ts — extend ALL_PAGES / expected-hash table to include 'witching'
```

`App.tombstones.test.tsx`, `App.cauldronPage.test.tsx`, and `App.test.tsx` need no changes — none of them assert on the Sidebar's "Witching Hour" target shape.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Hash round-trip includes witching

For any `PageId` value (`'grimoire' | 'tombstones' | 'cauldron' | 'witching'`), `pageFromHash(hashForPage(page))` equals `page`, and `pageFromHash('#/witching')` equals `'witching'`.

**Validates: Requirements 1.1, 1.3**

### Property 2: Countdown clamps at zero and never negative

For any `msRemaining` value that is `null` or less than or equal to `0`, `countdownParts(msRemaining)` returns `{days: 0, hours: 0, mins: 0, secs: 0}`; for any `msRemaining` greater than `0`, every field of `countdownParts(msRemaining)` is a non-negative integer, `hours`/`mins`/`secs` are each less than their modulus (24/60/60), and reconstructing total milliseconds from the four fields never exceeds the input.

**Validates: Requirements 2.4, 2.8, 2.9**

### Property 3: Exam week is always seven ascending consecutive days

For any list of Subjects and any `now`, `examWeek(subjects, now)` returns exactly 7 `Date` values, each exactly one UTC calendar day after the previous one, with the first day equal to the Nearest_Exam's calendar day when one exists, or to `now`'s calendar day otherwise.

**Validates: Requirements 4.2, 4.12**

### Property 4: Moon phase and day theme are deterministic and bounded

For any `Date` value `d`, calling `moonPhase(d)` or `dayTheme(d)` twice returns identical results, and the result is always one of a fixed finite set of Mock_Content values.

**Validates: Requirements 4.4, 4.9**

### Property 5: Exam ordinal labels are assigned in ascending date order

For any count of exam days within an Exam_Week from 0 to 7, `examOrdinalLabels(count)` returns `count` strings "EXAM I", "EXAM II", "EXAM III", ... in that fixed order, and when `count` is exactly `0` or `1` the "FINAL EXEC" designation never applies to any day, while when `count` is 2 or more it applies to exactly the last exam day in date order.

**Validates: Requirements 4.6, 4.8**

### Property 6: Urgency boundary at 48 hours

For any millisecond delta `msUntil`, `isUrgent(msUntil)` is `true` if and only if `msUntil` is greater than or equal to `0` and strictly less than 48 hours in milliseconds.

**Validates: Requirements 4.7**

### Property 7: Burden stats are consistent with topic counts

For any list of Subjects, `burdenStats(subjects).percent` is an integer between 0 and 100 inclusive and equals `round(100 * studiedTopicCount / totalTopicCount)` when `totalTopicCount > 0`; `burdenStats(subjects).purged` equals the total studied-topic count; `burdenStats(subjects).milestonesLeft` equals the number of Subjects with at least one unstudied topic; and when `totalTopicCount === 0`, `burdenStats(subjects)` equals the fixed mock `{percent: 64, purged: 9, milestonesLeft: 5}`.

**Validates: Requirements 3.2, 3.3, 3.4, 3.5**

### Property 8: Rendered progress bar attributes mirror burden stats

For any list of Subjects, the Burden_Panel's progress bar element has `aria-valuemin="0"`, `aria-valuemax="100"`, and `aria-valuenow` equal to `String(burdenStats(subjects).percent)`.

**Validates: Requirements 3.6**

### Property 9: Readiness percent and tone bands

For any Subject, `readinessPercent(subject)` is an integer between 0 and 100 inclusive equal to `round(100 * studiedTopicCount / totalTopicCount)` (or `0` when the Subject has no topics), and `readinessTone(percent)` returns `'low'` for `percent < 40`, `'mid'` for `40 <= percent < 75`, and `'high'` for `percent >= 75`, covering every integer from 0 to 100 with no gaps or overlaps.

**Validates: Requirements 5.9**

### Property 10: Exam badge is deterministic and bounded

For any Subject name, `examBadge(name)` always returns the same one of "FINAL TOLL", "HEAVY LABOR", "ORAL DEFENSE", "GRAND FINAL" for that name across repeated calls.

**Validates: Requirements 5.4**

### Property 11: Exam facts are deterministic and plausible

For any Subject name, `examFacts(name)` returns the same `{material, durationMin, weightPercent}` across repeated calls, with `durationMin` a positive integer and `weightPercent` an integer between 0 and 100 inclusive.

**Validates: Requirements 5.8**

### Property 12: T-minus label format

For any positive millisecond delta, `tMinusLabel(msRemaining)` matches the pattern `"T-minus <non-negative integer>h <non-negative integer>m"`.

**Validates: Requirements 5.6**

### Property 13: Rites list ordering and active count match reused helpers

For any list of Subjects and any `now`, the order of rendered Exam_Cards in the Rites_List equals `sortByExamProximity(subjects, now)` restricted to Subjects with a parseable `examDate`, and the "N Active Curses" count equals the number of those Subjects whose exam time is on or after `now`'s UTC calendar day; Subjects whose exam time is in the past are rendered with "Already Entombed" and excluded from that count and from the Countdown_Matrix's chosen exam.

**Validates: Requirements 5.1, 5.2, 5.10**

### Property 14: Exactly one Purge_Button is styled primary

For any non-empty list of Subjects with at least one future, parseable `examDate`, exactly one rendered Purge_Button has the primary style, and it belongs to the Exam_Card for the Subject that is first in `sortByExamProximity(subjects, now)` among Subjects with a future exam; every other Purge_Button has the ghost style.

**Validates: Requirements 6.1**

### Property 15: Purge button disables exactly when no unstudied topic remains

For any Subject, the Purge_Button is disabled and shows "All rites performed" if and only if `nextUnstudiedTopic(subject.topics)` is `null`; otherwise it is enabled, and activating it calls `onToggleTopic` with that Subject's id and that topic's id, and the resulting Toast message contains both the Subject's name and that topic's name.

**Validates: Requirements 6.2, 6.4, 6.5**

### Property 16: Hour display formatting

For any valid hour value on either Alchemist range input (0–14 or 3–10, in 0.5 steps), `formatHours(value)` matches the pattern `"<number with exactly one decimal digit> hrs"` and is used verbatim as the input's `aria-valuetext`.

**Validates: Requirements 7.4**

### Property 17: Draught count is non-increasing in sleep hours

For any fixed study-hours value and any two sleep-hours values `s1 <= s2` within the 3–10 range, `draughtsFor(study, s1)` is greater than or equal to `draughtsFor(study, s2)`, and `draughtsFor` always returns a non-negative integer.

**Validates: Requirements 7.5**

### Property 18: Sanity badge is total and bounded

For any study-hours value in 0–14 and sleep-hours value in 3–10, `sanityFor(study, sleep)` returns exactly one of "STABLE SANCTUARY", "FRAYING MIND", "BREAKDOWN IMMINENT".

**Validates: Requirements 7.6**

### Property 19: Casper quote names the real nearest exam

For any list of Subjects and `now` for which `nearestExamSubject(subjects, now)` is non-null, the Casper_Widget's rendered quote text contains that Subject's name and the exact string produced by `tMinusLabel` for its remaining time.

**Validates: Requirements 9.2**

### Property 20: No new localStorage keys are ever created

For any sequence of interactions on the Witching_Page (range input changes, Soundscape toggle, Purge_Button activations, footer button activations, Casper action), the set of `localStorage` keys after the interactions is a subset of `{dead-week:subjects, dead-week:grimoire}`.

**Validates: Requirements 7.7, 12.9**

## Testing Strategy

**Unit tests** cover concrete scenarios and structural rendering per component: static copy/labels (titles, chips, captions), initial states (sound off, default slider values), one-shot interaction flows (toggle sound on/off, unmount cleanup, footer button toasts, empty-state button opening the Add Subject drawer), and the 1-second/1-minute timer cadences using fake timers (mirroring the existing `useBreakTimer`/`useAmbientSound` test style). Each new component file gets a matching `*.test.tsx`; each new pure helper module gets a focused example test for its documented edge cases (e.g., `countdownParts(0)`, `examWeek` with zero subjects) alongside its property test.

**Property tests** (minimum 100 iterations each, using `fast-check`, tagged `Feature: witching-hour-page, Property N: <title>`) cover the 20 properties above, targeting the pure helpers (`countdownParts`, `examWeek`, `moonCycle`, `examOrdinal`, `isUrgent`, `burdenStats`, `readiness`, `examBadge`, `examFacts`, `alchemy`, `formatHours`) directly with generated inputs, and cover cross-cutting rendering properties (ordering, active count, button styling, aria attributes, localStorage key set) by rendering the relevant component with `fast-check`-generated Subject arrays/dates and asserting the DOM.

Both layers are complementary: unit tests pin down exact copy and one-shot flows that are cheap to enumerate by hand; property tests pin down the generators and pure logic (determinism, monotonicity, boundaries, exhaustive banding) across input ranges that would be impractical to enumerate by hand, consistent with the dual approach already used throughout this codebase (e.g. `cauldron.*.property.test.ts`, `sortByExamProximity.property.test.ts`, `Sidebar.property.test.tsx`).
