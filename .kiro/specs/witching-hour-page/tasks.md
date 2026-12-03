# Implementation Plan: Witching Hour Page

## Overview

Language: TypeScript (React + Vite, Vitest, fast-check, React Testing Library). Build order: pure helper modules, then hooks, then presentational components (each with its own CSS file), then the `WitchingPage` composition, then routing/nav wiring, then optional component and integration tests, then visual polish, then a final full check.

Rules that apply to every task:
- Each task owns its files. No two tasks in the same wave edit the same file.
- The project has no jest-dom. Use plain DOM assertions (`textContent`, `getAttribute`, `querySelector`, `disabled`, `classList`).
- React Testing Library needs an explicit `afterEach(cleanup)` in every component test file.
- Property tests that render many components must raise the test timeout (for example `{ timeout: 30000 }`) and call `cleanup()` between iterations (inside the property body, or via `unmount()` in a `finally`).
- Property tests use `fast-check`, at least 100 runs (lower `numRuns` for render-based properties, with the raised timeout), and carry the tag comment `Feature: witching-hour-page, Property N: <title>`.
- Mark Mock_Content in code comments as mock. No new localStorage keys.
- Only task 4.1 may edit `src/styles/tokens.css`.

## Tasks

- [x] 1. Pure helper modules
  - [x] 1.1 Create `src/utils/countdownParts.ts`
    - Export `CountdownParts`, `countdownParts(msRemaining: number | null)` (null or <= 0 gives all zeros; days unbounded, hours < 24, mins/secs < 60) and `tMinusLabel(msRemaining)` returning `"T-minus Xh Ym"`.
    - _Requirements: 2.4, 2.8, 2.9, 5.6_

  - [x] 1.2 Create `src/utils/examWeek.ts`
    - Export `examWeek(subjects, now)` returning 7 ascending consecutive UTC days starting on the Nearest_Exam's day (via `nearestExamSubject`) or on `now`'s day, and `examWeekRangeLabel(week)` returning e.g. `"Dec 13–19"`.
    - Treat an unparsable `examDate` as no exam. Use the UTC-midnight convention of `witchingHour.ts`.
    - _Requirements: 2.2, 2.3, 4.2, 4.12_

  - [x] 1.3 Create `src/utils/moonCycle.ts`
    - Export `moonPhase(date)` and `dayTheme(date)` returning `{ title, vigilLabel }`, both deterministic and drawn from fixed finite sets. Comment them as mock.
    - _Requirements: 4.3, 4.4, 4.9_

  - [x] 1.4 Create `src/utils/examOrdinal.ts`, `src/utils/isUrgent.ts`, `src/utils/nowCardIndex.ts`
    - `examOrdinalLabels(count)` returns "EXAM I", "EXAM II", ... in order. Also export a helper that says which exam day index is "FINAL EXEC" (last exam day, only when count >= 2).
    - `isUrgent(msUntil)` is true iff `0 <= msUntil < 48h`.
    - `nowCardIndex(week, now)` returns the index of today's calendar day in the week, or -1.
    - _Requirements: 4.5, 4.6, 4.7, 4.8_

  - [x] 1.5 Create `src/utils/burdenStats.ts` and `src/utils/readiness.ts`
    - `burdenStats(subjects)` returns `{ percent, purged, milestonesLeft }`, with the mock `{ 64, 9, 5 }` when there are 0 topics.
    - `readinessPercent(subject)` (0 when no topics) and `readinessTone(percent)` with bands `<40` low, `40-74` mid, `>=75` high.
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 5.9_

  - [x] 1.6 Create `src/utils/examBadge.ts` and `src/utils/examFacts.ts`
    - `examBadge(name)` picks one of four badges deterministically.
    - `examFacts(name)` returns `{ material, durationMin, weightPercent }`; also `examCardDateLabel(examDate)` ("Mon, Dec 15", UTC convention) and `examCardMockTime(name)`. Comment as mock.
    - _Requirements: 5.4, 5.7, 5.8_

  - [x] 1.7 Create `src/utils/alchemy.ts` and `src/utils/formatHours.ts`
    - `draughtsFor(study, sleep)` returns an integer >= 0, non-increasing in sleep.
    - `sanityFor(study, sleep)` returns one of the three badge strings.
    - `formatHours(hours)` returns `"6.0 hrs"`.
    - _Requirements: 7.4, 7.5, 7.6_

  - [x] 1.8 Write property test for countdownParts
    - New file `src/utils/countdownParts.property.test.ts`.
    - **Property 2: Countdown clamps at zero and never negative**
    - **Validates: Requirements 2.4, 2.8, 2.9**

  - [x] 1.9 Write property test for tMinusLabel
    - New file `src/utils/tMinusLabel.property.test.ts`.
    - **Property 12: T-minus label format**
    - **Validates: Requirements 5.6**

  - [x] 1.10 Write property test for examWeek
    - New file `src/utils/examWeek.property.test.ts`.
    - **Property 3: Exam week is always seven ascending consecutive days**
    - **Validates: Requirements 4.2, 4.12**

  - [x] 1.11 Write property test for moonCycle
    - New file `src/utils/moonCycle.property.test.ts`.
    - **Property 4: Moon phase and day theme are deterministic and bounded**
    - **Validates: Requirements 4.4, 4.9**

  - [x] 1.12 Write property test for examOrdinal
    - New file `src/utils/examOrdinal.property.test.ts`.
    - **Property 5: Exam ordinal labels are assigned in ascending date order**
    - **Validates: Requirements 4.6, 4.8**

  - [x] 1.13 Write property test for isUrgent
    - New file `src/utils/isUrgent.property.test.ts`.
    - **Property 6: Urgency boundary at 48 hours**
    - **Validates: Requirements 4.7**

  - [x] 1.14 Write property test for burdenStats
    - New file `src/utils/burdenStats.property.test.ts`.
    - **Property 7: Burden stats are consistent with topic counts**
    - **Validates: Requirements 3.2, 3.3, 3.4, 3.5**

  - [x] 1.15 Write property test for readiness
    - New file `src/utils/readiness.property.test.ts`.
    - **Property 9: Readiness percent and tone bands**
    - **Validates: Requirements 5.9**

  - [x] 1.16 Write property test for examBadge
    - New file `src/utils/examBadge.property.test.ts`.
    - **Property 10: Exam badge is deterministic and bounded**
    - **Validates: Requirements 5.4**

  - [x] 1.17 Write property test for examFacts
    - New file `src/utils/examFacts.property.test.ts`.
    - **Property 11: Exam facts are deterministic and plausible**
    - **Validates: Requirements 5.8**

  - [x] 1.18 Write property test for formatHours
    - New file `src/utils/formatHours.property.test.ts`.
    - **Property 16: Hour display formatting**
    - **Validates: Requirements 7.4**

  - [x] 1.19 Write property test for draughtsFor
    - New file `src/utils/alchemy.draughts.property.test.ts`.
    - **Property 17: Draught count is non-increasing in sleep hours**
    - **Validates: Requirements 7.5**

  - [x] 1.20 Write property test for sanityFor
    - New file `src/utils/alchemy.sanity.property.test.ts`.
    - **Property 18: Sanity badge is total and bounded**
    - **Validates: Requirements 7.6**

  - [x] 1.21 Write unit tests for nowCardIndex
    - New file `src/utils/nowCardIndex.test.ts`: today inside the week, today outside the week (-1), day-boundary cases.
    - _Requirements: 4.5_

- [x] 2. Hooks
  - [x] 2.1 Create `src/hooks/useNow.ts`
    - `useNow(intervalMs)` returns a `Date` refreshed every `intervalMs`; clears the interval on unmount or interval change; no interval when `intervalMs <= 0`. Mirror `useBreakTimer`'s cleanup shape.
    - _Requirements: 2.6, 2.7_

  - [x] 2.2 Create `src/hooks/useSoundscape.ts`
    - `useSoundscape({ onError })` returns `{ enabled, toggle }`, built on `getAudioContextCtor()` from `audioContext.ts`. Off by default. Two filtered-noise layers plus a 432Hz sine behind one master gain with a short fade-in.
    - On construction or `resume()` failure: tear down, keep `enabled` false, call `onError` with an explanatory message. On toggle off and on unmount: stop and disconnect all nodes, close the context. Follow the `useAmbientSound` error path.
    - _Requirements: 8.2, 8.3, 8.4, 8.5, 8.6_

  - [x] 2.3 Write unit tests for useNow
    - New file `src/hooks/useNow.test.ts` with fake timers: ticks at the interval, interval cleared on unmount, no timer for `intervalMs <= 0`.
    - _Requirements: 2.6, 2.7_

  - [x] 2.4 Write unit tests for useSoundscape
    - New file `src/hooks/useSoundscape.test.ts` with a mocked AudioContext: off by default, toggle on and off, failure calls `onError` and stays off, unmount releases nodes.
    - _Requirements: 8.2, 8.3, 8.4, 8.5, 8.6_

- [x] 3. Presentational components
  - [x] 3.1 Create `CountdownMatrix` with its own CSS
    - Files: `src/components/CountdownMatrix.tsx`, `src/styles/countdownMatrix.css` (import the CSS from the component).
    - Props `{ subjects, now, reducedMotion }`. Chips, "DOOM COUNTDOWN MATRIX" label, four digit groups (DAYS/HOURS/MINS/SECS) with colon separators and tabular numerals, using `nearestExamSubject` and `countdownParts`. Digit spans are `aria-hidden`, and the row has one `aria-label` text. "No doom foretold" with zeros when there is no exam. Date range from `examWeekRangeLabel(examWeek(...))`, or mock "Dec 13–19". Reduced-motion class disables flip and pulse.
    - Must not overlap at 320px. Use tokens only.
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.8, 2.9, 2.10, 2.11, 12.3, 12.4_

  - [x] 3.2 Create `BurdenPanel` with its own CSS
    - Files: `src/components/BurdenPanel.tsx`, `src/styles/burdenPanel.css`.
    - Props `{ subjects }`. Title, "N% Banished", glowing gradient bar with `role="progressbar"`, `aria-valuemin=0`, `aria-valuemax=100`, `aria-valuenow`, and the two captions from `burdenStats`.
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [x] 3.3 Create `DayCard` and `LunarStrip` with their own CSS
    - Files: `src/components/DayCard.tsx`, `src/styles/dayCard.css`, `src/components/LunarStrip.tsx`, `src/styles/lunarStrip.css`.
    - `LunarStrip` uses `examWeek`, maps exam subjects to days (UTC-day match), `examOrdinalLabels`, the final-exam rule, and `nowCardIndex`. It scrolls horizontally with snap inside its own container and shows the heading, sub label and "Active Bell Toll Alert" label.
    - `DayCard` (`tabIndex={0}`) shows date label, weekday, status icon, moon phase, theme title, bottom pill, "NOW" badge with orange outline, exam label with subject name, "FINAL EXEC" with medal, and a red edge accent when `isUrgent`. Non-exam days show the mock vigil label. Minimum 44px touch target.
    - No horizontal page scroll at 320px.
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10, 4.11, 4.12, 12.6, 12.7_

  - [x] 3.4 Create `ExamCard` and `RitesList` with their own CSS
    - Files: `src/components/ExamCard.tsx`, `src/styles/examCard.css`, `src/components/RitesList.tsx`, `src/styles/ritesList.css`.
    - `RitesList`: heading with power icon, "N Active Curses" chip, cards sorted with `sortByExamProximity` over subjects with a parseable `examDate`, first future card is `isMostUrgent`. Empty states with a "Carve first tombstone" button wired to `onOpenAddDrawer` (no subjects, and subjects without an exam date).
    - `ExamCard`: icon tile, "Name (CODE)" via `demoProfile`, badge, location/professor line, `T-minus Xh Ym` or "Already Entombed", date line via `examCardDateLabel` plus mock time, info panel with three facts, readiness line with tone dot, Purge_Button (primary when `isMostUrgent`, else ghost; disabled with "All rites performed" when `nextUnstudiedTopic` is null; otherwise calls `onToggleTopic` then `onToast` naming subject and topic). Long names wrap. Purge button at least 44x44px.
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.11, 5.12, 6.1, 6.2, 6.4, 6.5, 6.6, 11.1, 11.2, 11.3_

  - [x] 3.5 Create `SurvivalAlchemist` with its own CSS
    - Files: `src/components/SurvivalAlchemist.tsx`, `src/styles/survivalAlchemist.css`.
    - Title, "VIGOR BALANCE", two labelled range inputs (`htmlFor`/`id`; study 0-14 default 6.0, sleep 3-10 default 6.5, step 0.5, `aria-valuetext` from `formatHours`), tick labels, "Required Potions: Black Pumpkin Brew — N Draughts", sanity badge. Local state only.
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 12.6_

  - [x] 3.6 Create `PerpetualCandelabra` with its own CSS
    - Files: `src/components/PerpetualCandelabra.tsx`, `src/styles/perpetualCandelabra.css`.
    - Props `{ reducedMotion, onToast }`. Uses `useSoundscape({ onError: onToast })`. Toggle chip with `aria-pressed`, "Soundscape On" text when enabled, three candles (Focus, Solitude, Calm, different heights), caption and "432Hz Spell Frequency". Flicker animation only when not reduced motion.
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.7, 8.8_

  - [x] 3.7 Create `CasperFamiliarCard` with its own CSS
    - Files: `src/components/CasperFamiliarCard.tsx`, `src/styles/casperFamiliarCard.css`.
    - Props `{ subjects, now, onToast }`. Title, "Grimoire Guide" tag, `WispSprite`, quote in an `aria-live="polite"` region (exam name plus `tMinusLabel`, or mock tombstone prompt), "Grant +5% Mana Ward" button that only calls `onToast`.
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [x] 3.8 Create `BellTollFooter` with its own CSS
    - Files: `src/components/BellTollFooter.tsx`, `src/styles/bellTollFooter.css`.
    - Props `{ onToast }`. Bell icon, dispatch text, buttons "Sync with Google Crypt Calendar" and "Export Witching Syllabus (PDF)", each only calling `onToast`. No network, no file APIs.
    - _Requirements: 10.1, 10.2, 10.3_

- [x] 4. Page composition
  - [x] 4.1 Create `WitchingPage` with its own CSS and add any new tokens
    - Files: `src/components/WitchingPage.tsx`, `src/styles/witchingPage.css`, and `src/styles/tokens.css` (the only task allowed to edit it; add only tokens the witching components need).
    - Props `{ subjects, onToggleTopic, onOpenAddDrawer, onToast, reducedMotion, now? }`. Uses `useNow(1000)` when `now` is not passed. Renders `<h1 id="witching-page-title">Witching Hour</h1>`, a main column (CountdownMatrix with BurdenPanel, LunarStrip, RitesList) and a side column (SurvivalAlchemist, PerpetualCandelabra, CasperFamiliarCard), then BellTollFooter. Two columns at >= 1024px, stacked below, no horizontal scroll at 320px.
    - _Requirements: 1.5, 1.9, 2.6, 11.4, 12.1, 12.2, 12.3, 12.4, 12.9, 12.11_

- [x] 5. Page wiring
  - [x] 5.1 Wire the page into routing, nav and the shell, and update affected existing tests
    - Source edits: `src/types.ts` (add `'witching'` to `PageId`, narrow `NavTarget.sectionId` to `'coven'`), `src/utils/hashRouting.ts` (`#/witching` both ways), `src/components/Sidebar.tsx` (`NAV_ITEMS` "Witching Hour" entry gets `target: { page: 'witching' }`, no `sectionId`; Coven entry unchanged), `src/components/AppShell.tsx` (`activeSection` branch, `WitchingPage` render branch with `onOpenAddDrawer={() => setAddOpen(true)}`), `src/App.tsx` (`PAGE_HEADING_IDS.witching = 'witching-page-title'`).
    - Existing tests, updated in this same task: `src/App.pageSwitching.test.tsx` (add `#/witching` hash and sidebar navigation cases, focus on the h1), `src/components/GrimoireShell.test.tsx` (the "Witching Hour" nav test now expects a page switch, not an in-Grimoire scroll), `src/utils/hashRouting.property.test.ts` (include `'witching'` in the page list and expected-hash table; this covers Property 1).
    - Leave the hero card's `id="witching"` panel and its tests untouched.
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9_

- [x] 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Component and integration tests
  - [x] 7.1 Write unit tests for CountdownMatrix
    - New file `src/components/CountdownMatrix.test.tsx`: labels and chips, digits from a fixed `now`, "No doom foretold" with zeros, zeros once the exam has passed, single `aria-label` with `aria-hidden` digits, reduced-motion class, fallback range "Dec 13–19".
    - _Requirements: 2.1, 2.3, 2.4, 2.8, 2.9, 2.10, 2.11_

  - [x] 7.2 Write unit tests for BurdenPanel
    - New file `src/components/BurdenPanel.test.tsx`: real values, mock 64/9/5 fallback, progressbar attributes.
    - _Requirements: 3.1, 3.5, 3.6_

  - [x] 7.3 Write property test for BurdenPanel progress bar attributes
    - New file `src/components/BurdenPanel.property.test.tsx` (raised timeout, `cleanup()` between renders).
    - **Property 8: Rendered progress bar attributes mirror burden stats**
    - **Validates: Requirements 3.6**

  - [x] 7.4 Write unit tests for DayCard
    - New file `src/components/DayCard.test.tsx`: NOW badge, exam label, FINAL EXEC, urgent accent class, vigil label, focusable (`tabIndex` 0).
    - _Requirements: 4.3, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10_

  - [x] 7.5 Write unit tests for LunarStrip
    - New file `src/components/LunarStrip.test.tsx`: seven cards, heading and labels, ordinals across several exam days, no-exam fallback starting today.
    - _Requirements: 4.1, 4.2, 4.6, 4.8, 4.12_

  - [x] 7.6 Write unit tests for ExamCard
    - New file `src/components/ExamCard.test.tsx`: copy and layout fields, "Already Entombed", readiness dot per band, purge click calls `onToggleTopic` and `onToast`, disabled "All rites performed".
    - _Requirements: 5.3, 5.6, 5.7, 5.9, 5.10, 6.2, 6.4, 6.5_

  - [x] 7.7 Write property test for Purge_Button state
    - New file `src/components/ExamCard.property.test.tsx` (raised timeout, `cleanup()` between renders).
    - **Property 15: Purge button disables exactly when no unstudied topic remains**
    - **Validates: Requirements 6.2, 6.4, 6.5**

  - [x] 7.8 Write unit tests for RitesList
    - New file `src/components/RitesList.test.tsx`: heading and count chip, both empty states, "Carve first tombstone" calls `onOpenAddDrawer`.
    - _Requirements: 5.1, 11.1, 11.2, 11.3_

  - [x] 7.9 Write property tests for RitesList ordering and primary button
    - New file `src/components/RitesList.property.test.tsx` (raised timeout, `cleanup()` between renders, small `numRuns` and small subject arrays).
    - **Property 13: Rites list ordering and active count match reused helpers**
    - **Property 14: Exactly one Purge_Button is styled primary**
    - **Validates: Requirements 5.1, 5.2, 5.10, 6.1**

  - [x] 7.10 Write unit tests for SurvivalAlchemist
    - New file `src/components/SurvivalAlchemist.test.tsx`: defaults, label association, `aria-valuetext` updates on change, draught text and sanity badge update, no localStorage writes.
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8_

  - [x] 7.11 Write unit tests for PerpetualCandelabra
    - New file `src/components/PerpetualCandelabra.test.tsx` with a mocked `useSoundscape`: `aria-pressed` states, "Soundscape On" text, failure toast, three candles, flicker class toggled by `reducedMotion`.
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.7, 8.8_

  - [x] 7.12 Write unit tests for CasperFamiliarCard
    - New file `src/components/CasperFamiliarCard.test.tsx`: copy, `aria-live` region, no-exam quote, button calls `onToast` only.
    - _Requirements: 9.1, 9.3, 9.4, 9.5_

  - [x] 7.13 Write property test for Casper quote
    - New file `src/components/CasperFamiliarCard.property.test.tsx` (raised timeout, `cleanup()` between renders).
    - **Property 19: Casper quote names the real nearest exam**
    - **Validates: Requirements 9.2**

  - [x] 7.14 Write unit tests for BellTollFooter
    - New file `src/components/BellTollFooter.test.tsx`: text, both buttons call `onToast`, `fetch` is never called.
    - _Requirements: 10.1, 10.2, 10.3_

  - [x] 7.15 Write unit tests for WitchingPage
    - New file `src/components/WitchingPage.test.tsx`: h1, all sections present, empty states with no subjects, fake-timer countdown tick and interval cleanup on unmount when `now` is omitted.
    - _Requirements: 1.5, 2.6, 2.7, 11.4, 12.11_

  - [x] 7.16 Write property test for localStorage keys
    - New file `src/components/WitchingPage.property.test.tsx` (raised timeout, clear localStorage and `cleanup()` between runs).
    - **Property 20: No new localStorage keys are ever created**
    - **Validates: Requirements 7.7, 12.9**

  - [x] 7.17 Write integration test for navigation to the page
    - New file `src/App.witching.test.tsx`: Sidebar "Witching Hour" opens the page, hash is `#/witching`, `aria-current="page"` on the nav item, h1 focused, loading with `#/witching` resolves to the page, Grimoire hero `id="witching"` panel still renders on the Grimoire page, Purge click updates the topic through the real handler.
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6, 1.8, 6.3_

- [x] 8. Visual polish
  - [x] 8.1 Polish the witching styles
    - Edit only the witching files: `src/styles/witchingPage.css`, `countdownMatrix.css`, `burdenPanel.css`, `lunarStrip.css`, `dayCard.css`, `ritesList.css`, `examCard.css`, `survivalAlchemist.css`, `perpetualCandelabra.css`, `casperFamiliarCard.css`, `bellTollFooter.css`, and the corresponding `Witching*`/witching component files only if markup must change for styling.
    - Check dark purple/black theme with glowing accents, gothic headings, Space Grotesk body, 4.5:1 contrast, 44px targets, visible focus rings, reduced-motion overrides, and no horizontal overflow from 320px up. Do not edit `tokens.css` or any non-witching file.
    - _Requirements: 12.3, 12.4, 12.5, 12.6, 12.7, 12.8_

- [x] 9. Final checkpoint - Run type check and full test suite
  - Run `npx tsc -b` and `npx vitest --run`. Fix any failures, and ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- Property tests that render components: raise the timeout, call `cleanup()` between renders, keep `numRuns` and generated array sizes small.
- No jest-dom in this project. Use plain DOM assertions, and add `afterEach(cleanup)` in every component test file.
- Each property test lives in its own new file so tests in the same wave never share a file.
- Property 1 (hash round trip) is covered by the update to `hashRouting.property.test.ts` in task 5.1.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4", "1.5", "1.6", "1.7"] },
    { "id": 1, "tasks": ["1.8", "1.9", "1.10", "1.11", "1.12", "1.13", "1.14", "1.15", "1.16", "1.17", "1.18", "1.19", "1.20", "1.21", "2.1", "2.2"] },
    { "id": 2, "tasks": ["2.3", "2.4", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8"] },
    { "id": 3, "tasks": ["4.1"] },
    { "id": 4, "tasks": ["5.1"] },
    { "id": 5, "tasks": ["7.1", "7.2", "7.3", "7.4", "7.5", "7.6", "7.7", "7.8", "7.9", "7.10", "7.11", "7.12", "7.13", "7.14", "7.15", "7.16", "7.17"] },
    { "id": 6, "tasks": ["8.1"] }
  ]
}
```
