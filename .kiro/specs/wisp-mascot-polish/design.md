# Design Document

## Overview

Wisp-mascot-polish is a presentation-only upgrade for Dead Week. It adds a ghost mascot (Wisp) that wanders, greets, reacts to study progress, and talks through a speech bubble. It also polishes layout, cards, the curse meter, background, buttons, empty states, and adds an intro animation.

Hard boundaries (Requirements 4.6, 15.1, 15.2):

- `curseLevelFor.ts`, `useSubjects.ts`, `types.ts` and the localStorage code are not edited.
- Wisp only reads `subjects` (already available in `App.tsx`). It never calls the mutation callbacks.
- No new features beyond the requirements.

Key design decisions:

| Decision | Rationale |
|---|---|
| Detect Wisp events by diffing the previous and next `subjects` snapshot in a pure function | `toggleTopic` lives in `useSubjects`, which must not change. A diff needs no hook edits and is easy to test. |
| Wisp body is a native `<button>` | Enter and Space work for free (5.3), and it gets a focus ring. |
| Bubble is a sibling of the moving Wisp, `position: fixed`, placed by a pure function | A `fixed` child inside a transformed ancestor is positioned against that ancestor, not the viewport. A pure placement function also lets us prove the bubble stays on screen at 360px (14.3). |
| Wisp stops wandering while a bubble is visible | The bubble is placed once from Wisp's measured rect. Pausing keeps the tail pointing at Wisp. |
| Movement uses CSS keyframes that animate only `transform` | Required by 2.1, and it avoids layout work. |
| Reduced motion is handled in CSS only | A media query holds Wisp in a corner. Bubble text still updates through React state (7.1, 7.2). |
| Intro animation runs on a wrapper around each card, not on `.tombstone` | `.tombstone[data-state=...]` already sets `animation` (flicker, shake). A second `animation` on the same element would be overridden. |

### Research findings that shaped the design

Based on reading the current code (no external research needed):

- `App.css` holds the 1100px centering and header layout, but nothing imports it. `App.tsx` imports only `global.css`, `graveyard.css`, `tombstone.css`. The design imports `App.css` in `App.tsx`.
- `index.css` is Vite template leftover. Its `#root` rule sets `width: 1126px`, side borders and `text-align: center`, which conflict with Requirement 9. The design removes that `#root` block.
- `getTombstoneState` already has the thresholds the spec calls Calm_Threshold (<= 25) and Worried_Threshold (> 75, `haunted`). Wisp mood reuses this function so the thresholds live in one place.
- `global.css` already defines the spacing scale `--space-1..8`, `.btn-primary`, `.btn-ghost`, and a 44px min height on `button`. The design extends these instead of adding parallel ones.
- `atmosphere.css` uses chartreuse `.atmo-ghost` shapes (replaced by Background_Wisps). `ghost-float` is also used by the empty-state ghost and `.tombstone-ghost`, so that keyframe stays.
- `CurseMeter` track is `0.75rem` (12px) and the label sits under the bar. Both change (10.2, 10.4).
- `fast-check` and `vitest` are already installed, so property tests need no new dependency.

## Architecture

```mermaid
graph TD
  App --> AtmosphereLayer
  AtmosphereLayer --> BackgroundWisps
  App --> AppHeader
  App --> AddSubjectForm
  App --> Graveyard
  Graveyard --> IntroSlot["div.graveyard-slot (intro animation)"]
  IntroSlot --> Tombstone
  Tombstone --> CurseMeter
  Tombstone --> TopicList
  App --> Wisp
  Wisp --> useWisp
  Wisp --> WispSprite
  Wisp --> SpeechBubble
  useWisp --> wispEvents["utils/wispEvents.ts (pure)"]
  useWisp --> wispMessages["utils/wispMessages.ts (all text)"]
  useWisp --> highestCurse["utils/highestCurse.ts (pure)"]
  Wisp --> bubblePlacement["utils/bubblePlacement.ts (pure)"]
```

Data flow: `App` passes `subjects` to `<Wisp subjects={subjects} />`. `useWisp` compares each new `subjects` value with the previous one, asks `detectWispEvent` what happened, and updates a small state object. `Wisp` renders that state.

```mermaid
stateDiagram-v2
  [*] --> Docked: page load (greeting bubble shown)
  Docked --> Wandering: greeting hidden after 4s
  Wandering --> Speaking: click or reaction event
  Speaking --> Wandering: bubble hidden after ~3s
  Docked --> Docked: click or reaction (new bubble replaces old)
```

- Docked: Wisp rests near the header. Wander animation is off.
- Wandering: keyframe animation runs.
- Speaking: wander animation is paused in place and the bubble is visible.

## Components and Interfaces

### New files

| File | Purpose |
|---|---|
| `src/utils/wispMessages.ts` | The only place that defines Wisp text (8.1, 8.2). |
| `src/utils/highestCurse.ts` | `highestCurse(subjects)` returns 0 to 100. |
| `src/utils/wispEvents.ts` | `moodFor`, `detectWispEvent`. Pure. |
| `src/utils/bubblePlacement.ts` | `placeBubble`. Pure. |
| `src/utils/introDelay.ts` | `introDelayMs(index)`. Pure. |
| `src/hooks/useWisp.ts` | Wisp state machine and timers. |
| `src/components/Wisp.tsx` | Layer, dock, body button, bubble. |
| `src/components/WispSprite.tsx` | Inline SVG ghost, drawn per mood. |
| `src/components/SpeechBubble.tsx` | Bubble with tail and live region. |
| `src/components/BackgroundWisps.tsx` | Faint white drifting shapes. |
| `src/styles/wisp.css` | Wisp, bubble, background wisps, intro, reduced motion. |

### Modified files

| File | Change |
|---|---|
| `src/App.tsx` | Import `App.css` and `wisp.css`; render `<Wisp subjects={subjects} />`. |
| `src/index.css` | Remove the template `#root` block (fixed width, borders, text-align). |
| `src/components/AtmosphereLayer.tsx` | Replace the two green `GhostSVG` ghosts with `<BackgroundWisps />`. Keep moon, fog, ground. |
| `src/styles/atmosphere.css` | Remove `.atmo-ghost*` rules. Keep `ghost-float`. |
| `src/components/Graveyard.tsx` | Wrap each `Tombstone` in `div.graveyard-slot` with `--card-index`; add the intro class for the first 3s. |
| `src/components/CurseMeter.tsx` | Row layout: track beside number and State_Label. Same props. |
| `src/components/TopicList.tsx` | Show the empty-state message when `topics` is empty. |
| `src/components/AppHeader.tsx` | Add a divider element. Title and tagline stay. |
| `src/styles/global.css` | Button variants, 44px targets, new tokens. |
| `src/styles/tombstone.css` | Stack header, taller meter, topic row target size. |
| `src/styles/graveyard.css` | Center the grid, slot and intro styles. |
| `src/App.css` | Header divider and top room for Wisp's home spot. |

Untouched: `useSubjects.ts`, `curseLevelFor.ts`, `types.ts`, `getTombstoneState.ts`, `formatDaysLeft.ts`, `topicValidation.ts`.

### `wispMessages.ts`

```ts
export const WISP_LABEL = 'Wisp the ghost';
export const GREETING_EMPTY = "It's quiet here... add a subject to begin.";
export function greetingFor(soulCount: number): string; // "Welcome back... N souls await." or GREETING_EMPTY when 0
export const WORRIED_LINES: readonly string[];  // includes "The exam is close!"
export const HAPPY_LINES: readonly string[];    // fully studied
export const CHECKED_LINE = '+10';
export const CLICK_LINES: readonly string[];    // exactly 8
export function pickLine(lines: readonly string[], rng?: () => number): string;
```

`pickLine` uses `Math.min(Math.floor(rng() * lines.length), lines.length - 1)` so an `rng()` of exactly 1 cannot go out of range. `rng` defaults to `Math.random` and can be injected in tests.

Note on grammar: `greetingFor(1)` yields "1 souls await." The spec fixes this wording ("N souls await"), so the design follows it exactly.

### `highestCurse.ts`

```ts
export function highestCurse(subjects: readonly Subject[]): number;
```

Returns 0 for an empty list, otherwise the max of `curseLevel`, clamped to 0..100 as a guard (steering rule: curse is always 0 to 100). It reads the stored `curseLevel` and never recomputes it.

### `wispEvents.ts`

```ts
export type WispMood = 'calm' | 'neutral' | 'worried' | 'happy';
export type WispEvent =
  | { type: 'fullyStudied' }
  | { type: 'worried' }
  | { type: 'checked' };

// Maps highest curse to a base mood using getTombstoneState:
// 'calm' -> 'calm', 'haunted' -> 'worried', otherwise 'neutral'.
export function moodFor(highest: number): Exclude<WispMood, 'happy'>;

// Compares two snapshots. Returns null when nothing Wisp cares about happened.
export function detectWispEvent(
  prev: readonly Subject[],
  next: readonly Subject[],
): WispEvent | null;
```

Rules for `detectWispEvent` (subjects matched by `id`; only subjects present in both snapshots are compared, so a freshly added or deleted subject never triggers an event):

1. `fullyStudied`: a subject has `topics.length > 0`, all studied in `next`, and not all studied in `prev`.
2. `worried`: `highestCurse(prev) <= 75` and `highestCurse(next) > 75`.
3. `checked`: some topic is `studied: false` in `prev` and `studied: true` in `next`.

Priority when several apply: `fullyStudied`, then `worried`, then `checked`. Checking the last topic of a subject therefore shows the happy line, not "+10".

Edge case worth knowing: removing the only unstudied topic of a subject also makes it fully studied and shows the happy line. The requirement says "becomes Fully_Studied" without restricting the cause, so the design follows the literal reading.

The function never mutates its inputs.

### `bubblePlacement.ts`

```ts
export interface Rect { left: number; top: number; width: number; height: number }
export interface BubblePlacement {
  left: number;      // viewport x of bubble's left edge
  top: number;       // viewport y of bubble's top edge
  tailX: number;     // tail x, relative to bubble's left edge
  side: 'above' | 'below';
}

export function placeBubble(args: {
  wisp: Rect;
  bubble: { width: number; height: number };
  viewport: { width: number; height: number };
  margin?: number;   // default 8
  gap?: number;      // default 8, space between Wisp and bubble
  tailInset?: number; // default 16, keeps the tail off the rounded corners
}): BubblePlacement;
```

Logic:

1. Center the bubble horizontally on Wisp's center, then clamp `left` into `[margin, viewport.width - bubble.width - margin]`.
2. Prefer `above` when `wisp.top - gap - bubble.height >= margin`, else `below`.
3. Clamp `top` into `[margin, viewport.height - bubble.height - margin]`.
4. `tailX = clamp(wispCenterX - left, tailInset, bubble.width - tailInset)`.

Precondition: `bubble.width <= viewport.width - 2 * margin`. CSS guarantees this with `max-width: min(260px, calc(100vw - 16px))`.

### `introDelay.ts`

```ts
export const INTRO_TITLE_MS = 800;
export const INTRO_CARD_MS = 500;
export const INTRO_STEP_MS = 150;
// Delay before card `index` starts. Index is capped at 9 so any list size finishes in time.
export function introDelayMs(index: number): number; // INTRO_TITLE_MS + min(index, 9) * INTRO_STEP_MS
```

Worst case end time: 800 + 9 * 150 + 500 = 2650 ms, under the 3000 ms limit (13.3).

### `useWisp.ts`

```ts
export interface WispView {
  mood: WispMood;
  docked: boolean;                    // resting near the header
  bubble: { id: number; text: string; visible: boolean } | null;
  spinId: number;                     // changes to replay the spin animation
  onWispClick(): void;
}
export function useWisp(subjects: readonly Subject[]): WispView;
```

Behavior:

- Initial state (lazy initializer): `docked: true`, bubble = `greetingFor(subjects.length)`. Because `useSubjects` reads localStorage synchronously, the count is correct on first render.
- A greeting timer hides the bubble after 4000 ms and sets `docked: false`.
- An effect compares `subjects` with a `prevRef` snapshot. On the first run the snapshot equals the current value, so no event fires (also safe under React StrictMode's double effect). A non-null event shows its message:
  - `fullyStudied`: `pickLine(HAPPY_LINES)`, `happy` flag on, spin.
  - `worried`: `pickLine(WORRIED_LINES)`.
  - `checked`: `CHECKED_LINE`, spin.
- `onWispClick`: `pickLine(CLICK_LINES)`, spin.
- Any new bubble clears the old timer and starts a new one (about 3000 ms, 4000 ms for the greeting). When a bubble hides, the `happy` flag clears.
- `mood = happy ? 'happy' : moodFor(highestCurse(subjects))`.
- All timers are cleared on unmount.

React 19 lint (`react-hooks`) may flag `setState` inside an effect. If it does, use `useReducer` and dispatch from the effect, or compare snapshots during render using the "previous value in state" pattern. The pure `detectWispEvent` stays the same either way.

### `Wisp.tsx` structure

```tsx
<div className={classes} /* wisp-layer + modifiers */>
  <div className="wisp-dock">
    <div className="wisp-wander">
      <button type="button" className="wisp-body" ref={bodyRef} onClick={onWispClick}>
        <div className="wisp-spin" key={spinId}>
          <WispSprite mood={mood} />
        </div>
      </button>
    </div>
  </div>
  <SpeechBubble ... />   {/* sibling, position: fixed */}
</div>
```

Modifier classes on the layer: `wisp-layer--docked`, `wisp-layer--speaking` (bubble visible and not docked).

A `useLayoutEffect` keyed on `bubble.id` measures `bodyRef` and the bubble element with `getBoundingClientRect`, calls `placeBubble`, and stores the result in state to set inline `left`, `top`, and the tail position.

### `WispSprite.tsx`

Inline SVG, `viewBox="0 0 64 72"`, no image file (1.2):

- White body with a rounded head and a wavy tail hem.
- Soft glow via CSS `filter: drop-shadow` on the sprite.
- Pink blush ellipses on both cheeks.
- Face by mood:
  - `calm`: closed arc eyes and a gentle smile.
  - `neutral`: dot eyes and a small smile.
  - `worried`: wide eyes with highlights, slanted brows, wavy mouth.
  - `happy`: arc eyes and an open smile.
- `role="img"` with `<title>` and `aria-label` from `WISP_LABEL` (1.3).

### `SpeechBubble.tsx`

```tsx
<div className="wisp-bubble" data-visible={visible} data-side={side}
     style={{ left, top, ['--tail-x' as string]: `${tailX}px` }}>
  <div role="status" aria-live="polite">{text}</div>
</div>
```

- The live region is always in the DOM so screen readers announce text changes (6.4).
- Fade uses `opacity` plus `visibility` transitions (6.3). `visible=false` keeps the last text during the fade-out.
- The tail is a `::after` triangle at `left: var(--tail-x)`, on the bottom edge for `above` and the top edge for `below` (6.2).
- Colors: text `#1a0d2e` on `#f1e9ff`, a contrast ratio well above 4.5:1 (6.1).
- `pointer-events: none`, `max-width: min(260px, calc(100vw - 16px))` (14.3).

### CSS design (`wisp.css`)

Layering: atmosphere `z-index: 0`, content `z-index: 1`, Wisp layer `z-index: 50` (below the storage error banner at 100).

```css
.wisp-layer { position: fixed; inset: 0; z-index: 50; pointer-events: none; }   /* 2.4, 2.5 */
.wisp-body  { pointer-events: auto; width: 64px; height: 72px; /* >= 44px target */
              background: none; padding: 0; }

/* The dock holds Wisp's resting point. Transitions move it between home and start. */
.wisp-dock  { position: absolute; top: 0; left: 0;
              transform: translate(var(--wisp-start-x), var(--wisp-start-y));
              transition: transform 1.2s ease-in-out; }
.wisp-layer--docked .wisp-dock
            { transform: translate(calc(50vw - 32px), var(--space-4)); }

/* Wander offsets are relative to the start point, so keyframe 0% = translate(0, 0). */
.wisp-wander { animation: wisp-wander 45s ease-in-out infinite; }
.wisp-layer--docked   .wisp-wander { animation: none; }
.wisp-layer--speaking .wisp-wander { animation-play-state: paused; }

@keyframes wisp-wander {
  0%   { transform: translate(0, 0) rotate(6deg); }
  25%  { transform: translate(calc(75vw - 80px), -30vh) rotate(-6deg); }
  50%  { transform: translate(calc(40vw), 12vh) rotate(-6deg); }
  75%  { transform: translate(calc(-2vw), -35vh) rotate(6deg); }
  100% { transform: translate(0, 0) rotate(6deg); }
}
/* Rotate follows the direction of the next leg: positive when moving right, negative when
   moving left (2.3). Exact waypoints are tuned visually; all values stay inside the viewport. */

.wisp-spin   { animation: wisp-bob 3s ease-in-out infinite alternate; } /* 2.2, transform only */
.wisp-spin.is-spinning { animation: wisp-spin-once 0.7s ease-in-out; }

@media (prefers-reduced-motion: reduce) {
  .wisp-layer .wisp-dock  { transform: translate(calc(100vw - 80px), calc(100vh - 96px)); transition: none; }
  .wisp-wander, .wisp-spin, .wisp-bubble, .bg-wisp { animation: none !important; transition: none !important; }
  .graveyard--intro .graveyard-slot, .app-header { animation: none !important; }
}
```

The `is-spinning` class is applied on a keyed element: changing `spinId` remounts `.wisp-spin`, so the spin replays. In reduced motion the spin is disabled and only the bubble text changes (7.2).

Home spot: Wisp docks centered above the title. `.app-header` gets extra top padding (`var(--space-8)` plus 72px) so Wisp does not cover the title. The greeting bubble then appears below Wisp and may briefly overlap the title for 4 seconds. This is intentional and avoids layout shift. Verify visually at 360px.

### Layout and polish

- Centering (9.1, 9.2): `App.css` is imported; `.app-content` keeps `max-width: var(--max-width-app)`. `.graveyard` gets `justify-content: center` and `margin-inline: auto`. The template `#root` block in `index.css` is removed.
- Header (9.3): `AppHeader` adds `<div className="app-divider" aria-hidden="true" />`, a thin gradient line (purple to transparent).
- Fonts (9.4): already `--font-display` (Creepster) for headings and `--font-body` for text. No change.
- Tombstone card (10.1 to 10.4):
  - `.tombstone-header` becomes `flex-direction: column; align-items: stretch`, so the title sits above the meter.
  - `.curse-meter` becomes a row. `.curse-meter__track` has `flex: 1` and `height: 1.125rem` (18px, at least 16px). `.curse-meter__label` sits to its right with the number and State_Label.
  - Track background is `var(--color-surface)` with an inset shadow, so a level of 0 shows a visible empty track (10.3).
  - `CurseMeter` props are unchanged; the State_Label still comes from `getTombstoneState` through the `state` prop (10.5).
- Empty topics (10.6): `TopicList` returns `<p className="topic-empty">No topics yet... the dead have nothing to say.</p>` when `topics.length === 0`. This is card copy, not Wisp text, so it lives in the component.
- Background wisps (11): `BackgroundWisps` renders 5 absolutely positioned inline SVG silhouettes (no face), `fill: rgba(255,255,255,0.06 to 0.1)`, sizes 40 to 90px. Each has its own `animation: bg-wisp-drift 70s to 110s linear infinite alternate` with negative delays, animating only `transform`. `pointer-events: none`, inside the existing `aria-hidden` atmosphere layer.
- Spacing and buttons (12):
  - Add `--space-12: 3rem`; use `--space-*` tokens in the changed rules.
  - `.btn-primary`: orange background with a permanent glow (`var(--glow-accent)`), stronger glow on hover. The existing hover that turns the button purple is removed so the primary look stays consistent.
  - `.btn-secondary`: transparent with a `var(--color-border)`/purple outline. `.btn-ghost` stays as an alias selector.
  - Existing forms use unclassed buttons. The design adds the classes in `AddSubjectForm` (submit: `btn-primary`; add-topic `+`: `btn-secondary`) and `AddTopicForm` (submit: `btn-secondary`; the custom `.add-topic-form button[type=submit]` rule is removed).
  - Touch targets: `button` already has `min-height: 44px`; add `min-width: 44px`. Inputs get `min-height: 44px`. `.topic-label` gets `min-height: 44px` so the whole row is the checkbox target. `.topic-remove` already is 44x44.
- Intro (13):
  - `.app-header` fades in over 800 ms (`@keyframes intro-fade`).
  - `Graveyard` renders each card inside `<div className="graveyard-slot" style={{'--card-index': i}}>`. While the container has `graveyard--intro`, the slot runs `intro-rise` (opacity 0 to 1, `translateY(16px)` to 0, 500 ms, `animation-fill-mode: backwards`) with `animation-delay: calc(800ms + min(var(--card-index), 9) * 150ms)`. The values mirror `introDelayMs`.
  - `Graveyard` sets `graveyard--intro` on first render and removes it after 3000 ms with a `useEffect` timer, so cards added later do not replay the intro.
- Responsive (14): single column on mobile (already), two columns at 640px, auto-fill at 1024px (already). `body` keeps `overflow-x: hidden`. The Wisp dock uses `vw` offsets minus its own width so it cannot create horizontal scroll (the layer is `fixed` and `overflow: hidden`).

## Data Models

No new persisted data and no changes to `Subject`, `Topic`, or `STORAGE_KEY`.

Transient UI state held in `useWisp` (not persisted):

```ts
interface WispState {
  docked: boolean;
  bubble: { id: number; text: string; visible: boolean } | null;
  spinId: number;
  happy: boolean;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Reflection: the calm (4.1) and worried (4.2) expression criteria use the same mapping, so they are one property. Greeting with and without subjects (3.1, 3.2) is one property over `n >= 0`. The "checked" and "fully studied" criteria (4.4, 4.5) share a generator but have different outcomes, so they stay separate. The "does not modify data" criterion (4.6) is folded into the event properties as a no-mutation check.

### Property 1: Highest curse is the bounded maximum

For any list of subjects whose curse levels are in 0..100, `highestCurse` returns a number in 0..100 that is greater than or equal to every subject's curse level and equals one of them, or 0 when the list is empty.

**Validates: Requirements 4.1, 4.2, 4.6**

### Property 2: Mood follows the curse thresholds

For any integer curse level in 0..100, `moodFor` returns `calm` when the level is at most 25, `worried` when it is above 75, and `neutral` otherwise.

**Validates: Requirements 4.1, 4.2**

### Property 3: Greeting text reflects the subject count

For any non-negative integer N, `greetingFor(N)` equals "Welcome back... N souls await." when N is at least 1, and equals "It's quiet here... add a subject to begin." when N is 0.

**Validates: Requirements 3.1, 3.2**

### Property 4: No change means no event

For any list of subjects, `detectWispEvent(list, list)` returns `null`.

**Validates: Requirements 4.3, 4.4, 4.5**

### Property 5: Checking a topic is detected

For any list of subjects containing at least one unstudied topic, flipping one unstudied topic to studied makes `detectWispEvent(prev, next)` return `checked`, or `fullyStudied` when that flip leaves its subject fully studied. The inputs are not mutated.

**Validates: Requirements 4.4, 4.5, 4.6**

### Property 6: Crossing the worried threshold is detected

For any pair of snapshots where `highestCurse(prev)` is at most 75, `highestCurse(next)` is above 75, and no topic changed from unstudied to studied, `detectWispEvent` returns `worried`.

**Validates: Requirements 4.3**

### Property 7: Line picking stays inside the list

For any non-empty list of lines and any `rng` value in [0, 1], `pickLine` returns a member of the list.

**Validates: Requirements 5.1**

### Property 8: Bubble stays inside the viewport and points at Wisp

For any viewport width from 320 to 2000, any bubble width not above `viewport.width - 2 * margin`, any bubble height within the viewport, and any Wisp rect inside the viewport, `placeBubble` returns a bubble rect fully inside the viewport, and a `tailX` between `tailInset` and `bubble.width - tailInset`. When the Wisp center lies within that range relative to the bubble, `tailX` equals the Wisp center minus `left`.

**Validates: Requirements 6.2, 14.3**

### Property 9: Intro finishes within three seconds

For any non-negative integer card index, `introDelayMs(index) + INTRO_CARD_MS` is at most 3000, and `introDelayMs` is non-decreasing in the index.

**Validates: Requirements 13.2, 13.3**

## Error Handling

- Empty `subjects`: `highestCurse` returns 0, Wisp is calm, greeting uses the quiet line.
- Out-of-range curse data (should not happen): `highestCurse` clamps to 0..100.
- `Math.random()` returning exactly 1 (not possible per spec, but injected rngs may): `pickLine` clamps the index.
- Rapid events: each new bubble clears the previous timer, so a stale timer cannot hide a newer bubble.
- Unmount and StrictMode double effects: timers are cleared in effect cleanup; the first-run snapshot equals current state so no phantom event fires.
- Measurement failure (bubble or body ref is null): placement is skipped and the bubble keeps its last position; it still shows text.
- Tiny viewports where the bubble cannot fit above or below: `top` is clamped, so it overlaps Wisp rather than leaving the screen.
- localStorage errors: unaffected. Wisp never reads or writes storage.

## Testing Strategy

Property-based testing applies to the pure logic layer (`highestCurse`, `wispEvents`, `wispMessages`, `bubblePlacement`, `introDelay`). It does not apply to CSS, animation, layout, or React rendering, which use example tests and manual visual checks.

Libraries: `vitest` and `fast-check` (both already in `package.json`; no new dependencies). Run with `npm test` (`vitest --run`).

### Property tests

- Each property is one `fast-check` test with at least 100 runs (`{ numRuns: 100 }` or more).
- Each test has a comment tag: `Feature: wisp-mascot-polish, Property N: <property text>`.
- Generators: a `Subject` arbitrary (uuid-like id, 1 to 100 char name, topics with random `studied`, `curseLevel` integer 0..100). Because the functions read stored `curseLevel` and do not recompute it, the generator sets `curseLevel` directly.
- Property 5 and 6 build `next` by copying `prev` and applying the specific change. Use `Object.freeze` deep-freeze on inputs to catch mutation.

| Property | File |
|---|---|
| 1 | `src/utils/highestCurse.test.ts` |
| 2, 4, 5, 6 | `src/utils/wispEvents.test.ts` |
| 3, 7 | `src/utils/wispMessages.test.ts` |
| 8 | `src/utils/bubblePlacement.test.ts` |
| 9 | `src/utils/introDelay.test.ts` |

### Unit and example tests (React Testing Library)

- `WispSprite`: renders an `svg` with a title or aria-label, no `img` element (1.1 to 1.3).
- `Wisp` with fake timers:
  - Greeting shows on load with the right text and hides after 4000 ms (3.1 to 3.3).
  - Clicking the body shows one of `CLICK_LINES` (5.1). Enter and Space on the focused button do the same (5.3).
  - Rerendering with a topic flipped shows "+10" (4.4). Flipping the last topic shows a `HAPPY_LINES` entry (4.5).
- `wispMessages`: `CLICK_LINES.length === 8` (5.2).
- `SpeechBubble`: live region has `aria-live="polite"` even when hidden (6.4).
- Contrast: a small helper computes the ratio for `#1a0d2e` on `#f1e9ff` and asserts at least 4.5 (6.1).
- Source scan: a test reads the Wisp component and hook sources and asserts none contains any string from the message module as a literal (8.2).
- `TopicList`: empty list shows the empty-state message (10.6).
- `CurseMeter`: updated for the row layout; still shows number, State_Label, and `role="meter"` values (10.4, 10.5).
- `Graveyard`: each card is wrapped in a slot with `--card-index`; the intro class is removed after 3000 ms (13.2).
- `AtmosphereLayer`: contains `BackgroundWisps`, and no chartreuse ghost markup remains (11.1).
- Existing tests (`AddSubjectForm`, `Graveyard`, `Tombstone`, `curseLevelFor`, `formatDaysLeft`, `getTombstoneState`) must still pass, with updates only where presentation markup changed (15.4).

### Manual checks (not automatable in jsdom)

- Wander path, bob, tilt, spin, bubble fade, intro sequence, and background drift look right (2, 6.3, 11.2, 13.1).
- With the OS "reduce motion" setting on: Wisp sits in the bottom-right corner, bubble text still updates, background drift and intro movement are off (7).
- No horizontal scroll, readable text, and the bubble fully on screen at 360px, 768px, and 1280px (14).
- Wisp never blocks clicks on forms and buttons (2.5).

### Build gate

- `npm run build` (`tsc -b && vite build`) passes (15.3).
- `npm test` passes (15.4).
- `git diff` shows no changes to `useSubjects.ts`, `curseLevelFor.ts`, `types.ts` (15.1).
