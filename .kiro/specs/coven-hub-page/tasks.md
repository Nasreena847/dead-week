# Implementation Plan: Coven Study Hub Page

## Overview

Language: TypeScript (React + Vite, Vitest, fast-check, React Testing Library). Build order: pure modules and mock data, then the page components, then routing and nav wiring (including updating existing tests), then one final check. Tasks are kept few and large because of the submission deadline.

Rules that apply to every task:
- No two tasks in the same wave edit the same file.
- The project has no jest-dom. Use plain DOM assertions (`textContent`, `getAttribute`, `querySelector`, `disabled`).
- Every component test file calls `afterEach(cleanup)`.
- Property tests use `fast-check`, at least 100 runs, and carry the comment `Feature: coven-hub-page, Property N: <title>`.
- Flag mock data with `// MOCK:` comments. Do not change the shape of the keys `dead-week:grimoire` or `dead-week:subjects`. The only new key is `dead-week:coven`.
- Only task 1.1 may edit `src/styles/tokens.css`.

## Tasks

- [x] 1. Pure modules and mock data
  - [x] 1.1 Create the Coven data, state, storage and helper modules
    - Create `src/utils/covenData.ts` (ROOMS, GHOSTS, BASE_KARMA, WHISPER_KARMA, mock leaderboard entries, all marked `// MOCK:`), `src/utils/covenState.ts` (`CovenState`, `defaultCovenState`, `enterRoom`, `leaveRoom`, `roomGhostCount`, `sendWhisper`, `setBuddy`), `src/utils/covenStorage.ts` (`COVEN_STORAGE_KEY = 'dead-week:coven'`, `parseCovenState`, `serializeCovenState`, `loadCoven`, `saveCoven` with try/catch), `src/utils/roomTimer.ts` (`tagSeconds`, `ringFraction`, `focusXp`), `src/utils/buddy.ts` (`pickBuddy` with injected `rand`), `src/utils/leaderboard.ts` (`rankLeaderboard`), `src/utils/formatCount.ts`.
    - Add the new `--coven-*` tokens to `src/styles/tokens.css`.
    - _Requirements: 4.5, 4.6, 5.2, 5.4, 6.1, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3, 8.4, 8.5, 8.7, 9.2, 9.3, 9.4, 10.2, 10.3, 10.4, 10.5, 10.6, 13.1, 13.3, 13.4, 13.5, 13.6_

  - [ ]* 1.2 Write property test for room occupancy
    - Create `src/utils/covenState.rooms.property.test.ts`.
    - **Property 2: Room occupancy invariant**
    - **Validates: Requirements 6.1, 6.3, 6.4, 6.5**

  - [ ]* 1.3 Write property test for whisper karma accounting
    - Create `src/utils/covenState.whisper.property.test.ts`.
    - **Property 3: Whisper karma accounting**
    - **Validates: Requirements 8.4, 8.5**

  - [ ]* 1.4 Write property test for room timer bounds
    - Create `src/utils/roomTimer.property.test.ts`.
    - **Property 4: Room timer stays within bounds and counts down**
    - **Validates: Requirements 7.1, 7.2, 7.3**

  - [ ]* 1.5 Write property test for leaderboard ranking
    - Create `src/utils/leaderboard.property.test.ts`.
    - **Property 5: Leaderboard ranking**
    - **Validates: Requirements 10.2, 10.3, 10.5, 10.6, 10.7**

  - [ ]* 1.6 Write property test for buddy pick
    - Create `src/utils/buddy.property.test.ts`.
    - **Property 6: Buddy pick differs from the current buddy**
    - **Validates: Requirements 9.2, 9.3, 9.4**

  - [ ]* 1.7 Write property test for storage safety and round trip
    - Create `src/utils/covenStorage.property.test.ts`.
    - **Property 7: Coven state storage safety and round trip**
    - **Validates: Requirements 8.6, 13.1, 13.3, 13.4, 13.5**

- [x] 2. Coven page components
  - [x] 2.1 Create the presentational components and their CSS
    - Create `CovenHero.tsx`, `TranceCard.tsx` (SVG progress ring), `RoomGrid.tsx`, `RoomCard.tsx`, `RoomBanner.tsx` (inline SVG scenes, no external images), `GhostList.tsx`, `GhostRow.tsx`, `CasperHostCard.tsx` and `Leaderboard.tsx` in `src/components/`, with `covenPage.css`, `covenHero.css`, `covenRooms.css`, `covenGhosts.css` and `covenLeaderboard.css` in `src/styles/`.
    - Follow the layout, texts and numbers from the requirements. Use native buttons with `aria-label` that include the room or ghost name, `aria-pressed` on the Soundscape pill, `aria-hidden` on decorative parts, 44px tap targets, and the responsive breakpoints and reduced-motion rules from the design.
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.1, 4.1, 4.2, 5.1, 5.2, 5.3, 5.4, 5.5, 8.1, 8.2, 8.3, 8.7, 9.1, 10.1, 10.2, 11.1, 11.2, 11.3, 11.5, 11.6, 11.7, 12.1, 12.2, 12.3, 12.4, 12.5_

  - [x] 2.2 Create `CovenHubPage` with state, hooks and live region
    - Create `src/components/CovenHubPage.tsx` and the `useCovenState` hook (`src/hooks/useCovenState.ts`: load with `loadCoven`, reduce with the pure functions, save in an effect).
    - Wire `useSoundscape` (errors go to `onToast`), `useBreakTimer({ initialSeconds: 1500 })` (on completion call `onAddXp(focusXp(POMODORO_XP))` and toast, return to not-joined), `useNow(1000)` for room timers (accept an optional `now` prop), the Leaderboard from `rankLeaderboard(entries, xp)`, buddy summon with an injectable `random`, and one `role="status"` `aria-live="polite"` region for room, whisper and buddy messages.
    - Show the Joined_Room title and ghost count in the Trance_Card; mark the page `h1` with `id="coven-page-title"`.
    - _Requirements: 3.2, 3.3, 3.4, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 6.1, 6.2, 6.3, 6.4, 6.6, 7.1, 8.4, 8.5, 8.6, 9.2, 9.3, 10.3, 10.4, 10.7, 11.4, 13.1, 13.2, 13.6_

  - [ ]* 2.3 Write example tests for `CovenHubPage`
    - Create `src/components/CovenHubPage.test.tsx` with `afterEach(cleanup)`, fake timers and an injected `random`.
    - Cover: static texts and headings; enter, switch and leave a chamber (counts and button labels); whisper (+5 Karma, disabled "Whisper sent", live region text); summon buddy message; join trance counts down and awards 30 XP through `onAddXp` at 00:00; leaderboard uses the `xp` prop and re-ranks; corrupt `dead-week:coven` falls back to defaults.
    - _Requirements: 2.1, 4.2, 4.3, 4.6, 5.2, 6.1, 6.2, 6.3, 6.4, 8.4, 8.5, 9.2, 10.3, 10.5, 13.3_

- [x] 3. Routing and navigation wiring
  - [x] 3.1 Add the `coven` page to types, routing, Sidebar, AppShell and App
    - `src/types.ts`: add `'coven'` to `PageId`; remove `sectionId` from `NavTarget`.
    - `src/utils/hashRouting.ts`: add `['#/coven', 'coven']` to the Map and the `hashForPage` branch.
    - `src/components/Sidebar.tsx`: set the item to `{ id: 'coven', label: 'Coven Study Hub', target: { page: 'coven' } }`.
    - `src/components/AppShell.tsx`: add the `coven` branch to `activeSection`, render `CovenHubPage`, add props `playerXp`, `onAddXp` and a toast prop (reuse an existing one if present), and remove the now-unused Grimoire section-scroll code (`lastGrimoireSection`, `pendingScroll`, `scrollToSection`) only if nothing else uses it.
    - `src/App.tsx`: add `coven: 'coven-page-title'` to `PAGE_HEADING_IDS`; pass `game.state.xp` and `game.addXp`.
    - Keep the Grimoire `CovenPanel` unchanged.
    - _Requirements: 1.1, 1.3, 1.4, 1.5, 1.6, 1.7, 10.3, 10.4_

  - [x] 3.2 Update existing tests that assert the old behavior
    - Run `npx vitest --run` and fix every test that fails because "Coven Study Hub" no longer scrolls to the Grimoire (for example in `App.pageSwitching.test.tsx`, `App.test.tsx`, `AppShell` and Sidebar tests), and add `'coven'` to `ALL_PAGES` in `src/utils/hashRouting.property.test.ts`.
    - Do not weaken assertions: change them to expect the new page, the `#/coven` hash and the `coven-page-title` heading.
    - _Requirements: 1.3, 1.4, 1.5, 1.6_

  - [ ]* 3.3 Write property test for hash routing
    - Extend `src/utils/hashRouting.property.test.ts` with the round trip and totality property.
    - **Property 1: Hash routing round trip and totality**
    - **Validates: Requirements 1.1, 1.2**

  - [ ]* 3.4 Write navigation wiring test
    - Create `src/App.covenPage.test.tsx` with `afterEach(cleanup)`: clicking the "Coven Study Hub" Sidebar item shows the page `h1`, sets `location.hash` to `#/coven`, marks the item `aria-current="page"`, and loading with `#/coven` opens the page directly; the Grimoire page still shows "Coven Live Ghosts".
    - _Requirements: 1.3, 1.4, 1.5, 1.7_

- [x] 4. Final checkpoint - Ensure all tests pass
  - Run `npx tsc -b` and `npx vitest --run`; ensure both pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- Each task references specific requirements for traceability.
- Property tests cover only the pure modules; component behavior is covered by a small number of example tests.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "1.4", "1.5", "1.6", "1.7", "2.1"] },
    { "id": 2, "tasks": ["2.2"] },
    { "id": 3, "tasks": ["2.3", "3.1"] },
    { "id": 4, "tasks": ["3.2", "3.4"] },
    { "id": 5, "tasks": ["3.3"] }
  ]
}
```
