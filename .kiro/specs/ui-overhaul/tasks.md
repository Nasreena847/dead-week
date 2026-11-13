# Implementation Plan: UI Overhaul

## Overview

Full presentation-layer overhaul of the Dead Week app. All work is confined to CSS, component markup, and new/modified React components. No changes to `types.ts`, `useSubjects.ts`, `curseLevelFor.ts`, or `getTombstoneState.ts`. The implementation follows the component tree and CSS variable system defined in `design.md`, culminating in a clean `npm run build` (TypeScript + Vite).

---

## Tasks

- [x] 1. Extend CSS design tokens and global styles
  - [x] 1.1 Add new CSS custom properties to `global.css` `:root`
    - Add atmosphere tokens (`--color-sky-top`, `--color-sky-mid`, `--color-ground`, `--color-moon`, `--color-moon-glow`)
    - Add CurseMeter state colours (`--curse-calm`, `--curse-flickering`, `--curse-cracked`, `--curse-haunted`)
    - Add layout tokens (`--max-width-app`, `--max-width-form`)
    - _Requirements: 1.1, 9.4, 11.1_

  - [x] 1.2 Update button variant styles in `global.css`
    - Ensure `.btn-primary` uses `--color-accent` background with purple (`--color-surface-2`) hover state
    - Ensure `.btn-ghost` uses outlined purple style matching `--color-border`
    - Ensure all buttons have `min-height: 44px` and sufficient horizontal padding for 44 px touch targets
    - Ensure `button:focus-visible` outline is at least 2 px using `--color-accent`
    - Ensure all button `transition` durations are 150 ms or less
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

  - [x] 1.3 Add app-level layout styles to `src/App.css`
    - Constrain `.app` content column to `max-width: var(--max-width-app)` centered with `margin-inline: auto`
    - Ensure `overflow-x: hidden` on `body` / outermost wrapper to prevent horizontal scroll
    - Add padding/gutter so content does not touch viewport edges on narrow screens
    - _Requirements: 1.1, 1.2, 1.3_

- [x] 2. Create `formatDaysLeft` and `formatExamDate` utility functions
  - [x] 2.1 Create `src/utils/formatDaysLeft.ts`
    - Implement `formatDaysLeft(examDate: string): string` — returns `"N days left"`, `"1 day left"`, or `"Exam passed"` for past/today
    - Implement `formatExamDate(examDate: string): string` — returns locale-formatted date (e.g. "Oct 31, 2025"); falls back to raw string if `Date.parse` fails
    - Both functions are pure with no side effects
    - _Requirements: 6.5, 6.6, 6.7_

  - [x]* 2.2 Write property tests for `formatDaysLeft` and `formatExamDate`
    - **Property 3: Exam date is formatted as human-readable for all valid ISO dates**
    - **Validates: Requirements 6.5**
    - **Property 4: Days-left is computed correctly for all future dates**
    - **Validates: Requirements 6.6**
    - **Property 5: Past exam dates always display "Exam passed"**
    - **Validates: Requirements 6.7**
    - Create `src/utils/formatDaysLeft.test.ts` using fast-check with ≥ 100 iterations each
    - _Requirements: 6.5, 6.6, 6.7_

- [x] 3. Checkpoint — Ensure utility tests pass
  - Run `npm test` and confirm `formatDaysLeft.test.ts` passes. Ask the user if questions arise.

- [x] 4. Create `AtmosphereLayer` component and styles
  - [x] 4.1 Create `src/styles/atmosphere.css`
    - Full-viewport fixed background with dark radial gradient night-sky
    - Pure-CSS moon element (circle + glow, no external images)
    - Two fog layers (`.fog--1`, `.fog--2`) with `translateX` keyframe animations (`fog-drift-1` 40 s, `fog-drift-2` 60 s)
    - Ground strip at bottom of viewport
    - Two floating ghost shapes (`.atmo-ghost--1`, `.atmo-ghost--2`) with `ghost-float` 4 s keyframe
    - `@media (prefers-reduced-motion: reduce)` block freezing `.fog` and `.atmo-ghost` animations
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 14.6_

  - [x] 4.2 Create `src/components/AtmosphereLayer.tsx`
    - Renders a fixed full-viewport `<div aria-hidden="true">` with `pointer-events: none`
    - Contains moon element, two fog divs, ground strip, two ghost SVG shapes (inline SVG, no external images)
    - Imports `atmosphere.css`
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.7_

- [x] 5. Create `AppHeader` component
  - [x] 5.1 Create `src/components/AppHeader.tsx`
    - Renders `<header class="app-header">` with `<h1>☠ Dead Week</h1>` (Creepster via `--font-display`) and `<p class="app-tagline">Don't let the deadline find you first.</p>` in `--color-text-muted`
    - _Requirements: 2.1, 2.2, 2.3, 13.1_

- [x] 6. Create `CurseMeter` component
  - [x] 6.1 Create `src/components/CurseMeter.tsx`
    - Props: `{ curseLevel: number; state: TombstoneState }`
    - Renders bar meter with `.curse-meter__track` / `.curse-meter__fill` (inline `style="width: N%"`)
    - Renders `.curse-meter__number` (numeric level) and `.curse-meter__state` (capitalized state label)
    - Container has `role="meter"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-label` including both level and state label
    - Uses `data-state` attribute for CSS colour/glow theming
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6_

  - [x] 6.2 Add `.curse-meter` styles to `src/styles/tombstone.css`
    - Track: full-width bar with rounded ends, dark background
    - Fill: coloured via `data-state` CSS selectors using `--curse-calm`, `--curse-flickering`, `--curse-cracked`, `--curse-haunted`
    - Glow on the fill that reflects the state colour
    - Label row with numeric value and state text, positioned below or alongside the bar
    - _Requirements: 9.2, 9.3, 9.4, 9.5_

  - [x]* 6.3 Write property tests for `CurseMeter`
    - **Property 9: CurseMeter displays the correct numeric level for all values 0–100**
    - **Validates: Requirements 9.2**
    - **Property 10: CurseMeter state label matches getTombstoneState for all curse levels**
    - **Validates: Requirements 9.3**
    - **Property 11: CurseMeter fill width equals curse level percentage**
    - **Validates: Requirements 9.5**
    - **Property 12: CurseMeter aria-label includes both level and state for all values**
    - **Validates: Requirements 9.6**
    - Create `src/components/CurseMeter.test.tsx` using fast-check with ≥ 100 iterations each
    - _Requirements: 9.2, 9.3, 9.5, 9.6_

- [x] 7. Modify `Tombstone` component and card styles
  - [x] 7.1 Update `src/styles/tombstone.css` with card shape and texture
    - Apply arched top using `border-radius: 50% 50% 8px 8px / 20% 20% 8px 8px`
    - Apply layered CSS `background` for stone texture (repeating-linear-gradient noise + base gradient)
    - Apply inner shadow (`inset 0 2px 8px rgba(0,0,0,0.6)`) for carved depth
    - Add carved text-shadow on `.tombstone-name`
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x] 7.2 Add `tombstone-ghost` styles and `tombstone-days-left` styles to `src/styles/tombstone.css`
    - `.tombstone-ghost`: absolute-positioned inline SVG ghost shape, chartreuse fill, `ghost-float` animation, `aria-hidden`
    - `.tombstone-days-left`: muted typography for the days-left label
    - `@media (prefers-reduced-motion: reduce)` for the `.tombstone-ghost` float animation
    - _Requirements: 6.6, 6.7, 10.4, 10.5_

  - [x] 7.3 Update `src/components/Tombstone.tsx`
    - Import `CurseMeter` and remove `CurseLevelBadge` import
    - Replace `<CurseLevelBadge>` with `<CurseMeter curseLevel={subject.curseLevel} state={state} />`
    - Replace raw `subject.examDate` with `formatExamDate(subject.examDate)`
    - Add `<p class="tombstone-days-left">{formatDaysLeft(subject.examDate)}</p>`
    - Add conditional `<div class="tombstone-ghost" aria-hidden="true">{/* inline SVG */}</div>` when `state === 'haunted'`
    - Add delete confirmation via `useState<boolean>` (`confirmingDelete`): shows "Delete Subject" when false, shows "Are you sure? / Yes, delete + Cancel" row when true
    - _Requirements: 6.5, 6.6, 6.7, 8.1, 8.2, 8.3, 8.4, 9.1, 10.4_

  - [x]* 7.4 Write property tests for `Tombstone`
    - **Property 6: TopicItem applies studied class iff topic is studied**
    - **Validates: Requirements 7.2**
    - **Property 7: Confirming delete always invokes onDelete**
    - **Validates: Requirements 8.2**
    - **Property 8: Cancelling delete never invokes onDelete**
    - **Validates: Requirements 8.3**
    - **Property 13: Tombstone data-state reflects getTombstoneState for all curse levels**
    - **Validates: Requirements 10.1, 10.2, 10.3, 10.4**
    - **Property 14: Haunted tombstone always contains a ghost element**
    - **Validates: Requirements 10.4**
    - Create `src/components/Tombstone.test.tsx` using fast-check with ≥ 100 iterations each
    - _Requirements: 7.2, 8.2, 8.3, 10.1–10.4_

- [x] 8. Modify `TopicItem` and `TopicList` components
  - [x] 8.1 Update `src/components/TopicItem.tsx` checkbox and remove-button sizing
    - Add CSS class (e.g. `topic-checkbox`) to the `<input type="checkbox">` for sizing
    - Ensure studied topic applies `studied` class on the name span (already present — verify and keep)
    - Ensure `.topic-remove` button meets 44 × 44 px touch target (padding adjustment)
    - _Requirements: 7.1, 7.2, 7.5, 12.3_

  - [x] 8.2 Update `src/styles/tombstone.css` topic checkbox and remove-button rules
    - Set `input[type="checkbox"].topic-checkbox` width and height to at least 20 px
    - Confirm `.topic-name.studied` rule applies strikethrough and muted colour
    - Confirm `.topic-remove:hover` colour transition is present
    - _Requirements: 7.1, 7.2, 7.5_

- [x] 9. Modify `AddTopicForm` component
  - [x] 9.1 Update `src/components/AddTopicForm.tsx`
    - Confirm `aria-label="New topic name"` is on the text input (already present — verify)
    - Ensure the input has a visible border via global input styles and a `focus-visible` outline using `--color-accent` at least 2 px wide
    - _Requirements: 7.3, 7.4, 14.3_

  - [x] 9.2 Update `src/styles/tombstone.css` add-topic-form styles
    - Ensure `.add-topic-form input[type="text"]` has `border: 1px solid var(--color-border)` (at least 1 px, contrasting colour)
    - Ensure `:focus` / `:focus-visible` on the input shows `outline: 2px solid var(--color-accent)`
    - _Requirements: 7.3, 7.4_

- [x] 10. Modify `AddSubjectForm` component and styles
  - [x] 10.1 Update `src/components/AddSubjectForm.tsx`
    - Wrap the `<form>` in `<div class="subject-form-panel">` to allow panel sizing and border styling
    - No changes to form logic, validation, or field structure
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 10.2 Add `.subject-form-panel` styles to `global.css` or a new `src/styles/form.css`
    - `max-width: var(--max-width-form)` (480 px), `margin-inline: auto`
    - Subtle border with colour-accent glow: `border: 1px solid var(--color-border); box-shadow: 0 0 12px rgba(255,107,53,0.2)`
    - Background using `--color-surface` to create panel depth
    - Padding inside the panel
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 11. Modify `Graveyard` component and grid styles
  - [x] 11.1 Update `src/styles/graveyard.css` responsive grid
    - Mobile-first single-column default
    - `@media (min-width: 640px)`: `grid-template-columns: repeat(2, 1fr)`
    - `@media (min-width: 1024px)`: `grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))`
    - Consistent `gap` at all breakpoints
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [x] 11.2 Update `src/components/Graveyard.tsx` empty state
    - Replace current empty-state message text with "The graveyard is empty... for now"
    - Add `<div class="graveyard-ghost" aria-hidden="true">` containing an inline SVG ghost shape before the message
    - _Requirements: 5.1, 5.2, 5.3_

  - [x] 11.3 Update `src/styles/graveyard.css` empty-state ghost styles
    - Style `.graveyard-ghost` SVG: centred, muted fill with subtle glow, `ghost-float` animation
    - Suppress animation under `prefers-reduced-motion`
    - _Requirements: 5.2, 14.6_

  - [x]* 11.4 Write property test for `Graveyard` empty state
    - **Property 2: Non-empty subject list never shows empty state**
    - **Validates: Requirements 5.3**
    - Create `src/components/Graveyard.test.tsx` using fast-check with ≥ 100 iterations
    - _Requirements: 5.3_

- [x] 12. Modify `App.tsx` and wire all new components
  - [x] 12.1 Update `src/App.tsx`
    - Import and render `<AtmosphereLayer />` as first child of the app root (behind all content)
    - Import and render `<AppHeader />` replacing the existing `<header>` element
    - Import `atmosphere.css`
    - Wrap `<AddSubjectForm>` and `<Graveyard>` in a `<div class="app-content">` for max-width centering
    - _Requirements: 1.1, 2.1, 11.7_

  - [x] 12.2 Update `src/App.css` layout rules
    - `.app` sets `position: relative`, `min-height: 100vh`, and `overflow-x: hidden`
    - `.app-content` constrains to `max-width: var(--max-width-app)`, `margin-inline: auto`, with horizontal padding
    - _Requirements: 1.1, 1.2, 1.3_

- [x] 13. Modify `AddSubjectForm` property tests
  - [x]* 13.1 Write property tests for `AddSubjectForm`
    - **Property 1: Form errors are adjacent for all invalid submissions**
    - **Validates: Requirements 3.5**
    - **Property 15: All form inputs have an accessible label**
    - **Validates: Requirements 14.3**
    - Create `src/components/AddSubjectForm.test.tsx` using fast-check with ≥ 100 iterations each
    - _Requirements: 3.5, 14.3_

- [x] 14. Final checkpoint — Build and tests pass
  - Run `npm test` and confirm all test suites pass.
  - Run `npm run build` and confirm TypeScript compilation and Vite bundle complete with no errors.
  - Ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Do NOT modify `types.ts`, `useSubjects.ts`, `curseLevelFor.ts`, or `getTombstoneState.ts`
- The design document (`design.md`) contains exact CSS snippets and component markup — refer to it during implementation
- Property tests use **fast-check** (already a devDependency) with **Vitest** + **@testing-library/react**
- Each property test file should include a comment per property: `// Feature: ui-overhaul, Property N: <property text>`
- Ghost shapes in `AtmosphereLayer`, `Graveyard` empty state, and `Tombstone` haunted state are all inline SVG — no external image files
- `CurseLevelBadge.tsx` can be left in place (no deletion required); it simply won't be used after Tombstone is updated

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "2.1"] },
    { "id": 1, "tasks": ["2.2", "4.1", "4.2", "5.1", "6.1"] },
    { "id": 2, "tasks": ["6.2", "6.3", "7.1", "7.2", "10.1", "10.2", "11.1"] },
    { "id": 3, "tasks": ["7.3", "8.1", "8.2", "9.1", "9.2", "11.2", "11.3"] },
    { "id": 4, "tasks": ["7.4", "11.4", "12.1", "12.2", "13.1"] }
  ]
}
```
