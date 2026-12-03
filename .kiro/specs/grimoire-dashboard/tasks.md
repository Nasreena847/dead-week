# Implementation Plan: Grimoire Dashboard

## Overview

Language: TypeScript (React + Vite, Vitest, fast-check, localStorage only). The plan builds bottom-up: design tokens and fonts, pure utilities with optional property tests, hooks, presentational components (including the Wisp mascot redraw and floating companion placement), then the AppShell and App.tsx wiring, removal of superseded files, a visual polish pass against the reference screenshot, and a final check with `tsc` and a full Vitest run. Existing tests must keep passing. Tests of removed or changed components are updated or removed in the same task that changes them. Gamification state uses only the `dead-week:grimoire` key and never touches `dead-week:subjects`.

## Tasks

- [x] 1. Design tokens and fonts
  - [x] 1.1 Add Space Grotesk and orange accent tokens
    - Load Space Grotesk (UI text) in `index.html` or via CSS import, keeping the existing gothic display font for headings and Subject names
    - Add tokens in `src/styles/tokens.css`: near-black purple background, panel colors (about `#14121b`), subtle borders, orange primary accent plus glow, status colors for Exorcised, Urgent, Pending and CRITICAL, radii of 16px to 20px, small uppercase label style
    - Set the body font in `src/styles/global.css`, add a visible focus outline, 44px minimum touch target helper, and reduced-motion rules for new animations
    - Update `src/styles/tokens.test.ts` for new tokens and keep existing assertions passing
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 14.4, 14.5, 14.7_

- [x] 2. Pure utilities
  - [x] 2.1 Implement `src/utils/levelCurve.ts`
    - `xpRequiredForLevel`, `rankTitleFor`, `levelProgressFor` (2400 XP for the first level, +400 per level)
    - _Requirements: 3.6, 12.4_

  - [x] 2.2 Write unit and property tests for `levelCurve`
    - Unit: exact thresholds 2400, 2800, level boundaries, rank titles
    - **Property 2: Level progress is always well-formed and monotonic**
    - **Validates: Requirements 3.6, 12.4**

  - [x] 2.3 Implement `src/utils/gameStore.ts`
    - `GameState`, `defaultGameState`, `mergeWithDefaults` (per-field type validation), `loadGameStore`, `saveGameStore` (key `dead-week:grimoire`, never throws), `xpForStudyAction`, `streakFor`, `daysBetween`, `nextIngredient`
    - Pure transition functions: `applyStudied`, `applyUnstudied`, `claimDailyRite`, `drinkCauldron`, `addPomodoroXp`, `consumeTranceBonus`, `toggleCursedSurge`, `toggleGhostLight`, `toggleAmbientSound`
    - Midnight Necromance flag is set when a topic is studied between 00:00 and 03:59 local time
    - Must not read or write `dead-week:subjects`
    - _Requirements: 3.7, 3.8, 4.3, 4.4, 7.2, 7.3, 7.4, 7.5, 8.5, 12.1, 12.3, 12.5, 12.6, 12.7, 12.8, 12.9, 12.10, 12.11_

  - [x] 2.4 Write unit and property tests for `gameStore`
    - Unit: surge XP 10 vs 12, streak boundary days 0/1/2, rotation sequence, same-day rite no-op, brew with a zero ingredient, no access to `dead-week:subjects`, save failure keeps in-memory state
    - **Property 3: Claiming the daily rite is idempotent per local day** (Validates: Requirements 3.7, 3.8)
    - **Property 4: Studying grants surge-adjusted XP and unstudying leaves it unchanged** (Validates: Requirements 12.1, 12.3)
    - **Property 5: Streak transitions follow the day-difference rule** (Validates: Requirements 12.5, 12.6, 12.7)
    - **Property 6: GameState round-trip through localStorage preserves values** (Validates: Requirements 12.8)
    - **Property 7: Malformed stored data falls back to defaults without throwing** (Validates: Requirements 12.9)
    - **Property 8: Cauldron ingredients rotate round-robin and only change on studying** (Validates: Requirements 7.2, 7.5)
    - **Property 9: Drinking the cauldron consumes all three ingredients atomically** (Validates: Requirements 7.3, 7.4)

  - [x] 2.5 Implement `src/utils/feats.ts`
    - `FEAT_DEFINITIONS` (12 feats) and `computeFeats(subjects, state)` returning integer progress 0 to 100 and an unlocked flag (unlocked only at 100)
    - Export a helper that lists newly unlocked feats between two results, for the unlock Toast
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8_

  - [x] 2.6 Write unit and property tests for `feats`
    - Unit: each named feat at 0%, partial and 100%, "<n>/5 Brews" label, Immortal 4.0 GPA with no subjects, unlock transition helper
    - **Property 14: Feat progress is within [0, 100] and feats unlock exactly at 100**
    - **Validates: Requirements 8.3, 8.4, 8.5, 8.6, 8.7**

  - [x] 2.7 Implement `src/utils/subjectCode.ts`
    - `subjectCode(name)` (first 3 letters uppercased plus first number) and `nextUnstudiedTopic(topics)` ("All rites performed" when none left)
    - _Requirements: 5.3, 5.8, 5.9_

  - [x] 2.8 Write unit and property tests for `subjectCode` and `nextUnstudiedTopic`
    - Unit: no digits, several digit runs, fewer than 3 letters, non-ASCII, empty topic list
    - **Property 10: Subject code derivation is deterministic and bounded** (Validates: Requirements 5.3)
    - **Property 11: Next-ritual selection matches the first unstudied topic** (Validates: Requirements 5.8, 5.9)

  - [x] 2.9 Implement `src/utils/witchingHour.ts`
    - `nearestExamSubject` and `witchingHourFor` returning whole days and hours, or `null` when no exam is in the future
    - _Requirements: 3.4, 3.5, 10.10_

  - [x] 2.10 Write unit and property tests for `witchingHour`
    - Unit: no subjects, all past, exam today, same-day tie
    - **Property 1: Witching Hour picks the nearest non-past exam**
    - **Validates: Requirements 3.4, 3.5**

  - [x] 2.11 Implement `src/utils/ritualStatus.ts`
    - `ritualStatus(studied, examDate, now)` returning Exorcised, Urgent (within 48 hours) or Pending, and `isCritical(curseLevel)` (greater than 75)
    - _Requirements: 5.7, 10.4, 10.5, 10.6_

  - [x] 2.12 Write unit and property tests for `ritualStatus` and `isCritical`
    - Unit: exact 48-hour boundary, curse level 75 vs 76
    - **Property 13: Ritual status is a pure function of studied flag and time-to-exam** (Validates: Requirements 10.4, 10.5, 10.6)
    - **Property 12: CRITICAL badge threshold matches curse level exactly** (Validates: Requirements 5.7)

- [x] 3. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Hooks
  - [x] 4.1 Implement `src/hooks/useGameStore.ts`
    - Initialize from `loadGameStore`, expose `markTopicStudied`, `claimDailyRite`, `toggleCursedSurge`, `drinkCauldron`, `addPomodoroXp`, `consumeTranceBonus`, `toggleGhostLightMode`, `toggleAmbientSound`, and derived `levelProgressFor` and `computeFeats` values
    - Persist after every change, report save failures through a callback, report XP gains (amount) and newly unlocked feats through callbacks
    - _Requirements: 3.7, 7.2, 7.3, 8.8, 12.1, 12.2, 12.8, 12.10_

  - [x] 4.2 Implement `src/hooks/useAmbientSound.ts`
    - Web Audio organ drone, off on load, lazy node creation, stop all nodes on disable and unmount, catch failures and call an `onError` callback so state stays off
    - _Requirements: 4.5, 4.6, 4.7, 4.8_

  - [x] 4.3 Implement `src/hooks/usePomodoro.ts`
    - 25-minute mm:ss countdown with `start`, `stop`, add a Trance_Bonus to the next run then clear it, call `onComplete` at zero, clear timers on unmount
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [x] 4.4 Implement `src/hooks/useToast.ts`
    - Queue of short messages that auto-dismiss after 4 seconds, with `showToast`, and cleanup on unmount
    - _Requirements: 14.8_

  - [x] 4.5 Write hook tests in `src/hooks/grimoireHooks.test.tsx`
    - Mock `AudioContext` to throw and assert `onError` is called and sound stays off, nodes stopped on unmount, pomodoro with fake timers (countdown, stop, completion, trance bonus), toast expires after 4 seconds, useGameStore persists and never touches `dead-week:subjects`
    - _Requirements: 4.3, 4.4, 4.7, 4.8, 12.11, 14.8_

- [x] 5. Presentational components
  - [x] 5.1 Implement `Toast` with `src/styles/toast.css`
    - `aria-live` region, 4-second disappearance driven by `useToast`
    - _Requirements: 14.8_

  - [x] 5.2 Implement `Sidebar` and `SidebarDrawer` with `src/styles/sidebar.css`
    - Logo badge ("Dead Week", "FINALS GRIMOIRE"), user card ("Casper", `Lv. <Level>`, quote), nav items (Grimoire, Tombstones, Haunted Cauldron, Arcane Feats, Coven Study Hub) with an orange active pill, Cursed Surge toggle, "Dead Week v2.4" and help icon
    - Below 1024px render inside a Drawer with `useFocusTrap`, Escape to close, focus returned to the burger button
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 1.6, 1.7, 14.1, 14.4, 14.6_

  - [x] 5.3 Rewrite `src/components/TopBar.tsx` with `src/styles/topbar.css`
    - Burger button (below 1024px), "<Streak> Day Curse Streak" chip, level title chip, XP bar "<current> / <required> XP", notification icon, sound icon with `aria-pressed`, avatar; ARIA labels on icon-only controls
    - _Requirements: 1.6, 1.8, 1.9, 14.4, 14.6_

  - [x] 5.4 Implement `HeroCard` with `src/styles/heroCard.css`
    - Greeting "Spooky studying, Casper" with rank badge, streak subtitle with "+25% XP Grim Bonus Active" while surge is on, Witching Hour panel ("No doom foretold" fallback), Soul Power XP panel, "Claim Rite (+50 XP)" (disabled once claimed), Pomodoro start/stop with mm:ss, "Crypt Organ & Chimes" and "Ghost Light Mode" toggles with `aria-pressed`, crypt temperature line
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 4.1, 4.2, 4.6, 4.9, 4.10_

  - [x] 5.5 Implement `SubjectsOfTheCrypt` and `SubjectCard` with `src/styles/crypt.css`
    - Section header copy, 2-column grid at 768px and above, 1 column below, reused `EmptyState`
    - Card: "R.I.P. <CODE>", icon, gothic name, topic-count subtitle, exam date chip, "<studied>/<total> Rites", DOOM SEVERITY bar and percentage colored by Tombstone_State, CRITICAL badge, "Next: ..." line, flame details action, two-step delete confirmation, reuse of glow/flicker/cracks/aura effects from `curseVisuals`
    - Details view reuses the existing topic add/remove/toggle logic
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.11, 5.12, 5.13_

  - [x] 5.6 Implement `AddSubjectDrawer` as a right slide-in restyle of `SubjectModal`
    - Reuse `SubjectModal` validation and `useFocusTrap`, change layout and `src/styles/modal.css` to a right-side slide-in drawer (no slide under reduced motion), "+ Carve New Tombstone" trigger, name, exam date and topic chips only (no professor or location), inline errors, success Toast hook, focus returns to trigger
    - Update `SubjectModal.test.tsx` and `SubjectModal.property.test.tsx` so they pass against the restyled component
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 14.7_

  - [x] 5.7 Implement `HauntedCauldron` with `src/styles/cauldron.css`
    - Elixir of Focus line, three ingredient counts, "Stir Cauldron & Drink (+10 min trance)" disabled with a missing-ingredients message when any count is 0
    - _Requirements: 7.1, 7.3, 7.4_

  - [x] 5.8 Implement `ArcaneFeats` with `src/styles/feats.css`
    - List of 12 feats with name, glowing progress bar, locked or unlocked state, "<n>/5 Brews" label, "<unlocked> / 12 Unlocked" summary
    - _Requirements: 8.1, 8.2, 8.7, 13.3_

  - [x] 5.9 Implement `CovenPanel` with `src/styles/coven.css`
    - Three static familiars in `COVEN_DEMO_DATA` marked with a demo-data comment, "Send Ghost Whisper" button that only calls the Toast callback and sends no network request
    - _Requirements: 9.1, 9.2, 9.3_

  - [x] 5.10 Implement `RitualChecklist` with `src/styles/ritualChecklist.css`
    - Summary text, "<studied> / <total> Rituals Dispelled", rows with checkbox, topic, subject, "+<XP> XP", status tag (strikethrough for studied), input with placeholder "Inscribe a new ritual or study quest into the grimoire...", "Inscribe" button, Subject select when more than one Subject (default Nearest_Exam_Subject), inline validation errors, disabled state with carve-a-tombstone prompt when no Subjects exist
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9, 10.10, 10.11, 10.12, 10.13_

  - [x] 5.11 Redraw `WispSprite` as a fun, game-like, chunky mascot
    - Replace the dull, pale ghost with a bigger rounded body, large shiny eyes with highlights, blush, tiny arms, glowing outline, and floating, blink and bounce animations (CSS in `src/styles/wisp.css`), moods still supported, all motion disabled under reduced motion
    - Add "+XP" pop-up support (e.g. "+10 XP" floating text) that is static or fades without movement under reduced motion
    - Update `WispSprite.test.tsx` for the new structure
    - _Requirements: 13.6, 12.2, 14.7_

  - [x] 5.12 Place the floating companion bottom-left on desktop
    - In `Wisp.tsx` and `src/styles/wisp.css`, position the companion at bottom-left on desktop (1024px and above), compact on mobile, with reserved layout space or z-index so it never overlaps main content, the right column, or the open drawer; static under reduced motion
    - Update `Wisp.test.tsx` and `SpeechBubble.test.tsx` where affected, keep `bubblePlacement` tests passing
    - _Requirements: 13.6, 14.1, 14.3, 14.7_

  - [x] 5.13 Implement `WispCard` with `src/styles/wispCard.css`
    - Wisp sprite, "Casper Whispers" title, tip in quotation marks inside an `aria-live="polite"` region, `WISP_TIPS` with at least 8 tips, `nextTipIndex`, rotation every 20 seconds, no animation under reduced motion
    - _Requirements: 11.1, 11.2, 11.3, 11.4_

  - [x] 5.14 Write component tests for Sidebar, TopBar, HeroCard and Toast
    - Nav items and active pill, drawer focus trap, Escape and focus return, burger visibility, top bar texts and `aria-pressed`, hero copy, rite claim and disabled state, "No doom foretold", pomodoro controls, toast `aria-live`
    - _Requirements: 1.1, 1.2, 1.3, 1.7, 1.8, 3.1, 3.5, 3.8, 4.2, 14.8_

  - [x] 5.15 Write component tests for SubjectCard, SubjectsOfTheCrypt and AddSubjectDrawer
    - Card copy, CRITICAL badge, "Next: ..." variants, delete confirmation, empty state, drawer validation errors, no professor or location fields, focus trap
    - _Requirements: 5.3, 5.5, 5.7, 5.9, 5.11, 5.13, 6.3, 6.4, 6.6_

  - [x] 5.16 Write component tests for HauntedCauldron, ArcaneFeats, CovenPanel, RitualChecklist, WispCard and the redrawn Wisp
    - Disabled brew with missing list, feats summary, coven demo rows and Toast-only whisper, ritual add, toggle, duplicate and empty errors, status tags, no-subject state, tip rotation with fake timers and `aria-live`, WispSprite eyes/blush/arms present, companion static under reduced motion
    - _Requirements: 7.4, 8.7, 9.1, 9.3, 10.4, 10.12, 10.13, 11.2, 11.4_

- [x] 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. AppShell and App wiring
  - [x] 7.1 Implement `AppShell` with `src/styles/shell.css`
    - Layout with permanent Sidebar at 1024px and above, Drawer below, main column (HeroCard, SubjectsOfTheCrypt, RitualChecklist, WispCard) and right column (HauntedCauldron, ArcaneFeats, CovenPanel) beside it at desktop and stacked below 1024px, no horizontal scroll at 320px, section ids for navigation, nav click scrolls the section into view and sets the active item, keep `AtmosphereLayer` (brighter with Ghost Light Mode), keep the "N" keyboard shortcut to open the Add Subject drawer, Toast host, XP pop-up near the triggering control
    - _Requirements: 1.4, 1.6, 4.9, 12.2, 13.6, 14.1, 14.2, 14.3_

  - [x] 7.2 Wire `src/App.tsx`
    - Play the skippable Intro (inside `IntroErrorBoundary`) first, then render `AppShell`; connect `useSubjects`, `useGameStore`, `useAmbientSound`, `usePomodoro`, `useToast`; call `markTopicStudied` alongside `toggleTopic` from both SubjectCard and RitualChecklist; Toasts for new tombstone, brew, pomodoro complete, feat unlock, sound unavailable, whisper and save failure; stop audio on unmount
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 4.3, 4.7, 4.8, 5.12, 6.5, 7.3, 8.8, 9.3, 10.7, 10.9, 12.2, 12.10_

  - [x] 7.3 Write integration tests for `App`
    - Intro then shell, N shortcut opens the drawer, toggling a topic updates XP, streak and ingredients, existing stored subjects load unchanged, `dead-week:subjects` untouched by game state
    - _Requirements: 2.1, 2.2, 5.12, 10.7, 12.11_

- [x] 8. Remove superseded files
  - [x] 8.1 Delete superseded components, utilities and tests
    - Delete `Graveyard.tsx`/`Graveyard.test.tsx`, `AddSubjectForm.tsx`/`AddSubjectForm.test.tsx`, `HeroStrip.tsx`, `StatsRow.tsx`, `SoulsBar.tsx`, `SubjectGrid.tsx`, `StatCard.tsx`, `AppHeader.tsx`, `FloatingAddButton.tsx`, `DaysLeftChip.tsx`, `Dashboard.tsx`, and the unused styles (`dashboard.css`, `graveyard.css`, `subjectgrid.css`) after confirming with a search that nothing else imports them
    - Delete `dashboardStats.ts`, `soulsSaved.ts`, `highestCurse.ts` and their tests only if no remaining caller exists; keep `EmptyState`, `TopicList`, `TopicItem`, `TopicChip`, `CurseMeter`, `CurseLevelBadge`, `Tombstone`, `AddTopicForm`, `BackgroundWisps` and their tests
    - Update any remaining tests that referenced removed or changed components so the suite stays green
    - _Requirements: 2.3, 2.4_

- [x] 9. Visual polish
  - [x] 9.1 Polish the UI against the reference screenshot
    - Compare each section with the user's reference screenshot: dark panels near `#14121b`, orange accent, 16px to 20px radii, small uppercase labels, glowing progress bars, spacing and sizing of hero, cards, right column and checklist
    - Check 320px, 768px and 1024px+ layouts, 44px touch targets, visible focus outlines, 4.5:1 contrast for body text, and the floating Wisp not overlapping content or the drawer
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 14.1, 14.2, 14.3, 14.4, 14.5_

- [x] 10. Final checkpoint - Run `tsc` and the full Vitest suite
  - Run `npx tsc -b` (or `npx tsc --noEmit -p tsconfig.app.json`) and `npx vitest --run`; fix all type and test failures, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests validate the 14 correctness properties from the design
- The user explicitly overrides the "no features beyond the spec" project rule for this spec
- The design lists `TopBar.tsx` for deletion, but task 5.3 rewrites it in place, so it is not deleted in task 8.1
- Task 5.11 supersedes the design note that `WispSprite` needs no redraw, based on user feedback

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1", "2.3", "2.7", "2.9", "2.11"] },
    { "id": 1, "tasks": ["2.2", "2.4", "2.5", "2.8", "2.10", "2.12"] },
    { "id": 2, "tasks": ["2.6", "4.1", "4.2", "4.3", "4.4"] },
    { "id": 3, "tasks": ["4.5", "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "5.8", "5.9", "5.10", "5.11"] },
    { "id": 4, "tasks": ["5.12", "5.13", "5.14", "5.15"] },
    { "id": 5, "tasks": ["5.16", "7.1"] },
    { "id": 6, "tasks": ["7.2"] },
    { "id": 7, "tasks": ["8.1"] },
    { "id": 8, "tasks": ["7.3", "9.1"] }
  ]
}
```
