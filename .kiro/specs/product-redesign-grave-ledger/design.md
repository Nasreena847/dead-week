# Design Document: Product Redesign "Grave Ledger"

## Overview

This design redesigns the presentation and interaction layer of Dead Week (React 19 + Vite + TypeScript, localStorage, no backend). It adds a cinematic "Grave Ledger" intro, an app-window dashboard, a subject modal, redesigned tombstone cards, and a refreshed atmosphere. It follows the steering rules in `.kiro/steering/style.md`: dark spooky purple/black theme, gothic headings, mobile-first, small well-named components, curse level always 0 to 100, and no features beyond the spec.

### Reused logic (unchanged)

The following files are not modified. The redesign only consumes them.

| Module | Role in redesign |
|---|---|
| `src/types.ts` (`Subject`, `Topic`, `SubjectDraft`, `TombstoneState`, `STORAGE_KEY`) | Data models |
| `src/utils/curseLevelFor.ts` | Curse calculation (0 to 100) |
| `src/hooks/useSubjects.ts` | State, localStorage read/write, add/delete/toggle/add-topic/remove-topic |
| `src/utils/getTombstoneState.ts` | Level to `calm` (0-25), `flickering` (26-50), `cracked` (51-75), `haunted` (76-100) |
| `src/utils/formatDaysLeft.ts` (`formatDaysLeft`, `formatExamDate`) | Days-left chip and exam date text |
| `src/utils/highestCurse.ts` | Highest stored curse level, clamped to 0..100 |
| `src/utils/wispMessages.ts` | All Wisp text (8 `CLICK_LINES`, `HAPPY_LINES`, `WORRIED_LINES`, `CHECKED_LINE = '+10'`, `greetingFor`) |
| `src/utils/wispEvents.ts` (`moodFor`, `detectWispEvent`) | Wisp mood and event detection |
| `src/hooks/useWisp.ts` | Wisp bubble, docking, spin, mood |
| `src/utils/bubblePlacement.ts`, `Wisp.tsx`, `WispSprite.tsx`, `SpeechBubble.tsx` | Wisp rendering |
| `src/utils/topicValidation.ts` (`validateTopicName`) | Reused for topic checks on tombstones (`AddTopicForm`) |

### Verified against existing code

- **Wisp worried threshold.** `moodFor(highest)` in `wispEvents.ts` returns `worried` only when `getTombstoneState(highest) === 'haunted'`, which is a level above 75. Levels 0-25 give `calm` and 26-75 give `neutral`. This matches Requirement 10.4 ("greater than 75") and 10.5 ("75 or less", smiling). `useWisp` also uses `moodFor` for the `worried` event, so no change is needed. The design treats `calm` and `neutral` as the smiling expressions. The `Face` switch in `WispSprite.tsx` must be confirmed to render both as smiling (task item, not a design change).
- **Greeting timing.** `useWisp` shows the greeting for `GREETING_MS = 4000`, which satisfies the 5 second limit in 10.3. The greeting starts when `useWisp` mounts, so `Wisp` must mount when the Intro ends (see Architecture).
- **Spin and celebration.** `wisp-spin-once` lasts 0.7 s, within the 1 s limit of 10.6.
- **Hero greeting vs. Wisp greeting.** `greetingFor(0)` returns `GREETING_EMPTY`, but Requirement 5.7 fixes the Hero bubble text as "Welcome back... N souls await." for every N, including 0. The Hero uses a new small helper `heroGreeting(n)` and does not touch `greetingFor`. The floating Wisp keeps `greetingFor`.
- **Topic validation.** `validateTopicName` is case-sensitive and does not trim, and the old `AddSubjectForm` required at least one topic. Requirements 7.2, 7.6, and 7.7 need trimming, case-insensitive duplicates, and 0 or more topics. A new pure module `draftChips.ts` handles this for the modal only. `validateTopicName` and `useSubjects.addTopic` stay unchanged.
- **Wisp bob limit.** Requirement 10.2 caps bobbing at 12px. The existing `wisp-bob` keyframes in `wisp.css` must be checked during implementation and adjusted if they exceed 12px (CSS-only).
- **Existing Graveyard intro.** `Graveyard.tsx` plays a 3 s title-then-stagger intro starting at mount. With the new Intro the dashboard is mounted while hidden, so that timer would elapse unseen. The redesign scopes the entrance animation under `.dashboard--revealed` so it starts when the Intro ends (see Components).
- **Existing tokens.** `global.css` uses a 4px-based spacing scale and loads Creepster from Google Fonts. Requirement 1.2 needs 8px multiples. New tokens move to `tokens.css`, and `global.css` is rewritten to use them.

## Architecture

`App` owns one piece of new state, `introDone`. The Dashboard is always mounted but hidden (`visibility: hidden`, `aria-hidden`, `inert`) until the Intro ends. This satisfies 3.7 (no load delay after the Intro). `Wisp` is mounted only after `introDone`, so its greeting starts when the Intro ends.

```mermaid
flowchart TD
  main[main.tsx] --> App
  App --> IntroBoundary[IntroErrorBoundary]
  IntroBoundary --> Intro
  Intro -->|onFinish| App
  App --> Dashboard
  App --> Wisp
  App --> AtmosphereLayer
  Dashboard --> TopBar
  Dashboard --> HeroStrip
  Dashboard --> StatsRow
  Dashboard --> SubjectGrid
  Dashboard --> EmptyState
  Dashboard --> SubjectModal
  Dashboard --> FloatingAddButton
  SubjectGrid --> Tombstone
  Tombstone --> CurseMeter
  useSubjects --> App
```

### Intro timeline

`useIntroPhase` advances a phase using timers whose durations come from a constant table in `introTimeline.ts`. The total is 6.0 s (limit: 6 s plus or minus 1 s).

| Phase | Duration | Requirement |
|---|---|---|
| `rise` (book rises, fog, candle glow) | 1200 ms | 2.2 |
| `open` (3D page flip) | 1000 ms | 2.3 (0.8 to 1.5 s) |
| `write` (3 lines, 800 ms each) | 2400 ms | 2.4 (each under 1.5 s) |
| `wave` (Wisp peeks and waves) | 900 ms | 2.5 (0.8 to 1.5 s) |
| `fade` (book fades, dashboard fades in) | 500 ms | 2.6 (0.5 to 1 s) |
| `done` | - | - |

```mermaid
stateDiagram-v2
  [*] --> rise
  rise --> open
  open --> write
  write --> wave
  wave --> fade
  fade --> done
  rise --> done: skip / click / Enter / Space
  open --> done: skip
  write --> done: skip
  wave --> done: skip
  fade --> done: skip
  rise --> done: error (fallback under 1 s)
```

### Design decisions

- **Reduced motion.** `usePrefersReducedMotion` reads `matchMedia('(prefers-reduced-motion: reduce)')` inside try/catch and subscribes to changes. If `matchMedia` is missing or throws, it returns `false` (Requirement 4.6). When true, `Intro` renders the static open book and an "Enter" button, starts no timers, and plays no animation. Rationale: one hook gives one answer to every component, and CSS uses the matching media query for decorative motion.
- **No Intro persistence.** The Intro never calls storage APIs (2.9). `useSubjects` is the only code that touches localStorage.
- **Error fallback.** `IntroErrorBoundary` catches render errors and calls `onFinish`, so the Dashboard shows right away (2.10). A `try/catch` around the timer setup does the same. Neither path touches stored data.
- **Skip.** A document-level `keydown` (Enter or Space) and a click handler on the Intro root call `finish()`. The visible `Skip` button is a real `<button>`. `finish()` clears all timers, so animations stop (3.8). On finish, `App` focuses the Dashboard `h1` (`tabIndex={-1}`) in an effect.
- **Modal focus handling.** A small `useFocusTrap` hook plus a pure `nextFocusIndex` helper implement Tab wrap. The modal returns focus to the opener, or to the New Subject button if the opener left the DOM (6.13, 6.14).
- **Design tokens.** `src/styles/tokens.css` is the only file with raw color, radius, spacing, shadow, and font-family values. Every other stylesheet uses `var()`.
- **Dashboard entrance.** Card entrance and rise animations are scoped under `.dashboard--revealed`, which `App` adds when the Intro ends. The old 3 s `Graveyard` intro timer and `introDelay.ts` are removed or reduced to a single entrance animation (300 to 600 ms). Only newly added cards get the rise animation (7.8). This is presentation-only.
- **Fonts.** Gothic headings keep Creepster (already used). The Intro handwriting font is a second Google Font (e.g. "Caveat") with `cursive` fallback. Body UI text uses the system sans-serif stack.

## Components and Interfaces

One exported component per file, in `src/components/` unless noted.

| Component / module | Props / signature | Notes |
|---|---|---|
| `Intro` | `{ onFinish(): void; reducedMotion: boolean }` | Full-screen overlay, Skip button, click/Enter/Space skip |
| `IntroBook` | `{ phase: IntroPhase; reducedMotion: boolean }` | Inline SVG leather book, skull sigil, CSS 3D page flip |
| `IntroLines` | `{ phase: IntroPhase; lines: readonly [string, string, string] }` | Typewriter or ink reveal |
| `IntroWisp` | `{ phase: IntroPhase }` | Reuses `WispSprite`, peeking and waving |
| `IntroErrorBoundary` | `{ onError(): void; children }` | Class component |
| `Dashboard` | `{ subjects; handlers; onOpenModal; revealed }` | Shell, keeps heading ref |
| `TopBar` | `{ subjectCount: number; daysToNextExam: number \| null; onNewSubject(): void }` | Sticky, logo, two chips, primary button |
| `HeroStrip` | `{ subjectCount: number }` | h1 (max 40 chars), tagline (max 100 chars), greeting bubble from `heroGreeting` |
| `StatsRow` | `{ stats: DashboardStats }` | Four cards |
| `StatCard` | `{ label: string; value: string \| number }` | |
| `SubjectGrid` | `{ subjects; handlers }` | 1/2/3 columns at under 600, 600-1023, 1024+ px; max width 1100px |
| `EmptyState` | `{ onNewSubject(): void }` | Inline SVG, CTA |
| `FloatingAddButton` | `{ onClick(): void }` | Shown under 600px |
| `SubjectModal` | `{ open: boolean; onClose(): void; onAdd(draft: SubjectDraft): void; returnFocusTo: HTMLElement \| null }` | Replaces `AddSubjectForm` |
| `TopicChip` | `{ name: string; onRemove(): void }` | Remove button has an accessible name |
| `Tombstone` (updated) | unchanged props | Arched shape, confirm delete, state effects |
| `CurseMeter` (updated) | `{ curseLevel: number; state: TombstoneState }` | Ring or bar, number, state text, per-state icon, intensity |
| `DaysLeftChip` | `{ examDate: string }` | Wraps `formatDaysLeft` |
| `AtmosphereLayer` (updated) | none | Adds stars (20 to 60), moon, 1+ fog layer (20 s+ loop), 3 to 8 wisps, ground |
| `Wisp`, `SpeechBubble`, `WispSprite` | unchanged | Mounted after `introDone` |

### Pure modules (new, `src/utils/`)

```ts
// introTimeline.ts
export type IntroPhase = 'rise' | 'open' | 'write' | 'wave' | 'fade' | 'done';
export const INTRO_PHASES: readonly { phase: Exclude<IntroPhase,'done'>; ms: number }[];
export const INTRO_TOTAL_MS: number;            // 6000
export function introPhaseAt(elapsedMs: number): IntroPhase;

// dashboardStats.ts
export interface DashboardStats {
  subjects: number; topicsLeft: number; highestCurse: number; // 0..100
  nextExamDays: number | null;                                // null shows "—"
}
export function nextExamDays(subjects: readonly Subject[], todayUtcMs: number): number | null;
export function computeStats(subjects: readonly Subject[], todayUtcMs: number): DashboardStats;
export function heroGreeting(n: number): string;  // "Welcome back... N souls await."

// draftChips.ts  (modal-only; trimmed, case-insensitive)
export function validateChip(text: string, chips: readonly string[]): string | null;
export function addChip(chips: readonly string[], text: string): string[] | null; // null = rejected
export function removeChipAt(chips: readonly string[], index: number): string[];
export function validateSubjectName(name: string): string | null;  // trimmed 1..100
export function validateExamDate(value: string): string | null;    // real calendar date

// curseVisuals.ts
export function intensityFor(level: number): number;       // 0..1, non-decreasing
export function effectsFor(state: TombstoneState): { glow: true; flicker: boolean; cracks: boolean; aura: boolean };
export const STATE_ICON: Record<TombstoneState, string>;   // distinct shape per state

// keyboard.ts
export function shouldOpenOnN(e: { key: string; ctrlKey: boolean; altKey: boolean; metaKey: boolean }, active: Element | null, modalOpen: boolean): boolean;
export function nextFocusIndex(current: number, count: number, shift: boolean): number;
```

`computeStats` calls the existing `highestCurse` and reads stored `curseLevel`. It never recomputes or writes curse values. `nextExamDays` ignores past dates and uses the same UTC-midnight day math as `formatDaysLeft`.

### Design tokens (`src/styles/tokens.css`)

| Category | Tokens (examples) |
|---|---|
| Colors | `--color-base: #0b0720` (indigo/black), `--color-surface: #2a1450` (purple), `--color-surface-raised`, `--color-primary: #ff7a1a` (pumpkin), `--color-text: #f4f1ff` (moon white), `--color-text-muted`, `--color-danger` |
| Spacing | `--space-1: 8px` through `--space-16: 128px`, all multiples of 8 |
| Radii | `--radius-sm`, `--radius-md`, `--radius-arch` |
| Shadows | `--shadow-glow-primary`, `--shadow-glow-purple`, `--shadow-card` |
| Fonts | `--font-display: 'Creepster', fantasy`, `--font-ui: system-ui, 'Segoe UI', Roboto, sans-serif`, `--font-hand: 'Caveat', cursive` |

`--color-text` on `--color-base` is about 17:1, above the 4.5:1 minimum. Headings `h1` to `h6` use `--font-display`. All other text uses `--font-ui`. A missing token resolves to the browser default and does not break the build (1.8).

## Data Models

No data model changes. `Subject`, `Topic`, `SubjectDraft`, and `STORAGE_KEY = "dead-week:subjects"` stay as they are. The modal builds a `SubjectDraft { name: trimmed, examDate, topics: chips }`, where `topics` can be empty. `useSubjects.addSubject` already accepts an empty list and computes curse 0.

Component-local UI state only:

```ts
interface ModalFormState { name: string; examDate: string; chips: string[]; topicInput: string;
  errors: { name?: string; examDate?: string; topic?: string } }
interface IntroState { phase: IntroPhase }          // not persisted
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Prework reflection: stats chips (5.3, 5.4), stats row (5.8 to 5.10), and empty-state values were merged into Properties 2 and 3. Chip add, remove, and duplicate checks (7.2, 7.3, 7.6) were merged into Properties 5 and 6. Effects for 9.1 to 9.6 were merged into one mapping property. Spec 4.5 and 3.8 were merged into the storage-preservation property.

### Property 1: Intro phase progression

For any elapsed time `t >= 0`, `introPhaseAt(t)` returns a phase that never precedes the phase returned for any smaller time, returns `done` for every `t >= INTRO_TOTAL_MS`, and `INTRO_TOTAL_MS` is within 5000 to 7000 ms, with open, wave, and fade durations inside their allowed ranges.

**Validates: Requirements 2.3, 2.5, 2.6, 2.7**

### Property 2: Dashboard stats match the subject data

For any list of subjects (including empty) and any date, `computeStats` returns `subjects` equal to the list length, `topicsLeft` equal to the count of unstudied topics, `highestCurse` equal to the maximum stored `curseLevel` clamped to 0..100 (0 when empty), and `nextExamDays` equal to the smallest non-negative whole-day difference to an exam date (null when no exam is upcoming). The input subjects are not mutated.

**Validates: Requirements 5.3, 5.4, 5.8, 5.9, 5.10**

### Property 3: Hero greeting contains the subject count

For any non-negative integer `n`, `heroGreeting(n)` equals `Welcome back... ${n} souls await.`

**Validates: Requirements 5.7**

### Property 4: N shortcut predicate

For any key event and active element, `shouldOpenOnN` returns true if and only if the key is `n` or `N`, none of Ctrl, Alt, Meta is pressed, the modal is closed, and the active element is not an input, textarea, select, or editable element.

**Validates: Requirements 6.5, 6.6**

### Property 5: Focus wrap

For any element count `c >= 1`, current index `i` in `[0, c)`, and direction, `nextFocusIndex` returns an index in `[0, c)`. Moving forward from the last index gives 0, moving backward from index 0 gives `c - 1`, and moving forward `c` times returns to the start.

**Validates: Requirements 6.10**

### Property 6: Chip add and remove

For any chip list and any text, `addChip` either returns null (when the trimmed text is empty, longer than 100 characters, or equal ignoring case to an existing chip) or returns the list with exactly the trimmed text appended and all previous chips unchanged. For any list and valid index, `removeChipAt` returns the list without that single element and all other chips in the same order.

**Validates: Requirements 7.2, 7.3, 7.6**

### Property 7: Subject field validation

For any string, `validateSubjectName` returns null if and only if the trimmed length is 1 to 100 characters. For any string, `validateExamDate` returns null if and only if it is a valid calendar date in `YYYY-MM-DD` form.

**Validates: Requirements 7.4, 7.5**

### Property 8: Submitted draft preserves entered values

For any valid name, valid date, and chip list (possibly empty), submitting the modal calls `onAdd` once with `{ name: name.trim(), examDate, topics: chips }`, and then the form fields and chips are empty.

**Validates: Requirements 7.7**

### Property 9: Curse meter display

For any integer curse level in 0..100, the rendered `CurseMeter` shows that exact integer and the state label for `getTombstoneState(level)`, and `intensityFor(level)` stays within 0..1 and never decreases as the level increases.

**Validates: Requirements 8.3, 8.5**

### Property 10: State effects follow the level ranges

For any integer curse level in 0..100, the Tombstone state is derived with `getTombstoneState`, and `effectsFor` yields: flicker only for 26-50, cracks for 51-100, aura only for 76-100, and none of the other effects for the remaining levels. Changing the level to one in a different state replaces the previous effects.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6**

### Property 11: Wisp mood threshold

For any integer curse level in 0..100, `moodFor(level)` is `worried` if and only if the level is greater than 75, and otherwise is a smiling mood (`calm` or `neutral`).

**Validates: Requirements 10.4, 10.5**

### Property 12: Stored data is preserved through load and intro

For any array of stored subjects, mounting the App and then finishing or skipping the Intro (animated or reduced motion) leaves the `localStorage` value under `STORAGE_KEY` byte-for-byte unchanged, and every subject is shown with the stored name and curse level.

**Validates: Requirements 3.8, 4.5, 13.2**

## Error Handling

| Situation | Behavior |
|---|---|
| Intro render error or timer setup error | `IntroErrorBoundary` or try/catch calls `onFinish`. Dashboard shows within 1 s. Stored data untouched (2.10). |
| `matchMedia` missing or throws | Treated as no reduced-motion preference, animated intro (4.6). |
| localStorage missing or unparsable | `useSubjects` already returns `[]` and logs. No change (13.3). |
| localStorage write fails | Existing `storageError` banner (`role="alert"`) stays. |
| Invalid modal input | Inline themed message tied with `aria-describedby` and `role="alert"`. Modal stays open and values are kept (7.4 to 7.6). |
| Atmosphere element fails | `AtmosphereLayer` is decorative and `aria-hidden`. Dashboard uses the plain `--color-base` background and remains usable (11.5). |
| Unknown token | Browser default is used. Build still passes (1.8). |
| Opener removed before modal closes | Focus moves to the New Subject button (6.14). |
| Malformed `examDate` in stored data | `formatDaysLeft` already returns "Exam passed". `nextExamDays` skips non-parsable dates. |

## Testing Strategy

PBT applies to the new pure helpers (`introTimeline`, `dashboardStats`, `draftChips`, `curseVisuals`, `keyboard`) and to the existing `moodFor`. It does not apply to CSS, layout, animation, or the Intro visuals, which use example-based and smoke tests.

**Tooling.** Vitest (`npm test` runs `vitest --run`), React Testing Library, `@testing-library/user-event`, and `fast-check` (already installed). Property tests are not written from scratch.

**Property tests.**
- One `fast-check` test per Property 1 to 12, each with at least 100 runs (`{ numRuns: 100 }` or more).
- Each test carries a comment tag: `Feature: product-redesign-grave-ledger, Property N: <property text>`.
- Generators: subjects with 0..8 topics and curse 0..100, ISO dates, arbitrary strings including whitespace-only and mixed-case duplicates, key events with modifier combinations, element tags.
- Property 12 uses a stubbed `localStorage` and a mocked `matchMedia`.

**Example-based unit tests.**
- Intro: skip button visible and focusable, click/Enter/Space skip, focus lands on the Dashboard `h1`, error boundary falls back, reduced-motion static book with three lines and an Enter button and no timers (use fake timers), no `setItem` calls.
- Dashboard: sticky top bar, chips, empty state CTA opens the modal, floating button under 600px, `N` shortcut.
- Modal: ARIA attributes (`role="dialog"`, `aria-modal`, `aria-labelledby`), initial focus, trap, Escape, backdrop click, focus return and fallback.
- Tombstone: confirm and cancel delete, topic checkbox target at least 44px, distinct icon per state, per-state classes.
- Wisp: existing tests remain. Add a check that `CLICK_LINES` has 8 lines of 1 to 60 characters and `GREETING_MS` is at most 5000.

**Smoke tests.**
- `tokens.css`: five token categories present, spacing multiples of 8 between 8 and 128 px, text/base contrast at least 4.5:1 (with a small `contrastRatio` test helper).
- A scan of component CSS finds no hex colors, raw radii, spacing, shadows, or font families outside `tokens.css`.
- `npm run build` exits 0.
- Manual checks: no horizontal scroll at 360, 768, 1280 px, contrast against the atmosphere layer, Intro feel and total length near 6 s.

**Regression.** Existing tests for `curseLevelFor`, `getTombstoneState`, `formatDaysLeft`, `highestCurse`, `wispEvents`, `wispMessages`, and `bubblePlacement` must pass unchanged, which confirms the reused logic is untouched (13.1).
