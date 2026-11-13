# Design Document

## Feature: UI Overhaul

---

## Overview

This design covers a full presentation-layer overhaul of the Dead Week app. No curse-level calculation logic, data models (`types.ts`), or localStorage persistence logic may be touched. Every change is confined to CSS, component markup, and new/modified React components.

The goals are:

- A cohesive dark Halloween aesthetic (deep purples, near-black, glowing orange/green accents, Creepster gothic headings).
- A responsive layout that works cleanly at 360 px, 768 px, and 1280 px with no horizontal overflow.
- Animated tombstone states (calm / flickering / cracked / haunted) that respect `prefers-reduced-motion`.
- A full-viewport atmospheric background layer (night sky, moon, fog, ghosts) that sits behind all content.
- A new `CurseMeter` component replacing the existing `CurseLevelBadge`.
- A confirmation step before subject deletion.
- Full keyboard navigation and WCAG-level contrast compliance.

---

## Architecture

### High-level component tree (after overhaul)

```
App
├── AtmosphereLayer          ← NEW: full-viewport decorative background
├── [storage-error-banner]   ← unchanged
├── AppHeader                ← NEW: wraps <h1> + tagline
├── AddSubjectForm           ← MODIFIED: panel wrapper + glowing border
└── Graveyard                ← MODIFIED: 3-column responsive grid + new empty state
    ├── [empty state: ghost + message]   ← MODIFIED
    └── Tombstone (×N)       ← MODIFIED: arched card, stone texture, state effects
        ├── CurseMeter       ← NEW (replaces CurseLevelBadge)
        ├── TopicList        ← MODIFIED: checkbox sizing
        │   └── TopicItem    ← MODIFIED: 20 px checkboxes, studied styling
        ├── AddTopicForm     ← MODIFIED: focus outline
        └── [delete confirmation]  ← NEW: inline confirm/cancel buttons
```

### Change summary by file

| File | Action | Notes |
|---|---|---|
| `src/styles/global.css` | Modify | Token updates, button variants, form styles, layout utility classes |
| `src/styles/graveyard.css` | Modify | 3-breakpoint grid, new empty-state ghost |
| `src/styles/tombstone.css` | Modify | Arched top, stone texture, inner shadow, haunted ghost, new CurseMeter styles |
| `src/styles/atmosphere.css` | **Create** | All AtmosphereLayer styles: night sky, moon, fog, ground, ghosts |
| `src/components/AtmosphereLayer.tsx` | **Create** | Decorative background, pointer-events: none |
| `src/components/AppHeader.tsx` | **Create** | `<h1>` + tagline |
| `src/components/CurseMeter.tsx` | **Create** | Replaces CurseLevelBadge |
| `src/components/Tombstone.tsx` | Modify | Add CurseMeter, human-readable date, days-left, delete confirmation, haunted ghost |
| `src/components/Graveyard.tsx` | Modify | New empty-state markup |
| `src/components/AddSubjectForm.tsx` | Modify | Panel wrapper CSS class |
| `src/components/AddTopicForm.tsx` | Modify | Ensure `aria-label` on input |
| `src/components/TopicItem.tsx` | Modify | Checkbox sizing class |
| `src/App.tsx` | Modify | Add `<AtmosphereLayer>`, `<AppHeader>`, layout wrapper |
| `src/App.css` | Modify | App-level layout: max-width 1100 px, centered column |
| `src/utils/formatDaysLeft.ts` | **Create** | Pure helper: ISO date → "N days left" / "Exam passed" |

---

## Components and Interfaces

### `AtmosphereLayer`

```tsx
// No props — purely decorative.
export function AtmosphereLayer(): JSX.Element
```

Renders:
- A fixed full-viewport `<div aria-hidden="true">` with `pointer-events: none`.
- A dark radial gradient night-sky background.
- A CSS moon element (pure CSS circle + glow).
- Two fog layers (`<div class="fog fog--1">`, `<div class="fog fog--2">`) animated with `translateX` keyframes.
- A ground strip at the bottom.
- Two floating ghost SVG shapes (`<div class="atmo-ghost atmo-ghost--1/2">`).

All animations are suppressed by `@media (prefers-reduced-motion: reduce)`.

---

### `AppHeader`

```tsx
export function AppHeader(): JSX.Element
```

Renders `<header class="app-header">` containing:
- `<h1>☠ Dead Week</h1>` — Creepster font via `--font-display`.
- `<p class="app-tagline">Don't let the deadline find you first.</p>` — `--color-text-muted`.

---

### `CurseMeter`

Replaces `CurseLevelBadge`. Accepts the same data but renders a bar meter.

```tsx
interface CurseMeterProps {
  curseLevel: number;       // 0–100
  state: TombstoneState;    // passed in from Tombstone (avoids re-computing)
}

export function CurseMeter({ curseLevel, state }: CurseMeterProps): JSX.Element
```

Renders:
```html
<div
  class="curse-meter"
  data-state="{state}"
  aria-label="Curse level: {curseLevel}, state: {State label}"
  role="meter"
  aria-valuenow="{curseLevel}"
  aria-valuemin="0"
  aria-valuemax="100"
>
  <div class="curse-meter__track">
    <div class="curse-meter__fill" style="width: {curseLevel}%"></div>
  </div>
  <span class="curse-meter__label">
    <span class="curse-meter__number">{curseLevel}</span>
    <span class="curse-meter__state">{State label}</span>
  </span>
</div>
```

State-to-label mapping (used for the visible text and aria-label):
- `calm` → "Calm"
- `flickering` → "Flickering"
- `cracked` → "Cracked"
- `haunted` → "Haunted"

State-to-colour mapping (applied via `data-state` in CSS):
- `calm` → purple/teal tint `#7b68ee`
- `flickering` → orange tint `--color-accent` (`#ff6b35`)
- `cracked` → red-orange tint `#e84040`
- `haunted` → deep red `#cc0000`

---

### `Tombstone` (modified)

New props/structure:

```tsx
// Props interface unchanged — no data model changes.
```

Changes:
1. Imports `CurseMeter` instead of `CurseLevelBadge`.
2. Passes `state` to `CurseMeter`: `const state = getTombstoneState(subject.curseLevel)`.
3. Replaces the raw `subject.examDate` with `formatExamDate(subject.examDate)` (human-readable).
4. Adds `<p class="tombstone-days-left">{formatDaysLeft(subject.examDate)}</p>`.
5. Adds a `<div class="tombstone-ghost" aria-hidden="true">` inside the article, only rendered when `state === 'haunted'`.
6. Delete confirmation: local `useState<boolean>` `confirmingDelete`. When `false`, shows the "Delete Subject" button. When `true`, shows a two-button `"Are you sure?" / "Yes, delete" + "Cancel"` row. Clicking confirm calls `onDelete()`; clicking cancel sets `confirmingDelete` to `false`.

---

### `formatDaysLeft` utility

```ts
// src/utils/formatDaysLeft.ts

/**
 * Returns a human-readable days-left string.
 * Days are calculated as whole calendar days (not partial).
 * Past exams → "Exam passed". Today's exam → "0 days left".
 */
export function formatDaysLeft(examDate: string): string

/**
 * Returns the exam date formatted as a human-readable string,
 * e.g. "Oct 31, 2025" — never the raw ISO format.
 */
export function formatExamDate(examDate: string): string
```

Both are pure functions with no side effects — suitable for property-based testing.

---

### `Graveyard` (modified)

Empty state now renders:
```html
<div class="graveyard graveyard--empty">
  <div class="graveyard-ghost" aria-hidden="true">
    <!-- inline SVG ghost shape -->
  </div>
  <p class="graveyard-empty-message">The graveyard is empty... for now</p>
</div>
```

The ghost is an inline SVG (no external images), styled in `graveyard.css`.

---

### `AddSubjectForm` (modified)

Wrapped in a `<div class="subject-form-panel">` that constrains width to 480 px and adds the glowing border. The interior form layout is unchanged.

---

## Data Models

No changes to `types.ts`, `useSubjects.ts`, `curseLevelFor.ts`, or `getTombstoneState.ts`.

---

## CSS Variable System and Theming

### Existing tokens (unchanged)

All existing variables in `global.css` remain: `--color-bg`, `--color-surface`, `--color-surface-2`, `--color-accent`, `--color-accent-2`, `--color-text`, `--color-text-muted`, `--color-error`, `--color-border`, `--font-display`, `--font-body`, `--space-*`, `--glow-accent`, `--shadow-surface`.

### New tokens added to `:root`

```css
/* Atmosphere */
--color-sky-top: #050510;      /* near-black top of night sky */
--color-sky-mid: #0d0622;      /* deep indigo midpoint */
--color-ground: #0a0614;       /* very dark ground strip */
--color-moon: #fff8dc;         /* warm ivory moon */
--color-moon-glow: rgba(255, 248, 220, 0.25);

/* CurseMeter state colours */
--curse-calm:      #7b68ee;    /* muted purple — calm */
--curse-flickering: #ff6b35;   /* orange accent — flickering */
--curse-cracked:   #e84040;    /* red-orange — cracked */
--curse-haunted:   #cc0000;    /* deep red — haunted */

/* Layout */
--max-width-app: 1100px;
--max-width-form: 480px;
```

### Button variant classes (added to global.css)

`.btn-primary` / `.btn-ghost` / `.btn-danger` already exist. No additions needed beyond ensuring hover uses `--color-surface-2` for ghost buttons and box-shadow glow for primary.

---

## Responsive Grid Layout

The graveyard grid in `graveyard.css` is updated to three breakpoints:

```css
/* mobile-first: single column */
.graveyard {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  padding: 1.5rem;
}

/* ≥ 640 px: two columns */
@media (min-width: 640px) {
  .graveyard {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* ≥ 1024 px: three or more columns (auto-fill at 300 px min) */
@media (min-width: 1024px) {
  .graveyard {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
}
```

This satisfies Requirements 4.1–4.4 explicitly rather than relying on a single `auto-fill` rule that could drop below two columns on some mid-range widths.

---

## Tombstone Card Design

### Shape

```css
.tombstone {
  border-radius: 50% 50% 8px 8px / 20% 20% 8px 8px; /* arched top */
}
```

The asymmetric `border-radius` shorthand (two-value slash notation) creates elliptical arched corners on the top and square corners on the bottom — a classic tombstone silhouette.

### Stone texture

Applied via a layered CSS `background` on the `.tombstone` element:

```css
background:
  /* subtle noise-like gradient overlay */
  repeating-linear-gradient(
    0deg,
    transparent 0px, transparent 3px,
    rgba(255,255,255,0.015) 3px, rgba(255,255,255,0.015) 4px
  ),
  /* base card surface */
  linear-gradient(
    160deg,
    var(--color-surface-2) 0%,
    var(--color-surface) 60%,
    #120820 100%
  );
```

### Inner shadow (carved depth)

```css
box-shadow:
  inset 0 2px 8px rgba(0,0,0,0.6),   /* inner top shadow */
  0 4px 20px rgba(0,0,0,0.7);        /* outer drop shadow */
```

### Subject name — carved text shadow

```css
.tombstone-name {
  font-family: var(--font-display);
  text-shadow:
    1px 1px 0 rgba(0,0,0,0.8),
    -1px -1px 0 rgba(255,255,255,0.06);
}
```

---

## Animation Strategy

### Keyframe catalogue

All keyframes are defined once in `tombstone.css` (already partially implemented; this overhaul extends/refines them):

| Keyframe | Duration | Usage |
|---|---|---|
| `tombstone-flicker` | 0.5 s, infinite | `[data-state="flickering"]` |
| `tombstone-shake` | 0.25 s, infinite | `[data-state="haunted"]` shake component |
| `tombstone-glow-pulse` | 2 s, infinite | `[data-state="haunted"]` aura |
| `fog-drift-1` | 40 s, infinite, linear | `.fog--1` horizontal drift |
| `fog-drift-2` | 60 s, infinite, linear | `.fog--2` slower drift |
| `ghost-float` | 4 s, ease-in-out, alternate, infinite | `.atmo-ghost`, `.tombstone-ghost` |

### Haunted ghost element

When `state === 'haunted'`, Tombstone renders an inline SVG ghost `<div class="tombstone-ghost" aria-hidden="true">`. The ghost uses `animation: ghost-float 4s ease-in-out alternate infinite`. The SVG is a simple rounded-body + two-dot-eye shape, 40 × 48 px, filled with `rgba(127,255,0,0.15)` with a chartreuse glow.

### Reduced motion

A single rule at the end of each animation-bearing stylesheet:

```css
@media (prefers-reduced-motion: reduce) {
  /* Freeze ALL animations and transitions */
  .tombstone,
  .tombstone *,
  .tombstone::before,
  .tombstone::after {
    animation: none !important;
    transition: none !important;
  }

  /* Preserve static haunted glow without motion */
  .tombstone[data-state="haunted"] {
    box-shadow:
      0 0 14px rgba(127,255,0,0.5),
      inset 0 2px 8px rgba(0,0,0,0.6);
  }

  /* AtmosphereLayer: freeze fog and ghost floats */
  .fog,
  .atmo-ghost {
    animation: none !important;
  }
}
```

---

## Font Loading

Creepster is already imported in `global.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Creepster&display=swap');
```

No changes needed. All `h1`–`h4` already use `font-family: var(--font-display)` via the existing heading rule in `global.css`. No additional Google Fonts are introduced (Requirement 13.3).

---

## Accessibility Approach

| Concern | Implementation |
|---|---|
| Contrast (body text 4.5:1) | `--color-text #e8e8e8` on `--color-bg #0d0d0d` ≈ 17:1 |
| Contrast (large text / UI 3:1) | `--color-accent #ff6b35` on dark surfaces ≈ 6:1 |
| Form label association | Every `<input>` has `htmlFor`/`id` pairing or `aria-label` |
| Icon-only buttons | All use `aria-label` (e.g., remove topic `✕`, add topic `+`) |
| CurseMeter | `role="meter"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-label` |
| Delete confirmation | Both "Yes, delete" and "Cancel" are text-labelled `<button>` elements, keyboard-reachable |
| AtmosphereLayer | `aria-hidden="true"` on the wrapper; `pointer-events: none` |
| Tombstone ghost | `aria-hidden="true"` — decorative only |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` in both `tombstone.css` and `atmosphere.css` |
| Focus visibility | `button:focus-visible` outline via `--color-accent` already in `global.css`; all inputs use existing focus styles |
| Touch targets | All interactive buttons are sized to min 44 × 44 px via padding rules |
| Keyboard navigation | No `tabindex=-1` on interactive elements; confirm/cancel buttons are native `<button>` elements |

---

## Error Handling

- All form validation error messages already use `role="alert"` and `--color-error`. No changes to logic.
- The `formatDaysLeft` helper handles past dates gracefully, returning `"Exam passed"`.
- `formatExamDate` falls back to returning the raw `examDate` string if `Date.parse` fails (defensive coding for malformed stored data).
- The `AtmosphereLayer` has no props and no failure modes; it degrades gracefully if CSS custom properties are not supported (falls back to black background).

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The test framework in use is **Vitest** with **fast-check** (already a devDependency).

---

### Property 1: Form errors are adjacent for all invalid submissions

*For any* combination of empty/invalid subject form fields, every field that fails validation has an adjacent, visible error element in the rendered output.

**Validates: Requirements 3.5**

---

### Property 2: Non-empty subject list never shows empty state

*For any* non-empty array of subject objects passed to `Graveyard`, neither the empty-state message nor the ghost illustration is present in the rendered output.

**Validates: Requirements 5.3**

---

### Property 3: Exam date is formatted as human-readable for all valid ISO dates

*For any* valid ISO 8601 date string, `formatExamDate` returns a string that does not contain the literal characters "T", "Z", or a raw four-digit year followed immediately by a hyphen (i.e., it is never the raw ISO format).

**Validates: Requirements 6.5**

---

### Property 4: Days-left is computed correctly for all future dates

*For any* ISO date string that is strictly in the future relative to today, `formatDaysLeft` returns a string containing the non-negative integer `Math.floor((examDate - today) / 86_400_000)` and the word "day" (or "days").

**Validates: Requirements 6.6**

---

### Property 5: Past exam dates always display "Exam passed"

*For any* ISO date string that is in the past relative to today, `formatDaysLeft` returns the string `"Exam passed"`.

**Validates: Requirements 6.7**

---

### Property 6: TopicItem applies studied class iff topic is studied

*For any* topic object, when `studied` is `true` the topic name element has the CSS class `studied`, and when `studied` is `false` it does not.

**Validates: Requirements 7.2**

---

### Property 7: Confirming delete always invokes onDelete

*For any* subject rendered in a `Tombstone`, clicking the "Yes, delete" confirmation button invokes the `onDelete` callback exactly once.

**Validates: Requirements 8.2**

---

### Property 8: Cancelling delete never invokes onDelete

*For any* subject rendered in a `Tombstone`, clicking the "Cancel" button after activating the delete confirmation means `onDelete` is never called.

**Validates: Requirements 8.3**

---

### Property 9: CurseMeter displays the correct numeric level for all values 0–100

*For any* integer `N` in [0, 100], the `CurseMeter` component renders a text node whose content equals `String(N)`.

**Validates: Requirements 9.2**

---

### Property 10: CurseMeter state label matches getTombstoneState for all curse levels

*For any* integer `N` in [0, 100], the state label rendered by `CurseMeter` equals the capitalized form of `getTombstoneState(N)` (e.g., `getTombstoneState(60)` → `"cracked"` → label text `"Cracked"`).

**Validates: Requirements 9.3**

---

### Property 11: CurseMeter fill width equals curse level percentage

*For any* integer `N` in [0, 100], the `curse-meter__fill` element has an inline `style` attribute of `"width: N%"`.

**Validates: Requirements 9.5**

---

### Property 12: CurseMeter aria-label includes both level and state for all values

*For any* integer `N` in [0, 100], the `CurseMeter` container's `aria-label` attribute includes both the string representation of `N` and the state label string corresponding to `getTombstoneState(N)`.

**Validates: Requirements 9.6**

---

### Property 13: Tombstone data-state reflects getTombstoneState for all curse levels

*For any* integer `N` in [0, 100], the `Tombstone` article element's `data-state` attribute equals `getTombstoneState(N)`.

**Validates: Requirements 10.1, 10.2, 10.3, 10.4**

---

### Property 14: Haunted tombstone always contains a ghost element

*For any* integer `N` in (75, 100], the `Tombstone` rendered output contains an element with the class `tombstone-ghost`.

**Validates: Requirements 10.4**

---

### Property 15: All form inputs have an accessible label

*For any* rendered form component (`AddSubjectForm`, `AddTopicForm`), every `<input>` element has either a non-empty `aria-label` attribute or an associated `<label>` element (via `htmlFor`/`id` pairing).

**Validates: Requirements 14.3**

---

## Testing Strategy

### Unit and property tests

The project uses **Vitest** with **@testing-library/react** and **fast-check** (all already installed).

**Property-based tests** (fast-check, 100 iterations minimum each):

| Test file | Properties covered |
|---|---|
| `src/utils/formatDaysLeft.test.ts` | Properties 3, 4, 5 |
| `src/components/CurseMeter.test.tsx` | Properties 9, 10, 11, 12 |
| `src/components/Tombstone.test.tsx` | Properties 6, 7, 8, 13, 14 |
| `src/components/Graveyard.test.tsx` | Property 2 |
| `src/components/AddSubjectForm.test.tsx` | Properties 1, 15 |

Each property test is tagged with a comment:
```ts
// Feature: ui-overhaul, Property N: <property text>
```

**Unit / example-based tests** (specific scenarios):

- `Graveyard` empty state: message text and ghost presence with `[]`.
- `Tombstone` delete confirmation: show/hide states.
- `AppHeader`: renders "Dead Week" h1 and tagline paragraph.
- `CurseMeter`: snapshot test for each of the four states.

### Manual / visual checks

The following requirements are verified by manual review and cannot be covered by automated unit tests:

- All CSS animation states (flickering, shake, glow-pulse, fog-drift, ghost-float).
- `prefers-reduced-motion` disabling animations.
- Responsive breakpoints at 360 px, 768 px, 1280 px (no horizontal scroll).
- Contrast ratios (14.1, 14.2, 2.3).
- AtmosphereLayer decorative elements (moon, fog, ground, ghosts).
- Tombstone stone texture, arched silhouette, inner shadow (6.1–6.4).
- Button hover/focus visual states (12.1–12.6).
- Full keyboard navigation walkthrough (14.5).
