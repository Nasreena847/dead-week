# Implementation Plan: Tombstones Page

## Overview

Build the "Graveyard of Finals" page in TypeScript/React on top of the existing app shell. Work goes in this order: pure helpers (with optional property tests), small presentational components (each with its own CSS file in `src/styles`), the `TombstonesPage` composition, page switching in Sidebar/AppShell/HeroCard/App, optional component and integration tests, visual polish against the user's reference screenshot, and a final checkpoint. No router library is added. Demo data is derived from the Subject name and is never persisted.

## Tasks

- [x] 1. Pure helpers
  - [x] 1.1 Create `src/utils/doomState.ts`
    - Export `DoomState`, `doomPercent` (clamp to 0 to 100) and `doomStateFor` (thresholds 50/70/85)
    - _Requirements: 5.3, 9.6, 9.7_

  - [x] 1.2 Create `src/utils/demoProfile.ts`
    - Export `DemoProfile` and `demoProfile(name)`: professor, course code, hue 0 to 359, flashcard and note counts 1 to 99, all from a hash of the name
    - Add a code comment on every function and constant stating the content is demo data
    - _Requirements: 5.4, 5.13, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

  - [x] 1.3 Create `src/utils/countdownLabel.ts`
    - Return "Already Entombed", "Demise in <H> Hours" (under 72 hours) or "Death Knell in <D> Days"
    - Reuse the UTC calendar-day convention of `witchingHourFor`
    - _Requirements: 5.6, 5.7, 5.8_

  - [x] 1.4 Create `src/utils/nextRite.ts`
    - Export `nextUnstudiedTopic` and `topicProgress` (fraction is 0 when total is 0)
    - _Requirements: 5.9, 5.10, 5.11_

  - [x] 1.5 Create `src/utils/bellSound.ts`
    - Implement `playDeathKnell(audioCtor)` with Web Audio; it catches every error and never throws
    - _Requirements: 2.4, 2.5_

  - [x] 1.6 Create `src/utils/aggregateDoom.ts`
    - Export `aggregateDoom`, `survivalOdds`, `unfinishedRiteCount` and `firstRipHours` (null when no future exam; reuse `nearestExamSubject`)
    - _Requirements: 3.1, 3.6, 3.7, 3.8, 3.10, 3.11_

  - [x] 1.7 Create `src/utils/tombstoneFilter.ts`
    - Export `FilterId`, `filterCounts` and `filterSubjects` (imminent 80+, cursed 1 to 79, exorcised 0)
    - _Requirements: 4.1, 4.2, 4.3_

  - [x] 1.8 Create `src/utils/sortByExamProximity.ts`
    - Order upcoming exams ascending, then past exams; unparsable dates go last
    - _Requirements: 4.5_

  - [x] 1.9 Write property test for `doomPercent` in `src/utils/doomPercent.property.test.ts`
    - **Property 1: Doom percent is always clamped**
    - **Validates: Requirements 9.6**

  - [x] 1.10 Write property test for `doomStateFor` in `src/utils/doomState.property.test.ts`
    - **Property 2: Doom state thresholds partition doom percent**
    - **Validates: Requirements 5.3**

  - [x] 1.11 Write property test for `aggregateDoom` in `src/utils/aggregateDoom.property.test.ts`
    - **Property 3: Aggregate doom is the mean of clamped doom percents**
    - **Validates: Requirements 3.1, 3.11**

  - [x] 1.12 Write property test for `survivalOdds` in `src/utils/survivalOdds.property.test.ts`
    - **Property 4: Survival odds is the complement of aggregate doom**
    - **Validates: Requirements 3.8, 3.11**

  - [x] 1.13 Write property test for the filters in `src/utils/tombstoneFilter.property.test.ts`
    - **Property 5: Filter counts and filterSubjects agree and partition the subject list**
    - **Validates: Requirements 4.1, 4.2, 4.3**

  - [x] 1.14 Write property test for `sortByExamProximity` in `src/utils/sortByExamProximity.property.test.ts`
    - **Property 6: Sorting by exam proximity orders future exams ascending before all past exams**
    - **Validates: Requirements 4.5**

  - [x] 1.15 Write property test for `countdownLabel` in `src/utils/countdownLabel.property.test.ts`
    - **Property 7: Countdown label reflects the exam's distance from now**
    - **Validates: Requirements 5.6, 5.7, 5.8**

  - [x] 1.16 Write property test for `demoProfile` in `src/utils/demoProfile.property.test.ts`
    - **Property 8: demoProfile is a deterministic, range-bound function of the name**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4**

  - [x] 1.17 Write property test for `topicProgress` in `src/utils/topicProgress.property.test.ts`
    - **Property 9: Topic progress fraction matches studied/total and is defined for zero topics**
    - **Validates: Requirements 5.9**

  - [x] 1.18 Write property test for `nextUnstudiedTopic` in `src/utils/nextUnstudiedTopic.property.test.ts`
    - **Property 10: Next unstudied topic is the first unstudied topic, or none**
    - **Validates: Requirements 5.10, 5.11**

  - [x] 1.19 Write property test for `firstRipHours` in `src/utils/firstRipHours.property.test.ts`
    - **Property 11: First R.I.P. hours matches the nearest future exam, or is absent**
    - **Validates: Requirements 3.6, 3.10**

  - [x] 1.20 Write property test for `playDeathKnell` in `src/utils/bellSound.property.test.ts`
    - **Property 13: Playing the death knell never throws regardless of audio availability**
    - **Validates: Requirements 2.4, 2.5**

- [x] 2. Presentational components, each with its own CSS file
  - [x] 2.1 Create `PageHeader.tsx` and `src/styles/pageHeader.css`
    - Eyebrow in orange, `<h1 id="tombstones-page-title">Graveyard of Finals</h1>` in the gothic font, subtitle with the live subject count
    - "Toll Death Knell" calls `playDeathKnell` then always calls the toast callback; "+ Carve New Tombstone" calls `onNewTombstone`
    - Buttons stack below the title under 640px, with 44px minimum targets
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 1.6_

  - [x] 2.2 Create `AggregateDoomMeter.tsx` and `src/styles/doomMeter.css`
    - Label, "<N>% DOOM" figure, badge (IMMINENT PERIL red at 80+, otherwise STIRRING), glowing bar with `role="progressbar"` and ARIA values, three captions, four mini stats
    - Handle the no-subjects and no-future-exam cases ("—" for First R.I.P.)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10, 3.11, 3.12_

  - [x] 2.3 Create `FilterTabs.tsx` and `src/styles/filterTabs.css`
    - `role="tablist"` and `role="tab"`, `aria-selected`, left/right arrow-key navigation with wrap, counts in parentheses, sort label "Sorted by Death Date Proximity"
    - _Requirements: 4.1, 4.3, 4.4, 4.5, 9.3_

  - [x] 2.4 Create `TombstoneCard.tsx` and `src/styles/tombstoneCard.css`
    - Status strip (label, "<N>% DOOM", color per state), icon, wrapping name, "<code> // <professor>" subtitle, banner with hue and countdown chip, progress row and bar, "NEXT CRUCIAL RITE" box with +XP chip, primary action (disabled with "All rites performed" when none left), two demo footer buttons
    - 44px minimum touch targets and no text overlap
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.11, 5.12, 5.13, 5.14, 5.15, 5.16, 9.7_

  - [x] 2.5 Create `CaspersAdviceCard.tsx` and `src/styles/casperCard.css`
    - Title, Wisp avatar, "Spiritual Guide" tag, quoted advice naming the highest-doom subject, "Consult Casper" cycling at least 3 messages, `aria-live="polite"`, invitation message when there are no subjects
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.7_

  - [x] 2.6 Create `CrowOfFocusCard.tsx` and `src/styles/crowCard.css`
    - Title, "+15% Focus Aura Active", icon button that calls `onDemoAction`
    - _Requirements: 7.5, 7.6_

- [x] 3. TombstonesPage composition
  - [x] 3.1 Create `TombstonesPage.tsx` and `src/styles/tombstones.css`
    - Compose PageHeader, AggregateDoomMeter, FilterTabs, the sorted and filtered `TombstoneCard` grid, CaspersAdviceCard and CrowOfFocusCard
    - Own `activeTab` state; render the no-subjects empty state with a "Carve New Tombstone" button and the themed no-match message naming the tab
    - Grid is 4 columns from 1280px, 2 from 640px, 1 below; reduced-motion class disables glow, banner and bar transitions
    - _Requirements: 4.3, 4.5, 4.6, 4.7, 5.1, 9.1, 9.4, 9.5_

- [x] 4. Page switching
  - [x] 4.1 Update nav in Sidebar and HeroCard, and the tests the nav change affects
    - In `Sidebar.tsx`: `NAV_ITEMS` becomes Grimoire, Tombstones, Haunted Cauldron, Witching Hour, Coven Study Hub, each with a `target`; remove the Arcane Feats entry; user card title becomes "Spectral Scholar"; keep the Cursed Surge and Ambient toggles
    - In `HeroCard.tsx`: add `id="witching"` to `.hero-card__witching`
    - In `GrimoireShell.test.tsx`: change the "Arcane Feats" click assertion to "Haunted Cauldron" (`onNavigate('cauldron')`) and add one for "Witching Hour" (`'witching'`)
    - In `App.test.tsx`: fix any assertion that relied on the old nav items
    - _Requirements: 1.1, 1.4, 1.5, 1.9, 8.2, 8.3, 8.4_

  - [x] 4.2 Wire page switching in AppShell and App
    - `App.tsx`: `PageId` state initialised from `#/tombstones`; hash sync effect (set `#/tombstones`, clear on grimoire); focus effect that focuses `tombstones-page-title` or `hero-card-title` on page change (skipping first mount); `handleNavigatePage` using `NAV_ITEMS` targets; pass `page`, `onNavigatePage`, `onNewTombstone` and `onDemoAction` (wired to `showToast(message, 'info')`) to AppShell; reuse `handleToggleTopic` unchanged
    - `AppShell.tsx`: render `TombstonesPage` or the existing Grimoire content by `page`; schedule the section scroll in an effect after the Grimoire page mounts; compute `activeSection` (`tombstones` on that page, otherwise the last grimoire section); keep TopBar, Sidebar, drawer, toast and `AddSubjectDrawer` shared
    - Update `App.test.tsx` and `GrimoireShell.test.tsx` for any prop or behavior change from this task
    - Write no new localStorage key
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 2.6, 5.12, 8.1_

- [x] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Component and integration tests
  - [x] 6.1 Write tests for PageHeader in `PageHeader.test.tsx`
    - Texts and live count; Toast still shown when `AudioContext` throws; Carve button calls its handler
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [x] 6.2 Write tests for AggregateDoomMeter in `AggregateDoomMeter.test.tsx`
    - Badge switch at 80, progressbar ARIA, mini stats, zero-subject and no-future-exam cases
    - _Requirements: 3.1, 3.2, 3.3, 3.6, 3.7, 3.8, 3.9, 3.10, 3.11, 3.12_

  - [x] 6.3 Write tests for FilterTabs in `FilterTabs.test.tsx`
    - Roles, `aria-selected`, counts, arrow-key navigation with wrap
    - _Requirements: 4.1, 4.3, 4.4_

  - [x] 6.4 Write tests for TombstoneCard in `TombstoneCard.test.tsx`
    - Status strip per doom state, countdown variants, "All rites performed" with disabled button, primary action calls the handler, demo footer buttons show a toast
    - _Requirements: 5.2, 5.3, 5.6, 5.7, 5.8, 5.10, 5.11, 5.12, 5.14_

  - [x] 6.5 Write tests for CaspersAdviceCard in `CaspersAdviceCard.test.tsx`
    - Advice names highest-doom subject, cycles at least 3 messages, `aria-live`, empty-subjects message
    - _Requirements: 7.2, 7.3, 7.4, 7.7_

  - [x] 6.6 Write tests for CrowOfFocusCard in `CrowOfFocusCard.test.tsx`
    - Text renders and the icon button calls `onDemoAction`
    - _Requirements: 7.5, 7.6_

  - [x] 6.7 Write tests for TombstonesPage in `TombstonesPage.test.tsx`
    - Tab filtering, sort order, no-match message, no-subjects empty state, grid structure and reduced-motion class
    - _Requirements: 4.3, 4.5, 4.6, 4.7, 5.1, 9.4_

  - [x] 6.8 Write page-switching tests in `App.pageSwitching.test.tsx`
    - Tombstones click shows the page and sets `#/tombstones`; loading with that hash opens it; Grimoire-section nav returns to Grimoire and scrolls; focus moves to the new heading; drawer closes after nav; no new localStorage key
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10_

  - [x] 6.9 Write integration test in `App.tombstones.test.tsx`
    - **Property 12: Toggling the next rite through the shared handler never desynchronizes doom percent from topic state**
    - Toggling from the Tombstones page updates XP, streak and ingredients like the Grimoire page and leaves other subjects unchanged
    - **Validates: Requirements 5.12, 1.10, 6.6**

- [x] 7. Visual polish against the reference screenshot
  - [x] 7.1 Match colors and panels to the user's reference screenshot
    - Adjust `tombstones.css`, `pageHeader.css`, `doomMeter.css`, `filterTabs.css`, `tombstoneCard.css`, `casperCard.css` and `crowCard.css`: dark panels, orange accent, glow, status-strip colors, tokens from `tokens.css`, gothic headings, 4.5:1 text contrast, visible focus rings
    - _Requirements: 2.1, 9.1, 9.2, 9.3, 9.7_

  - [x] 7.2 Verify the 4/2/1 grid and no text overlap down to 320px
    - Adjust `tombstones.css`, `tombstoneCard.css`, `pageHeader.css` and `doomMeter.css`: grid breakpoints at 1280px and 640px, wrapping long names, stacked header buttons, 44px touch targets, no horizontal scroll at 320px
    - _Requirements: 2.7, 5.1, 5.15, 5.16, 9.5_

- [x] 8. Final checkpoint - Ensure all tests pass
  - Run `npx tsc -b` (or `npx tsc --noEmit -p tsconfig.app.json`) and `npx vitest --run`; fix any failures.
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Each new component has its own CSS file, so tasks in the same wave touch different files
- Existing tests affected by the nav change (`GrimoireShell.test.tsx`, `App.test.tsx`) are updated in the tasks that change the nav (4.1, 4.2)
- Property tests validate universal properties; unit and integration tests validate examples and wiring

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4", "1.5", "1.8"] },
    { "id": 1, "tasks": ["1.6", "1.7", "1.9", "1.10", "1.14", "1.15", "1.16", "1.17", "1.18", "1.20", "2.1", "2.4", "2.5", "2.6", "4.1"] },
    { "id": 2, "tasks": ["1.11", "1.12", "1.13", "1.19", "2.2", "2.3"] },
    { "id": 3, "tasks": ["3.1", "6.1", "6.2", "6.3", "6.4", "6.5", "6.6"] },
    { "id": 4, "tasks": ["4.2", "6.7"] },
    { "id": 5, "tasks": ["6.8", "6.9"] },
    { "id": 6, "tasks": ["7.1"] },
    { "id": 7, "tasks": ["7.2"] }
  ]
}
```
