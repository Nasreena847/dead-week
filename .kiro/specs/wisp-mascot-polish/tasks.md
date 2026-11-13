# Implementation Plan: Wisp Mascot Polish

## Overview

Presentation-only upgrade in TypeScript, React and Vite. Pure logic modules come first (messages, highest curse, event detection, bubble placement, intro timing), then the Wisp hook and components, then layout polish, then wiring in `App.tsx`. The curse calculation, data models and localStorage logic are not touched: `useSubjects.ts`, `curseLevelFor.ts` and `types.ts` stay unchanged, and Wisp only reads `subjects`. Property tests use `vitest` and `fast-check`, both already installed.

## Tasks

- [x] 1. Build the pure logic modules and their property tests
  - [x] 1.1 Create `src/utils/wispMessages.ts`
    - Export `WISP_LABEL`, `GREETING_EMPTY`, `greetingFor(soulCount)`, `WORRIED_LINES` (includes "The exam is close!"), `HAPPY_LINES`, `CHECKED_LINE` ("+10"), `CLICK_LINES` (exactly 8) and `pickLine(lines, rng?)`
    - `pickLine` clamps the index so an `rng()` of 1 stays in range
    - This is the only file that defines Wisp text
    - _Requirements: 3.1, 3.2, 4.3, 4.4, 4.5, 5.1, 5.2, 8.1, 8.2_

  - [x] 1.2 Create `src/utils/highestCurse.ts`
    - `highestCurse(subjects)` returns 0 for an empty list, otherwise the max stored `curseLevel` clamped to 0..100
    - Read the stored value only; do not recompute curse
    - _Requirements: 4.1, 4.2, 4.6_

  - [x] 1.3 Create `src/utils/wispEvents.ts`
    - Export `WispMood`, `WispEvent`, `moodFor(highest)` (reuses `getTombstoneState`: calm to `calm`, haunted to `worried`, else `neutral`) and `detectWispEvent(prev, next)`
    - Match subjects by `id` and compare only subjects present in both snapshots
    - Priority: `fullyStudied`, then `worried`, then `checked`; never mutate inputs
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [x] 1.4 Create `src/utils/bubblePlacement.ts`
    - `placeBubble({ wisp, bubble, viewport, margin, gap, tailInset })` returns `{ left, top, tailX, side }`
    - Center on Wisp, clamp into the viewport, prefer above, clamp the tail inside the bubble
    - _Requirements: 6.2, 14.3_

  - [x] 1.5 Create `src/utils/introDelay.ts`
    - Export `INTRO_TITLE_MS` (800), `INTRO_CARD_MS` (500), `INTRO_STEP_MS` (150) and `introDelayMs(index)` with the index capped at 9
    - _Requirements: 13.2, 13.3_

  - [x]* 1.6 Write property test for highest curse
    - File: `src/utils/highestCurse.test.ts`
    - **Property 1: Highest curse is the bounded maximum**
    - **Validates: Requirements 4.1, 4.2, 4.6**

  - [x]* 1.7 Write property test for mood thresholds
    - File: `src/utils/wispEvents.test.ts`
    - **Property 2: Mood follows the curse thresholds**
    - **Validates: Requirements 4.1, 4.2**

  - [x]* 1.8 Write property test for greeting text
    - File: `src/utils/wispMessages.test.ts`
    - **Property 3: Greeting text reflects the subject count**
    - **Validates: Requirements 3.1, 3.2**

  - [x]* 1.9 Write property test for no change means no event
    - File: `src/utils/wispEvents.test.ts`
    - **Property 4: No change means no event**
    - **Validates: Requirements 4.3, 4.4, 4.5**

  - [x]* 1.10 Write property test for detecting a checked topic
    - File: `src/utils/wispEvents.test.ts`
    - Deep-freeze inputs to catch mutation
    - **Property 5: Checking a topic is detected**
    - **Validates: Requirements 4.4, 4.5, 4.6**

  - [x]* 1.11 Write property test for crossing the worried threshold
    - File: `src/utils/wispEvents.test.ts`
    - **Property 6: Crossing the worried threshold is detected**
    - **Validates: Requirements 4.3**

  - [x]* 1.12 Write property test for line picking
    - File: `src/utils/wispMessages.test.ts`
    - **Property 7: Line picking stays inside the list**
    - **Validates: Requirements 5.1**

  - [x]* 1.13 Write property test for bubble placement
    - File: `src/utils/bubblePlacement.test.ts`
    - **Property 8: Bubble stays inside the viewport and points at Wisp**
    - **Validates: Requirements 6.2, 14.3**

  - [x]* 1.14 Write property test for intro timing
    - File: `src/utils/introDelay.test.ts`
    - **Property 9: Intro finishes within three seconds**
    - **Validates: Requirements 13.2, 13.3**

- [x] 2. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 3. Build the Wisp hook, components and styles
  - [x] 3.1 Create `src/hooks/useWisp.ts`
    - State: `docked`, `bubble { id, text, visible }`, `spinId`, `happy`
    - Initial greeting from `greetingFor(subjects.length)`, hidden after 4000 ms, then `docked` becomes false
    - Diff `subjects` against a previous-snapshot ref with `detectWispEvent`; no event on first run (StrictMode safe)
    - Handle `fullyStudied`, `worried`, `checked`, and `onWispClick` with `pickLine(CLICK_LINES)`
    - A new bubble clears the old timer (about 3000 ms); clear all timers on unmount
    - `mood = happy ? 'happy' : moodFor(highestCurse(subjects))`
    - If the React lint rule flags `setState` in an effect, use `useReducer` or a render-time previous-value pattern
    - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1_

  - [x] 3.2 Create `src/components/WispSprite.tsx`
    - Inline SVG (`viewBox="0 0 64 72"`) with white body, glow, blush, wavy tail, no image file
    - Faces for `calm`, `neutral`, `worried` and `happy`
    - `role="img"` with `<title>` and `aria-label` from `WISP_LABEL`
    - _Requirements: 1.1, 1.2, 1.3, 4.1, 4.2, 4.5_

  - [x] 3.3 Create `src/components/SpeechBubble.tsx`
    - Always-mounted `role="status"` `aria-live="polite"` text region
    - `data-visible` and `data-side` attributes, inline `left`, `top`, `--tail-x`
    - Text `#1a0d2e` on `#f1e9ff`
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x] 3.4 Create `src/components/Wisp.tsx`
    - Render layer, dock, wander wrapper, native `<button>` body with a keyed spin wrapper, `WispSprite`, and a sibling `SpeechBubble`
    - Apply `wisp-layer--docked` and `wisp-layer--speaking` modifiers
    - Use `useLayoutEffect` to measure the body and bubble and call `placeBubble`; skip when refs are null
    - Take `subjects` as a prop and never call mutation callbacks
    - _Requirements: 2.4, 2.5, 3.1, 3.3, 4.4, 5.1, 5.3, 6.2, 8.2, 14.3_

  - [x] 3.5 Create `src/styles/wisp.css`
    - Layer (`pointer-events: none`, z-index 50), body (`pointer-events: auto`, at least 44px), dock transitions
    - Wander keyframes animating only `transform` with direction tilt, bob, spin, bubble fade and tail
    - Bubble `max-width: min(260px, calc(100vw - 16px))`
    - `prefers-reduced-motion: reduce` block: Wisp fixed in the bottom-right corner, animations and transitions off
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 6.2, 6.3, 7.1, 7.2, 14.3_

  - [x]* 3.6 Write unit tests for Wisp
    - `WispSprite`: svg with accessible name, no `img`
    - `Wisp` with fake timers: greeting text and hide after 4000 ms, click shows a click line, Enter and Space activate, rerender with a flipped topic shows "+10", last topic shows a happy line
    - `CLICK_LINES.length === 8`; `SpeechBubble` keeps `aria-live="polite"` when hidden
    - Contrast helper asserts at least 4.5:1 for `#1a0d2e` on `#f1e9ff`
    - Source scan: Wisp component and hook sources contain no message-module literals
    - _Requirements: 1.1, 1.2, 1.3, 3.1, 3.2, 3.3, 4.4, 4.5, 5.1, 5.2, 5.3, 6.1, 6.4, 8.2_

- [x] 4. Polish layout and wire everything together
  - [x] 4.1 Add Background_Wisps
    - Create `src/components/BackgroundWisps.tsx` with 5 faint white translucent inline SVG shapes, `pointer-events: none`
    - Update `AtmosphereLayer.tsx` to render it in place of the green `GhostSVG` ghosts (keep moon, fog, ground)
    - Remove `.atmo-ghost*` rules from `atmosphere.css` and keep `ghost-float`
    - Append drift styles (transform animation only, slow) to `wisp.css`
    - _Requirements: 7.3, 11.1, 11.2, 11.3_

  - [x] 4.2 Add buttons, spacing and touch targets
    - In `global.css`: add `--space-12`, glowing orange `.btn-primary`, purple outline `.btn-secondary` (keep `.btn-ghost` alias), `min-width` and `min-height` of 44px on buttons and inputs
    - Apply classes in `AddSubjectForm.tsx` (submit primary, add-topic secondary) and `AddTopicForm.tsx` (submit secondary); remove the custom submit rule
    - Update `AddSubjectForm.test.tsx` only if markup changes break it
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 15.4_

  - [x] 4.3 Update the tombstone card, curse meter and empty state
    - `CurseMeter.tsx`: row layout with track beside number and State_Label, same props, State_Label from the existing state
    - `tombstone.css`: header stacks title above meter, track at least 16px tall with a visible empty track at level 0, topic label min-height 44px
    - `TopicList.tsx`: friendly empty-state message when `topics` is empty
    - Update `CurseMeter.test.tsx` and `Tombstone.test.tsx` for the new markup
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 12.4, 15.4_

  - [x] 4.4 Add the intro animation to the graveyard
    - `Graveyard.tsx`: wrap each `Tombstone` in `div.graveyard-slot` with `--card-index`; set `graveyard--intro` on first render and remove it after 3000 ms
    - `graveyard.css`: center the grid, slot styles, 640px two-column and 1024px auto-fill breakpoints
    - Append `intro-fade` (title) and `intro-rise` (staggered cards, delay `calc(800ms + min(var(--card-index), 9) * 150ms)`) to `wisp.css`, with movement disabled under reduced motion
    - Update `Graveyard.test.tsx` for the slot wrapper
    - _Requirements: 7.3, 9.2, 13.1, 13.2, 13.3, 14.1, 14.2, 15.4_

  - [x] 4.5 Wire Wisp and page layout in the app
    - `App.tsx`: import `App.css` and `wisp.css`, render `<Wisp subjects={subjects} />`
    - `index.css`: remove the template `#root` block (fixed width, borders, text-align)
    - `App.css` and `AppHeader.tsx`: 1100px centered content, divider element, tagline, top room for Wisp's home spot
    - Confirm no horizontal scroll and the bubble stays inside the viewport at 360px, 768px and 1280px
    - _Requirements: 2.5, 3.1, 9.1, 9.2, 9.3, 9.4, 13.1, 14.1, 14.2, 14.3, 15.1, 15.2_

  - [x]* 4.6 Write unit tests for the polish work
    - `TopicList` empty state, `CurseMeter` row with `role="meter"` values, `Graveyard` slot wrapper and intro class removal after 3000 ms, `AtmosphereLayer` contains background wisps and no green ghost markup
    - _Requirements: 10.4, 10.5, 10.6, 11.1, 13.2_

- [x] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Final verification
  - [x] 6.1 Verify build and tests pass
    - Run `npm run build` and fix any TypeScript or Vite errors
    - Run `npm test` and fix any failures
    - Confirm `useSubjects.ts`, `curseLevelFor.ts` and `types.ts` have no diff
    - _Requirements: 15.1, 15.2, 15.3, 15.4_

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests validate the nine correctness properties in the design
- Unit tests validate specific examples and edge cases
- Visual checks (wander path, reduced motion, 360px layout) are manual and not listed as tasks

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.4", "1.5"] },
    { "id": 1, "tasks": ["1.3", "1.6", "1.8", "1.13", "1.14", "3.3", "3.5", "4.2", "4.3"] },
    { "id": 2, "tasks": ["1.7", "1.12", "3.1", "3.2", "4.1"] },
    { "id": 3, "tasks": ["1.9", "3.4", "4.4"] },
    { "id": 4, "tasks": ["1.10", "3.6", "4.5"] },
    { "id": 5, "tasks": ["1.11", "4.6"] },
    { "id": 6, "tasks": ["6.1"] }
  ]
}
```
