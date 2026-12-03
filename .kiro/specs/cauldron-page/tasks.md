# Implementation Plan: Cauldron Page

## Overview

Implementation language is TypeScript (React + Vite), matching the design. Work proceeds from pure helpers, to store changes, to hooks, to the full-height sidebar CSS, to presentational components (each with its own CSS file), to the `CauldronPage` composition, to page wiring, to optional tests, to visual polish, and ends with a final checkpoint.

File-ownership rules that keep same-wave tasks from colliding:
- Each presentational component owns exactly one CSS file under `src/styles/` and imports it itself. Component tasks must not edit `tokens.css`, `global.css`, or the existing `cauldron.css` (owned by `HauntedCauldron`). Page-local custom properties go in the component's own CSS file.
- `tokens.css` is edited only by task 6.1.
- `src/styles/sidebar.css` and `src/styles/shell.css` are edited only by task 4.1.
- `App.tsx`, `AppShell.tsx`, `Sidebar.tsx`, `types.ts`, and the existing App/Grimoire tests are edited only by task 7.1.
- Every optional property test lives in its own new file.

## Tasks

- [x] 1. Shared pure helpers
  - [x] 1.1 Create `src/utils/cauldron.ts` with the pure domain helpers
    - Stability: `stabilityLabel`, `clampStability`, `decayStability`, `stirStability`, `stabilityBadgeText`
    - Scene: `heatToneFor`, `sceneIntensityFor`, `sceneCaption`, `remainingCaption`
    - Rune slots: `addReagentToSlots`, `removeFromSlot`, `purgeSlots`, `canPurge`, `slotsUsing`, `availableStock`, `canAddReagent`
    - Progression: `manaFor` and `rankFor` with a documented formula and fixed rank threshold table
    - Brewing: `canBrew` returning the exact reason strings from the design
    - Add short doc comments on each function, especially the band boundaries and the mana formula
    - _Requirements: 5.2, 5.3, 5.5, 7.3, 7.4, 7.5, 7.6, 7.7, 8.6, 8.7, 8.10, 9.1, 9.3, 9.4, 10.2, 10.3, 10.4, 10.6, 10.8, 12.5, 12.7, 13.2, 13.3, 13.4, 13.5, 16.2_

  - [x] 1.2 Create the static data and small helper modules
    - `src/utils/reagents.ts`: `Reagent` type, six-item `REAGENTS` catalog, `DEMO_REAGENT_INITIAL_STOCK`, with a mock comment on the demo stock
    - `src/utils/formulas.ts`: `Formula` type and three-item `FORMULAS` with a mock-data comment
    - `src/utils/formatTimer.ts`: `formatTimer(totalSeconds)` returning zero-padded `MM:SS`
    - `src/utils/tabNav.ts`: `moveTabIndex(current, key, count)` with wraparound and Home/End
    - _Requirements: 3.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 12.2, 12.3, 12.4, 16.2_

  - [x] 1.3 Write property test for stability clamping
    - New file `src/utils/cauldron.clampStability.property.test.ts`
    - **Property 4: Stability clamping is a total, idempotent projection onto [0, 100]**
    - **Validates: Requirements 7.3**

  - [x] 1.4 Write property test for stability label bands
    - New file `src/utils/cauldron.stabilityLabel.property.test.ts`
    - **Property 5: Stability label bands partition [0, 100] with no gaps or overlaps**
    - **Validates: Requirements 7.4, 7.5, 8.10**

  - [x] 1.5 Write property test for decay and stir bounds
    - New file `src/utils/cauldron.decayStir.property.test.ts`
    - **Property 6: Decay never drops below 0, stir never exceeds 100**
    - **Validates: Requirements 7.6, 7.7**

  - [x] 1.6 Write property test for heat tone and intensity
    - New file `src/utils/cauldron.heatTone.property.test.ts`
    - **Property 7: Heat tone bands partition [0, 100] and intensity is monotonic**
    - **Validates: Requirements 8.6, 8.7**

  - [x] 1.7 Write property test for the remaining-reagent caption
    - New file `src/utils/cauldron.remainingCaption.property.test.ts`
    - **Property 9: Remaining-reagent caption matches count and pluralizes correctly**
    - **Validates: Requirements 9.1, 9.3, 9.4**

  - [x] 1.8 Write property test for adding a reagent to slots
    - New file `src/utils/cauldron.addReagent.property.test.ts`
    - **Property 10: Adding a reagent fills the lowest-index empty slot and leaves others untouched**
    - **Validates: Requirements 10.2**

  - [x] 1.9 Write property test for purging slots
    - New file `src/utils/cauldron.purge.property.test.ts`
    - **Property 11: Purge empties every slot and is idempotent**
    - **Validates: Requirements 10.3, 10.6**

  - [x] 1.10 Write property test for removing from a slot
    - New file `src/utils/cauldron.removeSlot.property.test.ts`
    - **Property 12: Removing from a slot touches only that index**
    - **Validates: Requirements 10.4**

  - [x] 1.11 Write property test for available stock and add eligibility
    - New file `src/utils/cauldron.availableStock.property.test.ts`
    - **Property 13: Available stock and add-eligibility are consistent**
    - **Validates: Requirements 10.5, 10.8, 12.5, 12.7**

  - [x] 1.12 Write property test for brew eligibility
    - New file `src/utils/cauldron.canBrew.property.test.ts`
    - **Property 17: Brew eligibility matches the documented precedence exactly**
    - **Validates: Requirements 13.2, 13.3, 13.4, 13.5**

  - [x] 1.13 Write property test for timer formatting
    - New file `src/utils/formatTimer.property.test.ts`
    - **Property 3: Timer formatting round-trips**
    - **Validates: Requirements 3.1**

  - [x] 1.14 Write property test for tab navigation
    - New file `src/utils/tabNav.property.test.ts`
    - **Property 15: Tab navigation wraps correctly in both directions**
    - **Validates: Requirements 11.5, 11.6**

  - [x] 1.15 Write unit tests for mana and rank derivation
    - New file `src/utils/cauldron.progression.test.ts`
    - Cover mana 0 giving the lowest rank, each threshold boundary, and monotonic ranks
    - _Requirements: 5.2, 5.3, 5.5, 16.2_

- [x] 2. Game store: `addXp`, `brewPotion`, and hook methods
  - [x] 2.1 Add `addXp`, `BrewRequest`, `BrewResult`, and `brewPotion` to `src/utils/gameStore.ts`
    - Append only; do not change `GameState`, `Ingredients`, defaults, merge logic, or the storage key
    - `brewPotion` is all-or-nothing: on insufficient stock return `ok: false` with `missingIngredientKey` and the unchanged state
    - _Requirements: 13.6, 13.7, 13.8, 13.10, 13.12, 16.5_

  - [x] 2.2 Expose `addXp` and `brewPotion` from `src/hooks/useGameStore.ts`
    - Route both through the existing `commit()` so the XP pop-up and save pipeline run unchanged
    - Add both to `UseGameStoreResult`
    - _Requirements: 13.7, 13.8, 13.12_

  - [x] 2.3 Write property test for all-or-nothing brewing
    - New file `src/utils/gameStore.brewPotion.property.test.ts`
    - **Property 18: Brewing is all-or-nothing on ingredient stock**
    - **Validates: Requirements 13.6, 13.7, 13.10**

  - [x] 2.4 Write property test for generic XP grants
    - New file `src/utils/gameStore.addXp.property.test.ts`
    - **Property 19: Generic XP grants change only `xp`**
    - **Validates: Requirements 13.7**

  - [x] 2.5 Add unit tests for `addXp` and `brewPotion` to `src/utils/gameStore.test.ts`
    - Cover zero and negative XP, exact stock boundary, missing ingredient reporting, and that `brewsDrunk`, trance bonus, and storage shape are untouched
    - Existing Game_Store tests must still pass
    - _Requirements: 13.8, 13.10, 13.12, 16.1, 16.5_

  - [x] 2.6 Write hook tests for `addXp` and `brewPotion`
    - New file `src/hooks/useGameStore.cauldron.test.tsx`
    - Verify the state updates, the `onXpGain` callback fires with 150 for a brew, and a failed brew changes nothing
    - _Requirements: 13.7, 13.10, 16.1_

- [x] 3. Hooks
  - [x] 3.1 Extract the shared audio helper
    - Create `src/hooks/audioContext.ts` exporting `getAudioContextCtor` (moved from `useAmbientSound.ts`)
    - Update `src/hooks/useAmbientSound.ts` to import it, with no behavior change
    - _Requirements: 4.2, 4.4_

  - [x] 3.2 Create `src/hooks/useBreakTimer.ts`
    - Return `seconds`, `label` (via `formatTimer`), `running`, `toggle`, `reset`
    - One 1s interval while running; stop and call `onComplete` once at 0; clear on pause and unmount
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [x] 3.3 Create `src/hooks/useBubblingSound.ts`
    - Looping bandpass-filtered white-noise graph built with the shared `getAudioContextCtor`
    - Export `BUBBLING_SOUND_UNAVAILABLE_MESSAGE`; on missing or throwing Web Audio, force `enabled` to false and call `onError`
    - Tear down and release the audio context on disable and unmount
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 3.4 Write tests for `useBreakTimer`
    - New file `src/hooks/useBreakTimer.test.ts` using fake timers
    - Cover start, pause, reset, completion callback fired once, and interval cleanup on unmount
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 3.6_

  - [x] 3.5 Write tests for `useBubblingSound`
    - New file `src/hooks/useBubblingSound.test.ts` with a mocked `AudioContext`
    - Cover on, off, unavailable API, throwing constructor, and unmount teardown
    - _Requirements: 4.2, 4.3, 4.4, 4.5_

- [x] 4. Full-height sidebar
  - [x] 4.1 Update `src/styles/sidebar.css` and `src/styles/shell.css` only
    - At 1024px and above, make `.sidebar--permanent` sticky with `height: 100vh` then `100dvh`, `align-self: flex-start`, `top: 0`
    - Keep user card and nav at the top, scroll the middle region on short viewports, and pin the footer (Cursed Surge, Ambient Audio, version) with `margin-top: auto; flex: none`
    - Confirm the content area is offset by the sidebar as a flex sibling and adjust `shell.css` only if a gap exists
    - Keep the below-1024px drawer full height
    - Do not touch any TSX file
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [x] 5. Presentational components (each with its own CSS file)
  - [x] 5.1 Create `BreakTimer` with `src/styles/breakTimer.css`
    - `src/components/BreakTimer.tsx` per the design props; "BREAK TIMER" label, `MM:SS` text, play/pause and reset buttons
    - `aria-label` toggles between "Start break timer" and "Pause break timer"; 44px touch targets
    - _Requirements: 3.1, 3.7, 15.6_

  - [x] 5.2 Create `CasperAlchemistBubble` with `src/styles/casperAlchemist.css`
    - `role="status"` and `aria-live="polite"`; the toss message below 3 filled slots, a brew prompt at 3
    - Reuse the existing Wisp avatar pattern
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x] 5.3 Create `HeatGauge` with `src/styles/heatGauge.css`
    - Progressbar with `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, and `aria-valuetext` containing the label
    - Glowing gradient bar at `stability%` width, visible status badge text such as "74% Optimal", and the "Stir Broth (+5% Stability)" button
    - Disable bar glow animation and transitions under `prefers-reduced-motion`
    - _Requirements: 7.1, 7.5, 7.7, 7.8, 7.10, 15.11_

  - [x] 5.4 Create `RuneSlots` with `src/styles/runeSlots.css`
    - Three labelled slots ("Rune I/II/III") under "SELECTED REAGENT VESSELS", per-slot remove control named "Remove {reagent} from {slot}", and a "Purge Slots" button disabled when all slots are empty
    - 44px touch targets
    - _Requirements: 10.1, 10.3, 10.4, 10.6, 10.7_

  - [x] 5.5 Create `FormulaPanel` with `src/styles/formulaPanel.css`
    - "ANCIENT FORMULA TARGET" panel, "+150 Focus XP" chip, and tabs with `role="tablist"`, `tab`, `tabpanel`
    - Arrow, Home, and End keys via `moveTabIndex`; roving tabindex
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_

  - [x] 5.6 Create `ReagentPantry` with `src/styles/reagentPantry.css`
    - "Arcane Reagents Pantry" header with "N Available", a six-card 2-column grid that drops to one column below 360px
    - Add buttons named "Add {name} to cauldron", disabled with visible and accessible "Out of stock" or "All 3 rune slots are filled" reasons
    - _Requirements: 10.5, 12.1, 12.2, 12.5, 12.6, 12.7, 12.8, 12.10_

  - [x] 5.7 Create `BrewActionBar` with `src/styles/brewActionBar.css`
    - Action bar label "CURRENT ALCHEMICAL ENCHANTMENT" and buff text (mock comment)
    - Primary "Brew Potion (+150 Focus XP)" button disabled per `canBrew`, with the reason in an element referenced by `aria-describedby`
    - Ghost "Drink & Return to Crypt" button; stack vertically below 640px
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 14.1, 14.2, 14.3, 14.4, 14.5_

  - [x] 5.8 Create `CauldronScene` with its own animation CSS `src/styles/cauldronScene.css`
    - `src/components/CauldronScene.tsx`: inline `aria-hidden` SVG with at least three layered flame paths, embers, ground glow, pot, boiling brew with rising and popping bubbles, steam and splash droplets, ladle, and crosshair
    - Heat tone and intensity from `heatToneFor` and `sceneIntensityFor`; red tone raises flame height, bubble rate, and splash amount
    - One-shot stir animation and splash burst retriggered by `stirKey`; no animation class added when `reducedMotion` is true
    - Render a visually hidden text alternative from `sceneCaption`, such as "Cauldron simmering, heat 74%"
    - CSS keyframes only, and a `prefers-reduced-motion` block that removes every animation and transition while keeping flames, bubbles, steam, and embers visible
    - Do not edit the existing `cauldron.css`
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10, 8.11, 15.11_

- [x] 6. Cauldron page composition
  - [x] 6.1 Create `CauldronPage` with `src/styles/cauldronPage.css`
    - `src/components/CauldronPage.tsx` with a single h1 `id="cauldron-page-title"` "Haunted Cauldron"; compose the header row (BreakTimer, Hearth & Bubbling SFX toggle chip with `aria-pressed`, Mana badge with rank, CasperAlchemistBubble), left column (HeatGauge, CauldronScene, remaining-reagent caption with polite live region, RuneSlots), right column (FormulaPanel, ReagentPantry), and BrewActionBar
    - Local state only: stability (74), slots, demo stock, active formula, stir key; 5s stability decay interval cleared on unmount; no localStorage writes
    - Handlers for stir, add, remove, purge, and brew (real stock consumed through `onBrew`, demo stock decremented locally, success and missing-reagent toasts, slots purged on success)
    - Wire `useBreakTimer` (completion toast) and `useBubblingSound` (error toast)
    - Add any new tokens to `src/styles/tokens.css` (the only task allowed to edit it); layout stacks below 1024px and splits left/right at 1024px and above; no horizontal scroll at 320px; reduced-motion disables page animations and transitions
    - Flag mock top-bar-related values and demo content in code comments
    - _Requirements: 1.6, 3.1, 3.5, 4.1, 4.4, 5.1, 5.4, 7.2, 7.6, 7.7, 7.9, 8.12, 9.1, 9.2, 9.4, 9.5, 10.2, 10.5, 11.8, 12.1, 12.3, 12.4, 12.9, 13.6, 13.7, 13.9, 13.10, 13.11, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7, 15.8, 15.9, 15.10, 15.11, 16.6_

- [x] 7. Page wiring
  - [x] 7.1 Wire the Cauldron page into the app and update affected existing tests
    - `src/types.ts`: `PageId` gains `'cauldron'`; remove `'cauldron'` from `NavTarget.sectionId`
    - New `src/utils/hashRouting.ts` with `pageFromHash` and `hashForPage`; `App.tsx` uses them for load, hash change, and hash sync, extends the focus-on-page-change map with `cauldron-page-title`, and passes `onBrew`, `xp`, `brewsDrunk`, `ingredients`, and `reducedMotion` to `AppShell`
    - `Sidebar.tsx`: `NAV_ITEMS` "Haunted Cauldron" target becomes `{ page: 'cauldron' }`
    - `AppShell.tsx`: render `CauldronPage` for `page === 'cauldron'`, set `activeSection` to `'cauldron'` on that page, keep Witching Hour and Coven Study Hub behavior, and wire "Drink & Return to Crypt" to the Grimoire page with an empty hash
    - Update `App.pageSwitching.test.tsx` (replace the scroll-to-cauldron test with one asserting the Cauldron page heading and `#/cauldron`) and `GrimoireShell.test.tsx`, plus any other existing test (for example `App.test.tsx`) that breaks from the changed nav target
    - Existing `HauntedCauldron` widget tests and Game_Store tests must keep passing
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.7, 1.8, 1.9, 1.10, 13.12, 14.3, 15.1, 16.1_

- [x] 8. Optional component and integration tests
  - [x] 8.1 Write tests for `BreakTimer`
    - New file `src/components/BreakTimer.test.tsx`: label, accessible names that switch with state, button callbacks
    - _Requirements: 3.1, 3.7_

  - [x] 8.2 Write tests for `CasperAlchemistBubble`
    - New file `src/components/CasperAlchemistBubble.test.tsx`: exact message, `role="status"`, `aria-live="polite"`
    - _Requirements: 6.1, 6.4_

  - [x] 8.3 Write property test for Casper's message
    - New file `src/components/CasperAlchemistBubble.property.test.tsx`
    - **Property 8: Casper's message reflects slot fullness exactly**
    - **Validates: Requirements 6.2, 6.3**

  - [x] 8.4 Write tests for `HeatGauge`
    - New file `src/components/HeatGauge.test.tsx`: progressbar ARIA values, bar width, badge text, stir callback
    - _Requirements: 7.1, 7.5, 7.7, 7.8, 7.10_

  - [x] 8.5 Write tests for `RuneSlots`
    - New file `src/components/RuneSlots.test.tsx`: labels, filled and empty rendering, remove and purge callbacks, purge disabled when empty, accessible names
    - _Requirements: 10.1, 10.3, 10.4, 10.6, 10.7_

  - [x] 8.6 Write tests for `FormulaPanel`
    - New file `src/components/FormulaPanel.test.tsx`: initial Recall Elixir card, tab roles, arrow, Home, and End keys
    - _Requirements: 11.2, 11.3, 11.5, 11.6_

  - [x] 8.7 Write property test for formula content
    - New file `src/components/FormulaPanel.property.test.tsx`
    - **Property 14: Selecting a Formula renders only that Formula's own content**
    - **Validates: Requirements 11.3, 11.4**

  - [x] 8.8 Write tests for `ReagentPantry`
    - New file `src/components/ReagentPantry.test.tsx`: six cards with names and effects, available count, out-of-stock disabled state with visible reason, all-slots-full disabled state, add button names
    - _Requirements: 10.5, 12.1, 12.2, 12.7, 12.8_

  - [x] 8.9 Write tests for `BrewActionBar`
    - New file `src/components/BrewActionBar.test.tsx`: enabled state, each disabled reason with `aria-describedby`, return button callback
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 14.1, 14.3_

  - [x] 8.10 Write tests for `CauldronScene`
    - New file `src/components/CauldronScene.test.tsx`: `aria-hidden`, at least three flame shapes, heat tone per band, text alternative such as "Cauldron simmering, heat 74%", and no animation class under `reducedMotion`
    - _Requirements: 8.2, 8.6, 8.8, 8.9, 8.10, 16.4_

  - [x] 8.11 Write component tests for `CauldronPage`
    - New file `src/components/CauldronPage.test.tsx`: heading, initial state, rune slot add and purge flow, out-of-stock disabled state, brew enabled and disabled reasons, brew result on the store (ingredients consumed, 150 XP, slots cleared, toast), failed brew toast naming the reagent, break timer and stability decay with fake timers, interval cleanup on unmount, no localStorage writes for page-local state
    - _Requirements: 3.5, 3.6, 7.6, 7.9, 10.2, 10.3, 10.5, 12.7, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7, 13.9, 13.10, 16.3, 16.6_

  - [x] 8.12 Write property test for formula selection and slots
    - New file `src/components/CauldronPage.property.test.tsx`
    - **Property 16: Changing the Formula selection never changes the Rune_Slots**
    - **Validates: Requirements 11.8**

  - [x] 8.13 Write property test for hash routing
    - New file `src/utils/hashRouting.property.test.ts`
    - **Property 1: Hash-to-page mapping is total and exact**
    - **Validates: Requirements 1.3, 1.4**

  - [x] 8.14 Write property test for the active sidebar item
    - New file `src/components/Sidebar.property.test.tsx`
    - **Property 2: Exactly one active sidebar nav item**
    - **Validates: Requirements 1.7**

  - [x] 8.15 Write integration tests for navigation to the Cauldron page
    - New file `src/App.cauldronPage.test.tsx`: direct load at `#/cauldron`, nav click sets the hash and shows the page, focus moves to the heading, hash changes cycle between pages, Grimoire and Tombstones nav release the page, Grimoire still shows the `HauntedCauldron` widget, "Drink & Return to Crypt" returns to the Grimoire with an empty hash
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.9, 1.10, 14.3, 16.3_

- [x] 9. Visual polish
  - [x] 9.1 Polish the cauldron scene and page against the reference description
    - Tune `CauldronScene.tsx`, `cauldronScene.css`, `CauldronPage.tsx`, and `cauldronPage.css` only
    - Match the reference: dark purple-black panels with orange accents, layered flames with warm ground glow, glossy boiling brew with visible bubbles and steam, ladle and crosshair placement, gauge glow, rune slots, 2-column pantry cards, and the bottom action bar
    - Check spacing, radii, contrast of at least 4.5:1, 44px touch targets, visible focus rings, 320px layout without horizontal scroll or overlap, 1024px two-column split, and reduced-motion behavior
    - Re-run the Cauldron tests after changes
    - _Requirements: 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 15.3, 15.4, 15.5, 15.6, 15.8, 15.9, 15.10, 15.11_

- [x] 10. Final checkpoint - Ensure all tests pass
  - Run `npx tsc -b` (or `npx tsc --noEmit -p tsconfig.app.json`) and `npx vitest --run`; fix any failures
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Each property test sits in its own file so property tasks never share a file with another task
- Property tests validate universal correctness properties; unit and component tests validate specific examples and edge cases
- The user has explicitly overridden the project rule against features beyond the spec for this page

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "2.1", "3.1", "4.1"] },
    {
      "id": 1,
      "tasks": [
        "1.3", "1.4", "1.5", "1.6", "1.7", "1.8", "1.9", "1.10", "1.11", "1.12",
        "1.13", "1.14", "1.15",
        "2.2", "2.3", "2.4", "2.5",
        "3.2", "3.3",
        "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "5.8"
      ]
    },
    {
      "id": 2,
      "tasks": [
        "2.6", "3.4", "3.5", "6.1",
        "8.1", "8.2", "8.3", "8.4", "8.5", "8.6", "8.7", "8.8", "8.9", "8.10"
      ]
    },
    { "id": 3, "tasks": ["7.1", "8.11", "8.12"] },
    { "id": 4, "tasks": ["8.13", "8.14", "8.15"] },
    { "id": 5, "tasks": ["9.1"] }
  ]
}
```
