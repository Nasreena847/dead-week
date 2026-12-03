# Implementation Plan: Product Redesign "Grave Ledger"

## Overview

The redesign is implemented in TypeScript (React 19 + Vite, localStorage, no backend), as the design specifies. Work proceeds bottom-up: design tokens and pure helper modules first, then hooks, then the Wisp checks, then UI components (Intro, Dashboard, Modal, Tombstone, Atmosphere), and finally wiring in `App.tsx`, cleanup, and a build verification.

Steering rules from `.kiro/steering/style.md` apply to every task: dark spooky purple/black theme with glowing accents, gothic headings and readable body text, mobile-friendly layout, small well-named components with short comments on tricky logic, curse level always 0 to 100, and no features beyond the spec. Existing logic (`curseLevelFor`, `useSubjects`, `getTombstoneState`, `formatDaysLeft`, `highestCurse`, `wispMessages`, `wispEvents`, `useWisp`, `topicValidation`, `types.ts`) stays unmodified.

Tests use Vitest, React Testing Library, and `fast-check` (already installed). Property tests run at least 100 iterations and carry the tag comment `Feature: product-redesign-grave-ledger, Property N: <text>`.

## Tasks

- [x] 1. Design tokens and global styles
  - [x] 1.1 Create `src/styles/tokens.css` and rewrite `src/styles/global.css` to use it
    - Declare colors (indigo/black base, purple surface, pumpkin primary, moon-white text, muted text, danger), radii, spacing (multiples of 8px, 8 to 128px), shadows, and font families (`--font-display` Creepster with `fantasy` fallback, `--font-ui` sans-serif stack, `--font-hand` Caveat with `cursive` fallback) on `:root`
    - Make `global.css` reference tokens through `var()` only; apply `--font-display` to `h1` to `h6` and `--font-ui` elsewhere
    - Add the Caveat font to the Google Fonts link in `index.html`
    - Add global button styles: primary (glowing orange fill), secondary (purple outline), hover, active, and `:focus-visible` states (at least 2px outline), plus a 44px minimum touch target
    - Add a global `prefers-reduced-motion: reduce` rule that disables non-essential animation and transition
    - Prevent horizontal scrolling at 360px, 768px, and 1280px
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 1.6, 1.7, 1.8, 12.1, 12.2, 12.3, 12.7, 12.8_

  - [x]* 1.2 Write smoke tests for `tokens.css`
    - Check that all five token categories are present, every spacing token is a multiple of 8 between 8 and 128px, and the text/base contrast ratio is at least 4.5:1 (small `contrastRatio` test helper)
    - Scan component CSS files for hard-coded hex colors, radii, spacing, shadows, and font families outside `tokens.css`
    - _Requirements: 1.1, 1.2, 1.4, 1.7_

- [x] 2. Pure helper modules
  - [x] 2.1 Create `src/utils/introTimeline.ts`
    - Export `IntroPhase`, `INTRO_PHASES` (rise 1200, open 1000, write 2400, wave 900, fade 500 ms), `INTRO_TOTAL_MS` (6000), and `introPhaseAt(elapsedMs)`
    - _Requirements: 2.3, 2.4, 2.5, 2.6, 2.7_

  - [x]* 2.2 Write property test for intro phase progression
    - **Property 1: Intro phase progression**
    - **Validates: Requirements 2.3, 2.5, 2.6, 2.7**

  - [x] 2.3 Create `src/utils/dashboardStats.ts`
    - Export `DashboardStats`, `nextExamDays`, `computeStats`, and `heroGreeting`
    - Reuse `highestCurse` and the UTC-midnight day math used by `formatDaysLeft`; skip past and unparsable dates; never mutate input or recompute curse values
    - _Requirements: 5.3, 5.4, 5.7, 5.8, 5.9, 5.10, 13.1_

  - [x]* 2.4 Write property test for dashboard stats
    - **Property 2: Dashboard stats match the subject data**
    - **Validates: Requirements 5.3, 5.4, 5.8, 5.9, 5.10**

  - [x]* 2.5 Write property test for the hero greeting
    - **Property 3: Hero greeting contains the subject count**
    - **Validates: Requirements 5.7**

  - [x] 2.6 Create `src/utils/draftChips.ts`
    - Export `validateChip`, `addChip`, `removeChipAt`, `validateSubjectName`, and `validateExamDate`
    - Trim input, compare chips case-insensitively, limit names and chips to 100 characters, accept only real `YYYY-MM-DD` calendar dates
    - Leave `topicValidation.ts` and `useSubjects` unchanged
    - _Requirements: 7.2, 7.3, 7.4, 7.5, 7.6_

  - [x]* 2.7 Write property test for chip add and remove
    - **Property 6: Chip add and remove**
    - **Validates: Requirements 7.2, 7.3, 7.6**

  - [x]* 2.8 Write property test for subject field validation
    - **Property 7: Subject field validation**
    - **Validates: Requirements 7.4, 7.5**

  - [x] 2.9 Create `src/utils/curseVisuals.ts`
    - Export `intensityFor` (0..1, non-decreasing), `effectsFor` (per-state glow, flicker, cracks, aura), and `STATE_ICON` (a distinct icon per state)
    - Derive state with the existing `getTombstoneState`
    - _Requirements: 8.4, 8.5, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6_

  - [x]* 2.10 Write property test for state effects
    - **Property 10: State effects follow the level ranges**
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6**

  - [x] 2.11 Create `src/utils/keyboard.ts`
    - Export `shouldOpenOnN` (key n/N, no Ctrl/Alt/Meta, modal closed, active element not an input, textarea, select, or editable) and `nextFocusIndex` (wrapping Tab order)
    - _Requirements: 6.5, 6.6, 6.10_

  - [x]* 2.12 Write property test for the N shortcut predicate
    - **Property 4: N shortcut predicate**
    - **Validates: Requirements 6.5, 6.6**

  - [x]* 2.13 Write property test for focus wrap
    - **Property 5: Focus wrap**
    - **Validates: Requirements 6.10**

- [x] 3. Hooks
  - [x] 3.1 Create `src/hooks/usePrefersReducedMotion.ts`
    - Read `matchMedia('(prefers-reduced-motion: reduce)')` inside try/catch, subscribe to changes, and return `false` when `matchMedia` is missing or throws
    - _Requirements: 4.6, 12.7_

  - [x] 3.2 Create `src/hooks/useIntroPhase.ts`
    - Advance phases with timers from `INTRO_PHASES`; expose `phase` and `finish()`; `finish()` clears every timer; start no timers when reduced motion is active; wrap timer setup in try/catch and call `onFinish` on error
    - Never touch localStorage or any other storage
    - _Requirements: 2.7, 2.9, 2.10, 3.8, 4.3_

  - [x] 3.3 Create `src/hooks/useFocusTrap.ts`
    - Trap Tab and Shift+Tab inside a container using `nextFocusIndex`, focus the first focusable element on open, and restore focus to the opener on close (fall back to a given element if the opener left the DOM)
    - _Requirements: 6.9, 6.10, 6.13, 6.14_

  - [x]* 3.4 Write unit tests for the hooks
    - `usePrefersReducedMotion`: true, false, missing `matchMedia`, throwing `matchMedia`
    - `useIntroPhase`: phase order with fake timers, `finish()` clears timers, no timers under reduced motion, no `setItem` calls
    - `useFocusTrap`: wrap in both directions, focus return, fallback focus
    - _Requirements: 2.9, 3.8, 4.3, 4.6, 6.10, 6.13, 6.14_

- [x] 4. Wisp implementation checks
  - [x] 4.1 Confirm `WispSprite.tsx` renders `calm` and `neutral` as smiling and `worried` as worried
    - Inspect the `Face` switch; fix it only if `calm` or `neutral` does not render a smile
    - Extend `WispSprite.test.tsx` with a case for each of `calm`, `neutral`, and `worried`
    - _Requirements: 10.4, 10.5_

  - [x] 4.2 Check the `wisp-bob` keyframes in `src/styles/wisp.css`
    - Make sure vertical bobbing never exceeds 12px; reduce the amplitude (CSS only) if it does
    - Confirm the reduced-motion rule keeps the Wisp fixed with no wandering, bobbing, or spinning, while `SpeechBubble` text still updates
    - _Requirements: 10.2, 10.12_

  - [x]* 4.3 Write property test for the Wisp mood threshold
    - **Property 11: Wisp mood threshold**
    - **Validates: Requirements 10.4, 10.5**

  - [x]* 4.4 Write unit tests for Wisp text limits
    - `CLICK_LINES` has exactly 8 lines of 1 to 60 characters, `GREETING_MS` is at most 5000, and `CHECKED_LINE` is `+10`
    - _Requirements: 10.3, 10.6, 10.9_

- [x] 5. Intro components
  - [x] 5.1 Create `IntroBook`, `IntroLines`, `IntroWisp`, and `src/styles/intro.css`
    - `IntroBook`: inline SVG black leather book with an embossed skull or sigil, fog and candle glow, CSS 3D page flip (0.8 to 1.5 s); static open book under reduced motion
    - `IntroLines`: exactly three original lines in `--font-hand`, typewriter or ink reveal (each line visible within 1.5 s); fully visible under reduced motion
    - `IntroWisp`: reuses `WispSprite`, peeks and waves for 0.8 to 1.5 s
    - Use only CSS and inline SVG, with no image files; one exported component per file
    - _Requirements: 2.2, 2.3, 2.4, 2.5, 2.8, 4.1, 13.4_

  - [x] 5.2 Create `IntroErrorBoundary` and `Intro`
    - `Intro`: full-screen overlay, visible `Skip` button (focusable, with a focus indicator) within 100 ms, skip on click anywhere and on Enter or Space (document-level `keydown`), calls `onFinish` once
    - Under reduced motion, show the static book plus an "Enter" button, with no timers and no animation
    - `IntroErrorBoundary` calls `onError` so the Dashboard shows within 1 second
    - _Requirements: 2.1, 2.9, 2.10, 3.1, 3.2, 3.3, 3.4, 3.6, 3.8, 4.1, 4.2, 4.3, 4.4_

  - [ ]* 5.3 Write unit tests for the Intro
    - Skip button visible and focusable; click, Enter, and Space skip; error boundary falls back; reduced motion shows three lines and an Enter button with no timers (fake timers); no storage writes
    - _Requirements: 2.9, 2.10, 3.1, 3.2, 3.3, 3.4, 3.6, 4.1, 4.2, 4.3, 4.4_

- [ ] 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Dashboard components
  - [x] 7.1 Create `TopBar`, `HeroStrip`, `StatsRow`, `StatCard`, and `src/styles/dashboard.css`
    - `TopBar`: sticky, logo and "Dead Week" at the left, subject-count chip and days-to-exam chip (placeholder "—" when none) at the right, `+ New Subject` primary button
    - `HeroStrip`: `h1` (max 40 chars), tagline (max 100 chars), Wisp bubble using `heroGreeting`
    - `StatsRow`: four cards (Subjects, Topics left, Highest curse, Next exam) from `computeStats`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10_

  - [x] 7.2 Create `SubjectGrid`, `EmptyState`, `FloatingAddButton`, and `src/styles/subjectgrid.css`
    - `SubjectGrid`: centered, max width 1100px, 1 column under 600px, 2 columns at 600 to 1023px, 3 columns at 1024px and up
    - `EmptyState`: inline SVG illustration and a `+ New Subject` call-to-action
    - `FloatingAddButton`: shown only under 600px, at least 44px by 44px, with an accessible name
    - _Requirements: 5.11, 5.12, 5.13, 5.14, 5.15, 5.16, 6.3, 6.4, 12.3_

  - [ ] 7.3 Create `Dashboard` shell
    - Compose `TopBar`, `HeroStrip`, `StatsRow`, `SubjectGrid` or `EmptyState`, `FloatingAddButton`, and `SubjectModal`
    - Add `dashboard--revealed` when revealed; keep the `h1` focusable (`tabIndex={-1}`) through a forwarded ref; stay mounted but hidden (`visibility: hidden`, `aria-hidden`, `inert`) until revealed
    - Scope card entrance animations under `.dashboard--revealed` and run them only for newly added cards
    - _Requirements: 3.5, 3.7, 6.1, 7.8, 7.9, 8.13_

  - [ ]* 7.4 Write unit tests for the Dashboard
    - Sticky top bar, chips and placeholders, empty-state CTA opens the modal, floating button shown only under 600px, hidden-until-revealed attributes, no add-subject fields while the modal is closed
    - _Requirements: 3.7, 5.1, 5.4, 5.10, 5.15, 5.16, 6.1, 6.3_

- [x] 8. Subject modal
  - [x] 8.1 Create `TopicChip`, `SubjectModal`, and `src/styles/modal.css`
    - `SubjectModal`: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` pointing to a visible title; three labelled fields (name, exam date, topic); Enter or "+" adds a chip and keeps focus in the topic field; inline themed errors with `role="alert"` and `aria-describedby`; submit passes `{ name: trimmed, examDate, topics: chips }` (0 or more chips) to `onAdd`, closes, and clears all fields
    - Close on Escape and on backdrop click without saving; use `useFocusTrap` for focus handling; scale and fade animation of 150 to 300 ms, none under reduced motion
    - Panel is centered, parchment/crypt styled with a soft glow, and fits without horizontal scroll at 320px
    - `TopicChip`: remove button with an accessible name
    - _Requirements: 6.7, 6.8, 6.9, 6.10, 6.11, 6.12, 6.13, 6.14, 6.15, 6.16, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 12.5_

  - [ ]* 8.2 Write property test for submitted drafts
    - **Property 8: Submitted draft preserves entered values**
    - **Validates: Requirements 7.7**

  - [ ]* 8.3 Write unit tests for the modal
    - ARIA attributes, initial focus, focus trap, Escape, backdrop click, focus return and fallback, inline errors keep values, duplicate chip rejected
    - _Requirements: 6.8, 6.9, 6.10, 6.11, 6.12, 6.13, 6.14, 7.4, 7.5, 7.6_

- [x] 9. Tombstone and Curse Meter
  - [x] 9.1 Create `CurseMeter` (update) and `DaysLeftChip`
    - `CurseMeter` props `{ curseLevel, state }`: ring or bar, exact integer level (clamped 0..100), state text, per-state icon from `STATE_ICON`, and color/glow intensity from `intensityFor`
    - `DaysLeftChip` wraps `formatDaysLeft`
    - _Requirements: 8.3, 8.4, 8.5, 8.6_

  - [x]* 9.2 Write property test for the curse meter display
    - **Property 9: Curse meter display**
    - **Validates: Requirements 8.3, 8.5**

  - [x] 9.3 Update `Tombstone` and `src/styles/tombstone.css`
    - Arched stone shape (rounded top, flat bottom), carved-style gothic name above the meter, exam date and `DaysLeftChip`, topic checklist with 44px by 44px checkbox targets, labelled add-topic input (contrast at least 4.5:1)
    - Delete shows a confirm step with confirm and cancel; confirm uses the existing delete logic, cancel keeps everything
    - State classes from `effectsFor`: calm constant glow, flickering loop, cracked overlay (`pointer-events: none`), haunted overlay plus pulsing red aura; previous state effects removed on change
    - Hover lift (150 to 300 ms) and entrance animation (300 to 600 ms), both removed under reduced motion while state effects stay visible as static visuals
    - _Requirements: 8.1, 8.2, 8.6, 8.7, 8.8, 8.9, 8.10, 8.11, 8.12, 8.13, 8.14, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7_

  - [ ]* 9.4 Write unit tests for the Tombstone
    - Confirm and cancel delete, checkbox target size class, distinct icon per state, per-state classes, reduced-motion static effects
    - _Requirements: 8.4, 8.7, 8.9, 8.11, 9.7_

- [x] 10. Atmosphere
  - [x] 10.1 Update `AtmosphereLayer` and `src/styles/atmosphere.css`
    - Night gradient, one glowing moon, 20 to 60 twinkling stars, at least one fog layer looping 20 s or longer, 3 to 8 faint white wisps, and a ground strip; CSS and inline SVG only
    - Fixed behind content, full viewport, `pointer-events: none`, `aria-hidden`; static under reduced motion; keep text contrast at the brightest frame
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

  - [x]* 10.2 Write unit tests for the Atmosphere
    - Star count within 20 to 60, wisp count within 3 to 8, `aria-hidden`, no pointer events, static state under reduced motion
    - _Requirements: 11.1, 11.2, 11.4_

- [ ] 11. Wire everything in `App.tsx`
  - [ ] 11.1 Update `App.tsx` and `main.tsx`
    - Hold `introDone` state; render `IntroErrorBoundary` + `Intro`, the always-mounted `Dashboard`, `AtmosphereLayer`, and mount `Wisp` only after `introDone` so its greeting starts when the Intro ends
    - Use `useSubjects` and `computeStats` as the data source; open the modal from the New Subject button, the empty-state CTA, the floating button, and the `N` key (`shouldOpenOnN`); pass the opener element as `returnFocusTo`
    - Focus the Dashboard `h1` within 100 ms of the Intro ending; import `tokens.css` first
    - _Requirements: 2.1, 2.10, 3.5, 3.7, 5.6, 5.16, 6.2, 6.4, 6.5, 6.6, 10.3, 13.2, 13.3_

  - [ ] 11.2 Remove superseded files
    - Delete `AddSubjectForm.tsx`, `Graveyard.tsx`, `introDelay.ts`, and their tests, and drop the old `graveyard.css` import and `App.css` rules no longer used
    - Delete a file only when nothing imports it any more; keep `AddTopicForm` and `TopicItem` if the new `Tombstone` still uses them
    - _Requirements: 13.4, 13.5_

  - [ ]* 11.3 Write property test for stored data preservation
    - **Property 12: Stored data is preserved through load and intro**
    - Use a stubbed `localStorage` and a mocked `matchMedia`, covering both animated and reduced-motion intros
    - **Validates: Requirements 3.8, 4.5, 13.2**

  - [ ]* 11.4 Write integration tests for app flows
    - Add a subject through the modal and see its tombstone; `N` opens the modal; unreadable storage still lets the app run
    - _Requirements: 6.5, 7.7, 13.3_

- [ ] 12. Final verification
  - [ ] 12.1 Run the full verification
    - Run `npm test` (`vitest --run`) and `npm run build`; fix any failure
    - `npm run build` must exit 0 with zero TypeScript errors and zero build errors; existing tests for `curseLevelFor`, `getTombstoneState`, `formatDaysLeft`, `highestCurse`, `wispEvents`, `wispMessages`, and `bubblePlacement` must pass unchanged
    - _Requirements: 13.1, 13.6_

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- Each task references specific requirements for traceability.
- Checkpoints ensure incremental validation.
- Property tests validate universal correctness properties; unit tests validate examples and edge cases.
- Tasks 4.1 and 4.2 are the two implementation checks from the design (smiling `calm`/`neutral` faces, `wisp-bob` within 12px).
- Manual checks outside this plan: no horizontal scroll at 360, 768, 1280px, contrast over the atmosphere, and Intro feel near 6 s.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1", "2.3", "2.6", "2.9", "2.11", "3.1", "4.1", "4.2"] },
    { "id": 1, "tasks": ["1.2", "2.2", "2.4", "2.5", "2.7", "2.8", "2.10", "2.12", "2.13", "3.2", "3.3", "4.3", "4.4", "5.1", "7.1", "7.2", "9.1", "10.1"] },
    { "id": 2, "tasks": ["3.4", "5.2", "8.1", "9.2", "9.3", "10.2"] },
    { "id": 3, "tasks": ["5.3", "7.3", "8.2", "8.3", "9.4"] },
    { "id": 4, "tasks": ["7.4", "11.1"] },
    { "id": 5, "tasks": ["11.2"] },
    { "id": 6, "tasks": ["11.3", "11.4"] },
    { "id": 7, "tasks": ["12.1"] }
  ]
}
```
