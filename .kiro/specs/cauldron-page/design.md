# Design Document

## Overview

The Cauldron Page adds a third top-level page to Dead Week, reached from the "Haunted Cauldron" sidebar item. It is built as a page component (`CauldronPage`) rendered by `AppShell` alongside the existing `TombstonesPage` and Grimoire content, following the same ownership pattern: `App` owns the page/hash/focus state and game store, `AppShell` wires handlers down, leaf components stay presentational.

Two cross-page changes ride along: the sidebar becomes full-height and pinned on desktop, and the Grimoire `HauntedCauldron` widget's nav entry target changes from a scroll-to-section action to a page navigation (the widget itself is untouched).

All new page-local state (Stability, Rune_Slots, Formula selection, Break_Timer) lives in `CauldronPage` component state only — nothing new is persisted. The persisted `dead-week:grimoire` shape changes only by the addition of an `addXp` capability on the existing store, not its data shape.

## Architecture

```
App (owns: page, hash sync, focus, game store, toasts)
 └─ AppShell (routes page → content, passes handlers down)
     ├─ Sidebar / SidebarDrawer (NAV_ITEMS; "cauldron" → {page:'cauldron'})
     ├─ TopBar (unchanged, shared chrome)
     ├─ TombstonesPage            (page === 'tombstones')
     ├─ Grimoire content          (page === 'grimoire', includes HauntedCauldron widget)
     └─ CauldronPage              (page === 'cauldron')
         ├─ CauldronHeaderRow (BreakTimer, Hearth SFX toggle, Mana badge, CasperAlchemistBubble)
         ├─ left column
         │   ├─ HeatGauge (Brew Heat Stability panel)
         │   ├─ CauldronScene (SVG animation) + remaining-reagent caption
         │   └─ RuneSlots (3 slots + Purge button)
         ├─ right column
         │   ├─ FormulaPanel (3 tabs)
         │   └─ ReagentPantry (6 cards)
         └─ BrewActionBar (Brew_Action + "Drink & Return to Crypt")
```

`CauldronPage` is only mounted while `page === 'cauldron'`; `AppShell`'s existing `{page === X ? ... : ...}` branching already unmounts non-active page trees, which is how Requirement 8.12 (scene unmounts when not active) is satisfied for free.

## Components and Interfaces

### 1. `PageId` and navigation (`src/types.ts`, `App.tsx`, `AppShell.tsx`, `Sidebar.tsx`)

```ts
// src/types.ts
export type PageId = 'grimoire' | 'tombstones' | 'cauldron';

export interface NavTarget {
  page: PageId;
  sectionId?: 'witching' | 'coven'; // 'cauldron' removed: it is now a page, not a section
}
```

`pageFromHash` in `App.tsx` generalizes to a pure, table-driven function so it is a natural property-test target:

```ts
// src/utils/hashRouting.ts (new)
const HASH_TO_PAGE: Record<string, PageId> = {
  '#/tombstones': 'tombstones',
  '#/cauldron': 'cauldron',
};

/** Any unrecognized hash (including '') resolves to the Grimoire page. */
export function pageFromHash(hash: string): PageId {
  return HASH_TO_PAGE[hash] ?? 'grimoire';
}

export function hashForPage(page: PageId): string {
  if (page === 'tombstones') return '#/tombstones';
  if (page === 'cauldron') return '#/cauldron';
  return '';
}
```

`App.tsx` changes:
- Import `pageFromHash`/`hashForPage` from the new utils module instead of the inline function.
- The hash-sync `useEffect` uses `hashForPage(page)` instead of the two-branch `if`.
- The focus-on-page-change `useEffect` maps `page` to a heading id via a small table: `{ grimoire: 'hero-card-title', tombstones: 'tombstones-page-title', cauldron: 'cauldron-page-title' }`.

`Sidebar.tsx` changes: `NAV_ITEMS`'s `cauldron` entry becomes a page link instead of a Grimoire-section scroll target:

```ts
{ id: 'cauldron', label: 'Haunted Cauldron', target: { page: 'cauldron' } },
```

`AppShell.tsx` changes:
- `activeSection` computation: `page === 'tombstones' ? 'tombstones' : page === 'cauldron' ? 'cauldron' : lastGrimoireSection`. This keeps the Sidebar's `aria-current` on "Haunted Cauldron" while that page is active (Requirement 1.7), without touching the Grimoire-section scroll memory.
- `handleNavigate`: the existing "scroll after mount" logic (`setPendingScroll`) only fires `if (target.page === 'grimoire')`, so navigating to `cauldron` now simply calls `onNavigatePage('cauldron')` — no scroll path runs, matching the new nav target having no `sectionId`.
- `main` content switch grows a third branch: `page === 'cauldron' ? <CauldronPage ... /> : page === 'tombstones' ? ... : ...`.
- The Grimoire branch is untouched, so `HauntedCauldron` keeps rendering on the Grimoire page with its own `id="cauldron"` section anchor — this id no longer collides with any nav target, since the sidebar no longer scrolls to it.

**Updating existing tests:** `App.pageSwitching.test.tsx`'s "a Grimoire section item from Tombstones returns and scrolls to that section" test and `GrimoireShell.test.tsx`'s Sidebar tests assert the old scroll-to-`#cauldron` behavior. Per the requirements, Haunted Cauldron now opens its own page instead of scrolling. These tests are rewritten (not merely patched) as part of this change:
- `App.pageSwitching.test.tsx`: the "scrolls to that section" test is replaced with a test asserting that clicking "Haunted Cauldron" from Tombstones shows the Cauldron_Page heading and sets `#/cauldron`, with no `scrollSpy` call for that interaction.
- `GrimoireShell.test.tsx`: `activeSection="cauldron"` still marks the "Haunted Cauldron" item active (this part is unaffected since it only exercises `Sidebar` directly with a given `activeSection`); the `onNavigate` assertion (`toHaveBeenCalledWith('cauldron')`) is unaffected since `onNavigate` is called with the nav item id, not the target — only `AppShell`'s interpretation of that id changes. No change needed there beyond re-reading `NAV_ITEMS.cauldron.target` in the test file if it asserts the target shape directly (it currently does not).
- A new `App.pageSwitching.test.tsx` (or a new file `App.cauldronPage.test.tsx`) covers Requirement 1's remaining acceptance criteria (direct hash load, hash-change cycling, focus-on-heading, release of previous page).

### 2. Full-height sidebar (`src/styles/sidebar.css`, `src/styles/shell.css`)

Pure CSS; no new components. Key rule changes:

```css
/* sidebar.css */
@media (min-width: 1024px) {
  .sidebar--permanent {
    display: flex;
    position: sticky; /* fixed also satisfies the requirement; sticky keeps it in flow */
    top: 0;
    height: 100vh;
    height: 100dvh; /* dvh wins when supported; plain 100vh stays the fallback */
    flex: none;
    align-self: flex-start; /* required for `position: sticky` to measure from the top of its flex container */
  }
}

.sidebar {
  /* existing properties unchanged */
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto; /* scrollable middle region per Req 2.6 */
}

.sidebar__footer {
  margin-top: auto; /* already present: pins footer to the bottom of the flex column */
  flex: none;       /* new: prevent the footer from being compressed by overflow-y scrolling */
}
```

`.sidebar` already uses `flex-direction: column` with `.sidebar__footer { margin-top: auto }`, and `.sidebar__nav`/user card sit above it — so the "scrollable middle, pinned bottom" structure (Requirement 2.2, 2.3, 2.6) is already correct; the only missing piece is that `.sidebar--permanent` must actually stick/overflow at a fixed height instead of growing with `.app-shell__layout`'s `min-height: 100vh` (which today lets it stretch to content height, not viewport height, when content is short, and scroll away with the page when content is tall).

`.app-shell__body` already has `min-width: 0` and sits next to `.sidebar--permanent` inside a flex row (`.app-shell__layout { display: flex }`), so Requirement 2.4 (content offset) is already satisfied by flexbox — no extra margin needed, since the sidebar is a flex sibling, not a fixed/absolutely-positioned overlay. No change needed there.

The drawer path (`<1024px`, Requirement 2.5) already uses `position: fixed; inset: 0` on `.sidebar-drawer`, so its full-height behavior is already correct and untouched.

### 3. `BreakTimer` (`src/components/BreakTimer.tsx`, `src/hooks/useBreakTimer.ts`)

```ts
// src/utils/formatTimer.ts (new, pure)
/** Formats whole seconds (>= 0) as "MM:SS", zero-padded. */
export function formatTimer(totalSeconds: number): string { ... }
```

```ts
// src/hooks/useBreakTimer.ts (new)
export interface UseBreakTimerOptions {
  initialSeconds?: number; // default 300
  onComplete?(): void;
}
export interface UseBreakTimerResult {
  seconds: number;
  label: string;        // formatTimer(seconds)
  running: boolean;
  toggle(): void;        // start if paused, pause if running
  reset(): void;          // pause + set to initialSeconds
}
export function useBreakTimer(options?: UseBreakTimerOptions): UseBreakTimerResult { ... }
```

Implementation mirrors `usePomodoro`'s interval pattern: one `setInterval(1000)` while `running`, decremented via `setState`, cleared on pause/unmount/reaching 0; calls `onComplete` exactly once when it reaches 0 and auto-pauses.

```tsx
// src/components/BreakTimer.tsx (new, presentational)
export interface BreakTimerProps {
  label: string;
  running: boolean;
  onToggle(): void;
  onReset(): void;
}
export function BreakTimer({ label, running, onToggle, onReset }: BreakTimerProps) { ... }
```

Renders the "BREAK TIMER" label, the `MM:SS` text, a play/pause button (`aria-label` toggles between "Start break timer"/"Pause break timer" per Requirement 3.7), and a reset button, each `min-height/min-width: var(--touch-target)`.

### 4. Hearth & bubbling sound (`src/hooks/useBubblingSound.ts`)

```ts
// src/hooks/useBubblingSound.ts (new)
export const BUBBLING_SOUND_UNAVAILABLE_MESSAGE = 'Sound is unavailable';
export interface UseBubblingSoundOptions { onError?(message: string): void }
export function useBubblingSound(options?: UseBubblingSoundOptions): {
  enabled: boolean;
  toggle(): void;
}
```

Reuses the exact lifecycle shape of `useAmbientSound` (lazy `AudioContext` creation, `teardown` on disable/unmount, `onError` on failure) but builds a looping noise buffer instead of oscillator partials:

```ts
function buildBubblingGraph(): BubblingGraph {
  const Ctor = getAudioContextCtor(); // shared helper, extracted from useAmbientSound
  if (!Ctor) throw new Error('AudioContext unavailable');
  const ctx = new Ctor();
  const bufferSize = 2 * ctx.sampleRate;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1; // white noise
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const bandpass = ctx.createBiquadFilter(); // shapes noise into a "bubbling" timbre
  bandpass.type = 'bandpass';
  bandpass.frequency.value = 500;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 1);
  noise.connect(bandpass).connect(gain).connect(ctx.destination);
  noise.start();
  return { ctx, sources: [noise] };
}
```

The `getAudioContextCtor` and `teardown`-style helpers are extracted from `useAmbientSound.ts` into a small shared module `src/hooks/audioContext.ts` so both hooks reuse them without duplication (small refactor, no behavior change to `useAmbientSound`).

The toggle chip is a new small component `HearthSfxToggle` co-located inside `CauldronPage.tsx` (not large enough to warrant its own file), styled like the existing `sidebar__switch`/toast patterns, `aria-pressed`, operable via Enter/Space (native `<button>` already gives this for free), `min-height/min-width: 44px`.

### 5. Pure domain helpers (`src/utils/cauldron.ts`, new)

All Stability, Rune_Slot, Pantry, Formula, and Mana/Rank logic is pure and framework-free, so it is independently unit- and property-testable and reused by `CauldronPage` and its sub-components.

```ts
// src/utils/cauldron.ts

export type StabilityLabel = 'OPTIMAL' | 'STABLE' | 'UNSTABLE' | 'BOILING OVER';

/** Integer 0-100 -> label per Requirement 7.4's fixed bands. */
export function stabilityLabel(stability: number): StabilityLabel { ... }

/** Clamps to an integer in [0, 100]. Non-finite input clamps to 0. */
export function clampStability(value: number): number { ... }

/** One decay tick: max(0, stability - 1), via clampStability. */
export function decayStability(stability: number): number {
  return clampStability(stability - 1);
}

/** One stir: min(100, stability + 5), via clampStability. */
export function stirStability(stability: number): number {
  return clampStability(stability + 5);
}

/** "74% Optimal" style status text. */
export function stabilityBadgeText(stability: number): string { ... }

export type HeatTone = 'cool' | 'amber' | 'red';

/** Stability band -> scene heat tone (Requirement 8.6). */
export function heatToneFor(stability: number): HeatTone { ... }

/** Scene intensity multiplier (flame height / bubble rate / splash amount), Requirement 8.7. */
export function sceneIntensityFor(stability: number): number { ... }

/** "Cauldron simmering, heat 74%" text alternative, Requirement 8.10. */
export function sceneCaption(stability: number): string { ... }

/** "Simmering: Needs 2 Catalyst Reagents" / singular / ready message, Requirement 9.1-9.4. */
export function remainingCaption(emptySlotCount: number): string { ... }

// ---- Rune slots ----

export type RuneSlotValue = string | null; // Reagent id, or empty

/** Places `reagentId` into the lowest-index null slot; returns the same array if none free. */
export function addReagentToSlots(
  slots: readonly RuneSlotValue[],
  reagentId: string,
): RuneSlotValue[] { ... }

export function removeFromSlot(
  slots: readonly RuneSlotValue[],
  index: number,
): RuneSlotValue[] { ... }

export function purgeSlots(slots: readonly RuneSlotValue[]): RuneSlotValue[] {
  return slots.map(() => null);
}

export function canPurge(slots: readonly RuneSlotValue[]): boolean {
  return slots.some((s) => s !== null);
}

/** Units of `reagentId` already committed to slots. */
export function slotsUsing(slots: readonly RuneSlotValue[], reagentId: string): number { ... }

/** totalStock minus units already in slots; never negative. */
export function availableStock(
  totalStock: number,
  slots: readonly RuneSlotValue[],
  reagentId: string,
): number { ... }

/** True iff `reagentId` can be added: a free slot exists AND availableStock > 0. */
export function canAddReagent(
  totalStock: number,
  slots: readonly RuneSlotValue[],
  reagentId: string,
): boolean { ... }

// ---- Mana / rank ----

/** Pure, documented formula: mana = xp + brewsDrunk * MANA_PER_BREW (see constant below). */
export function manaFor(xp: number, brewsDrunk: number): number { ... }

export interface Rank {
  number: number;
  title: string;
}

/** Fixed thresholds table; lowest rank for mana 0, strictly increasing afterwards. */
export function rankFor(mana: number): Rank { ... }

// ---- Brewing ----

export interface BrewOutcome {
  ok: boolean;
  reason?: string; // "Fill all 3 rune slots to brew" | "Brew is too unstable. Stir the broth" | "Brew is boiling over. Let it cool"
}

/** Requirement 13.2-13.5 as one total function over (filledCount, stability). */
export function canBrew(filledCount: number, stability: number): BrewOutcome { ... }
```

Reagent catalog and real/demo split (static data, flagged mock per Requirement 12.4):

```ts
// src/utils/reagents.ts (new)
export interface Reagent {
  id: string;
  name: string;
  effect: string;
  kind: 'real' | 'demo';
  ingredientKey?: IngredientKey; // present only for kind: 'real'
}

export const REAGENTS: readonly Reagent[] = [
  { id: 'eyeOfNewt', name: 'Eye of Newt', effect: 'Test comprehension +15 Focus', kind: 'real', ingredientKey: 'eyeOfNewt' },
  { id: 'coldBrew', name: 'Cold Brew Crypt', effect: 'Graveyard eye-opener +25 Alert', kind: 'real', ingredientKey: 'coldBrew' },
  { id: 'pumpkinAsh', name: 'Pumpkin Ember', effect: 'Purges procrastination +20 Cleanse', kind: 'real', ingredientKey: 'pumpkinAsh' },
  // Demo reagents: fixed local stock only, mock data per Requirement 12.4.
  { id: 'spiderSilk', name: 'Spider Silk Yarn', effect: 'Thesis outline logic +10 Caliber', kind: 'demo' },
  { id: 'toadstoolSpore', name: 'Toadstool Spore', effect: 'Anchors formulas +15 Memory', kind: 'demo' },
  { id: 'batWing', name: 'Bat Wing Shavings', effect: 'Midnight cram fuel +30 Stamina', kind: 'demo' },
] as const;

/** Fixed starting stock for demo reagents only; local-only, never persisted. */
export const DEMO_REAGENT_INITIAL_STOCK = 4;
```

Formula catalog (static mock data, Requirement 11.7):

```ts
// src/utils/formulas.ts (new)
export interface Formula {
  id: string;
  tabLabel: string;
  name: string;
  rank: number;
  description: string;
  optimalLine: string;
}

// Mock demo content: formula cards are not derived from any live data source.
export const FORMULAS: readonly Formula[] = [
  { id: 'recall', tabLabel: 'Recall Elixir', name: 'Elixir of Focus Recall', rank: 2,
    description: 'Sharpens memory just long enough to survive an oral exam.',
    optimalLine: 'Optimal: Eye of Newt + Cold Brew + Spores' },
  { id: 'night', tabLabel: 'Night Draught', name: 'Draught of the Long Night', rank: 3,
    description: 'Keeps the brewer alert through the darkest study hours.',
    optimalLine: 'Optimal: Cold Brew + Bat Wing + Pumpkin Ember' },
  { id: 'astral', tabLabel: 'Astral Tonic', name: 'Astral Clarity Tonic', rank: 4,
    description: 'Lets the mind wander the stacks without losing the thread.',
    optimalLine: 'Optimal: Spider Silk + Toadstool Spore + Eye of Newt' },
] as const;
```

### 6. Game store `addXp` (`src/utils/gameStore.ts`, `src/hooks/useGameStore.ts`)

`gameStore.ts` has no generic add-XP transition today (`addPomodoroXp` is a fixed +25 helper). Per Requirement 13.8, a small generic transition is added without touching the persisted shape:

```ts
// src/utils/gameStore.ts (append)
/** Generic XP grant used by any feature that needs an arbitrary, positive amount. */
export function addXp(state: GameState, amount: number): GameState {
  if (amount <= 0) return state;
  return { ...state, xp: state.xp + amount };
}
```

```ts
// src/hooks/useGameStore.ts
// add to UseGameStoreResult:
addXp(amount: number): void;

// implementation, alongside the other commit-wrapped intents:
const addXp = useCallback(
  (amount: number): void => {
    commit((s) => game.addXp(s, amount));
  },
  [commit],
);
```

Brewing itself (consuming ingredients + awarding XP) is a combined transition so the two effects commit atomically through the existing `commit()` wrapper:

```ts
// src/utils/gameStore.ts (append)
export interface BrewRequest {
  /** ingredientKey -> units to consume, one per Real_Reagent slot. */
  consume: Partial<Record<IngredientKey, number>>;
  xpAward: number;
}

export interface BrewResult {
  state: GameState;
  ok: boolean;
  missingIngredientKey?: IngredientKey; // set when ok is false
}

/**
 * Atomically consumes ingredients and awards XP, or does neither.
 * Requirement 13.6, 13.7, 13.10: all-or-nothing, never partially applies a brew.
 */
export function brewPotion(state: GameState, request: BrewRequest): BrewResult {
  for (const [key, units] of Object.entries(request.consume) as [IngredientKey, number][]) {
    if (state.ingredients[key] < units) {
      return { state, ok: false, missingIngredientKey: key };
    }
  }
  const ingredients = { ...state.ingredients };
  for (const [key, units] of Object.entries(request.consume) as [IngredientKey, number][]) {
    ingredients[key] -= units;
  }
  return {
    state: { ...state, ingredients, xp: state.xp + request.xpAward },
    ok: true,
  };
}
```

```ts
// src/hooks/useGameStore.ts
// add to UseGameStoreResult:
brewPotion(request: game.BrewRequest): game.BrewResult;

const brewPotion = useCallback(
  (request: game.BrewRequest): game.BrewResult => {
    let result!: game.BrewResult;
    commit((s) => {
      result = game.brewPotion(s, request);
      return result.state;
    });
    return result;
  },
  [commit],
);
```

This keeps `Ingredients`/`GameState` fields exactly as they are (Requirement 13.8, 16.5) and reuses the existing `commit()` save/XP-gain pipeline, so `onXpGain` (the floating "+150 XP" pop-up) fires automatically, matching the rest of the app's XP feedback.

`brewsDrunk`, `tranceBonusMinutes`, and `markTopicStudied` ingredient grants are untouched (Requirement 13.12) — `drinkCauldron` in the Grimoire widget is a separate transition and is not reused by the Cauldron Page's brew action, since the two represent different actions (grimoire "stir & drink" vs. cauldron-page "brew potion").

### 7. `CauldronPage` (`src/components/CauldronPage.tsx`, new)

```ts
export interface CauldronPageProps {
  ingredients: Ingredients;
  xp: number;
  brewsDrunk: number;
  reducedMotion: boolean;
  onBrew(request: BrewRequest): BrewResult;
  onDemoAction(message: string): void; // reserved, matches TombstonesPage's pattern if needed
  onReturnToGrimoire(): void;
  onToast(message: string, kind: ToastKind): void;
}
```

Owns: `stability` (number, initial 74), `slots` (`RuneSlotValue[3]`, initial `[null, null, null]`), `demoStock` (`Record<demoReagentId, number>`, initial `DEMO_REAGENT_INITIAL_STOCK` each), `activeFormulaId` (initial `'recall'`), plus the `useBreakTimer` and `useBubblingSound` hooks.

Effects:
- Stability decay: one `setInterval(5000)` applying `decayStability`, cleared on unmount (Requirement 7.6, 7.9).
- Focus-on-mount: handled by `App.tsx`'s existing page-change focus effect (section 1), not duplicated here.

Key handlers:
- `handleStir`: `setStability(stirStability)`, plus a `stirKey` counter passed to `CauldronScene` so it can replay its stir/splash animation (`key`-less re-trigger pattern, same idea as `XpPopup`'s `key={popup.id}`).
- `handleAddReagent(reagentId)`: computes current total stock (`ingredients[key]` for real, `demoStock[id]` for demo), guards with `canAddReagent`, then `setSlots(addReagentToSlots(slots, reagentId))`; demo stock is decremented locally only (Requirement 13.11) — real stock is not decremented here, only at brew time, since Pantry stock always reflects `availableStock` (total minus slots-in-use), not a separate reservation ledger.
- `handleRemoveSlot(index)` / `handlePurge()`: `removeFromSlot`/`purgeSlots`.
- `handleBrew()`:
  1. Guard with `canBrew(filledCount, stability).ok`; disabled buttons never fire this, but the guard is kept for defense in depth.
  2. Build a `consume` map from `slots` filtered to `kind: 'real'` reagents, tallying units per `ingredientKey`.
  3. Call `onBrew({ consume, xpAward: 150 })`.
  4. If `ok`: decrement local `demoStock` for any demo reagents in slots, `purgeSlots`, show a success toast ("Brewed! +150 Focus XP.").
  5. If not `ok`: show an error toast naming the reagent from `result.missingIngredientKey` (mapped back to its display name via `REAGENTS`), leave slots and stock untouched (Requirement 13.10).

### 8. `CauldronScene` (`src/components/CauldronScene.tsx`, new)

```ts
export interface CauldronSceneProps {
  stability: number;      // 0-100, drives heat tone + intensity
  stirKey: number;        // increments on each stir; triggers the stir/splash burst
  reducedMotion: boolean;
}
```

Renders inline `<svg aria-hidden="true" className="cauldron-scene" style={{ '--heat-tone': heatToneFor(stability), '--scene-intensity': sceneIntensityFor(stability) }}>` containing:
- `<g class="cauldron-scene__fire">` with 3+ `<path>` flame shapes (`.flame-1/2/3`, staggered `animation-delay`) plus `<circle>` embers and a ground `<ellipse>` glow.
- `<g class="cauldron-scene__pot">` the kettle body/rim.
- `<g class="cauldron-scene__brew">` a clipped brew-surface `<rect>`/`<path>` with several `<circle class="bubble">` elements (staggered delays/radii) that rise and fade — "pop" is the animation's end state.
- `<g class="cauldron-scene__steam">` 2-3 wavy `<path class="steam">` strokes above the rim, plus `<circle class="splash">` droplets.
- `<g class="cauldron-scene__ladle">`: a ladle `<path>` plus crosshair `<g class="crosshair">`; gets an extra `.cauldron-scene__ladle--stir` class for one animation cycle keyed by `stirKey` (via a `useEffect` timeout clearing the class, same pattern as other one-shot CSS animations in this codebase, e.g. `XpPopup`).

CSS (`src/styles/cauldron.css`, extended — this file already exists for `HauntedCauldron`; the scene's rules are added under a `.cauldron-scene` namespace to avoid clashing with the widget's `.cauldron` classes):

```css
.cauldron-scene {
  --flame-color: var(--color-accent-orange);
}
.cauldron-scene[style*="cool"] { --flame-color: var(--color-ritual-purple, #7c5cff); }
/* heat tone is read from the --heat-tone custom property set inline; three value-based
   blocks (cool/amber/red) swap CSS variables consumed by fills/strokes below. */

.cauldron-scene__bubble { animation: bubble-rise 2.4s ease-in infinite; }
.cauldron-scene__bubble:nth-child(2) { animation-delay: 0.6s; }
.cauldron-scene__bubble:nth-child(3) { animation-delay: 1.2s; }
/* ...staggered delays per bubble/flame/ember, scaled by --scene-intensity via
   `animation-duration: calc(2.4s / var(--scene-intensity))` so higher stability
   speeds the whole scene up (Requirement 8.7). */

@keyframes bubble-rise {
  0%   { transform: translateY(0) scale(0.6); opacity: 0; }
  20%  { opacity: 1; }
  90%  { transform: translateY(-28px) scale(1.1); opacity: 1; }
  100% { transform: translateY(-32px) scale(1.4); opacity: 0; } /* "pop" */
}

@keyframes flame-flicker { /* subtle scaleY/skew jitter per layer, different timing each */ }
@keyframes steam-rise   { /* translateY + opacity fade, slower than bubbles */ }
@keyframes ladle-stir   { /* rotate the ladle group a few degrees and back, once */ }
@keyframes ember-glow   { /* opacity pulse on the ground glow ellipse */ }

@media (prefers-reduced-motion: reduce) {
  .cauldron-scene * {
    animation: none !important;
    transition: none !important;
  }
}
```

The `reducedMotion` prop additionally short-circuits the stir re-trigger `useEffect` (no class toggle at all) so no animation class is ever added, belt-and-suspenders with the CSS media query (Requirement 8.8, works the same whether `window.matchMedia` or the React-level `usePrefersReducedMotion` hook reports the preference, since jsdom tests assert against the React-level prop while real browsers get both).

A sibling `<p className="visually-hidden">` (reusing the existing visually-hidden utility class already in `global.css`, if present, else added there) carries `sceneCaption(stability)` as the text alternative (Requirement 8.10), separate from the `aria-hidden` SVG.

### 9. `HeatGauge` (`src/components/HeatGauge.tsx`, new)

```ts
export interface HeatGaugeProps {
  stability: number;
  onStir(): void;
}
```

Renders the "Brew Heat Stability" panel: a `role="progressbar"` div with `aria-valuemin="0" aria-valuemax="100" aria-valuenow={stability} aria-valuetext={\`${stabilityLabel(stability)} ${stability}%\`}`, an inner glowing bar `style={{ width: \`${stability}%\` }}`, the `stabilityBadgeText(stability)` status text (shown visibly, not color-only, per Requirement 7.10), and the "Stir Broth (+5% Stability)" button (44px target) wired to `onStir`.

### 10. `RuneSlots` (`src/components/RuneSlots.tsx`, new)

```ts
export interface RuneSlotsProps {
  slots: readonly RuneSlotValue[]; // length 3
  reagentsById: ReadonlyMap<string, Reagent>;
  onRemove(index: number): void;
  onPurge(): void;
}
```

Renders "Rune I/II/III" slots (labels from a fixed `['Rune I', 'Rune II', 'Rune III']` array), each either empty or showing the reagent name with a remove control whose accessible name is `` `Remove ${reagentName} from ${slotLabel}` ``; the "Purge Slots" button is `disabled={!canPurge(slots)}`.

### 11. `FormulaPanel` (`src/components/FormulaPanel.tsx`, new)

```ts
export interface FormulaPanelProps {
  activeFormulaId: string;
  onSelect(formulaId: string): void;
}
```

Implements the standard WAI-ARIA tabs keyboard pattern (`role="tablist"`/`"tab"`/`"tabpanel"`) using a small pure helper:

```ts
// src/utils/tabNav.ts (new)
/** Modular index move: Left/Right by ±1 with wraparound, Home/End to the bounds. */
export function moveTabIndex(
  current: number,
  key: 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End',
  count: number,
): number { ... }
```

### 12. `ReagentPantry` (`src/components/ReagentPantry.tsx`, new)

```ts
export interface ReagentPantryProps {
  reagents: readonly Reagent[];
  stockById: ReadonlyMap<string, number>; // raw total stock, pre-slot-deduction
  slots: readonly RuneSlotValue[];
  onAdd(reagentId: string): void;
}
```

For each reagent, computes `availableStock(stockById.get(id), slots, id)`, disables the add button when that is `0` or `!canAddReagent(...)` (covers both "out of stock" and "all 3 slots full"), and surfaces the reason text per Requirement 10.5/12.7. Header shows `` `${availableTotal} Available` `` summed via the same per-reagent `availableStock` calls.

### 13. `BrewActionBar` (`src/components/BrewActionBar.tsx`, new)

```ts
export interface BrewActionBarProps {
  filledCount: number;
  stability: number;
  onBrew(): void;
  onReturn(): void;
}
```

Computes `canBrew(filledCount, stability)` and renders the Brew_Action button `disabled={!outcome.ok}` with `aria-describedby` pointing at a reason `<p>` rendered only when disabled (Requirement 13.2); "Drink & Return to Crypt" is a ghost-styled button calling `onReturn`.

### 14. `CasperAlchemistBubble` (`src/components/CasperAlchemistBubble.tsx`, new)

```ts
export interface CasperAlchemistBubbleProps {
  filledCount: number; // 0-3
}
```

`role="status" aria-live="polite"`; text is `filledCount < 3 ? TOSS_MESSAGE : BREW_PROMPT_MESSAGE`, reusing the existing Wisp avatar asset/markup pattern already used elsewhere (e.g. `WispCard`) for visual consistency.

### 15. Mana badge

A small inline block inside `CauldronPage`'s header row (not a separate file — it is a two-line badge, smaller than the threshold that justifies its own component): computes `manaFor(xp, brewsDrunk)` then `rankFor(mana)`, renders `` `${mana} Mana · Rank ${rank.number} ${rank.title}` ``.

## Data Models

```ts
// Local-only CauldronPage state (never persisted):
interface CauldronPageState {
  stability: number;                    // 0-100
  slots: [RuneSlotValue, RuneSlotValue, RuneSlotValue];
  demoStock: Record<string, number>;    // demo reagent id -> remaining units
  activeFormulaId: string;
  stirKey: number;                      // increments to retrigger the stir animation
}
```

```ts
// Extension to src/types.ts
export type PageId = 'grimoire' | 'tombstones' | 'cauldron';
export interface NavTarget {
  page: PageId;
  sectionId?: 'witching' | 'coven';
}
```

```ts
// Extension to src/utils/gameStore.ts (new exports only; existing fields/shape unchanged)
export function addXp(state: GameState, amount: number): GameState;
export interface BrewRequest { consume: Partial<Record<IngredientKey, number>>; xpAward: number }
export interface BrewResult { state: GameState; ok: boolean; missingIngredientKey?: IngredientKey }
export function brewPotion(state: GameState, request: BrewRequest): BrewResult;
```

No changes to `mergeWithDefaults`, `defaultGameState`, `GRIMOIRE_STORAGE_KEY`, or any field of `GameState`/`Ingredients` (Requirement 13.8, 16.5, 16.6).

## Wiring: App → AppShell → CauldronPage

```ts
// App.tsx
const handleBrew = (request: BrewRequest) => game.brewPotion(request);

<AppShell
  ...
  page={page}
  onNavigatePage={setPage}
  onBrew={handleBrew}
  xp={game.state.xp}
  brewsDrunk={game.state.brewsDrunk}
  ingredients={game.state.ingredients}
  reducedMotion={reducedMotion}
/>
```

`AppShell` forwards these straight into `CauldronPage` plus its own `onNavigatePage={() => onNavigatePage('grimoire')}` for the "Drink & Return to Crypt" button and `showToast`-backed `onToast`. `useGameStore`'s `onXpGain` callback (already wired in `App.tsx` to show the floating `+amount XP` pop-up) fires automatically for the brew's 150 XP because `brewPotion`/`addXp` both go through the shared `commit()` path — no bespoke XP pop-up code is needed in `CauldronPage`.

## Error Handling

- **Web Audio unavailable/throws** (`useBubblingSound`): caught inside the hook (mirrors `useAmbientSound`), toggle forced back to off, `onError` called once with `BUBBLING_SOUND_UNAVAILABLE_MESSAGE`, surfaced as a Toast by `CauldronPage` (Requirement 4.4).
- **Insufficient stock at brew time** (`brewPotion`): pure function returns `{ ok: false, missingIngredientKey }` instead of throwing; `CauldronPage` turns this into a Toast naming the reagent and performs no state mutation (slots, stock, and XP all untouched) — guarded additionally by the Brew_Action being disabled whenever `canBrew` says no, so this path is defense-in-depth against a stock change racing between render and click (e.g. another tab's `markTopicStudied` hasn't happened here since there's only one tab, but a future async state change could).
- **`localStorage` save failure**: already handled by `useGameStore`'s existing `onSaveError`; `brewPotion`/`addXp` flow through the same `commit()` path so no new handling is needed.
- **Interval cleanup**: both the Stability decay interval and `useBreakTimer`'s countdown interval are cleared in their effects' cleanup functions; a page navigation away from `cauldron` unmounts `CauldronPage` entirely, which runs these cleanups and also tears down `useBubblingSound`'s audio graph (its own unmount effect), satisfying Requirement 4.5, 7.9, 3.6, 8.12 together.
- **Reduced motion**: `CauldronScene` never applies a one-shot animation class when `reducedMotion` is true, and the CSS media query independently zeroes all `animation`/`transition` properties under `.cauldron-scene`, so the still-frame requirement holds even if a prop is wired incorrectly somewhere.
- **Malformed/negative Stability inputs**: `clampStability` is the single choke point every Stability mutation passes through, so no caller can push the value outside `[0, 100]` or produce a non-integer.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Hash-to-page mapping is total and exact

For any hash string, `pageFromHash` returns `'cauldron'` when the hash is `'#/cauldron'`, `'tombstones'` when it is `'#/tombstones'`, and `'grimoire'` for every other string (including the empty string and unrecognized hashes).

**Validates: Requirements 1.3, 1.4**

### Property 2: Exactly one active sidebar nav item

For any `PageId`/`SectionId` passed as `activeSection` to `Sidebar`, exactly one rendered nav item has `aria-current="page"` and the active class, and it is the item whose id equals `activeSection`.

**Validates: Requirements 1.7**

### Property 3: Timer formatting round-trips

For any integer number of seconds in `[0, 300]`, `formatTimer` produces a string matching `MM:SS` (zero-padded, two-digit minutes and seconds), and parsing that string back to total seconds (`minutes * 60 + seconds`) yields the original input.

**Validates: Requirements 3.1**

### Property 4: Stability clamping is a total, idempotent projection onto [0, 100]

For any finite number, `clampStability` returns an integer in `[0, 100]`; for any integer already in `[0, 100]`, `clampStability` returns it unchanged; and applying `clampStability` twice yields the same result as applying it once.

**Validates: Requirements 7.3**

### Property 5: Stability label bands partition [0, 100] with no gaps or overlaps

For any integer Stability value in `[0, 100]`, `stabilityLabel` returns exactly one of `OPTIMAL`, `STABLE`, `UNSTABLE`, or `BOILING OVER`, consistent with the fixed bands (0-39 UNSTABLE, 40-69 STABLE, 70-85 OPTIMAL, 86-100 BOILING OVER), and every integer in the range maps to exactly one band.

**Validates: Requirements 7.4, 7.5, 7.8, 8.10**

### Property 6: Decay never drops below 0, stir never exceeds 100

For any integer Stability value in `[0, 100]`, `decayStability` returns `max(0, stability - 1)` and `stirStability` returns `min(100, stability + 5)`; for all such values, `decayStability(stability) <= stability <= stirStability(stability)`.

**Validates: Requirements 7.6, 7.7**

### Property 7: Heat tone bands partition [0, 100] and intensity is monotonic

For any integer Stability value in `[0, 100]`, `heatToneFor` returns `'cool'` below 40, `'amber'` from 40 to 85, and `'red'` above 85; and for any two Stability values `a <= b` both in the `'red'` band or both at/below the `'amber'` band's top, `sceneIntensityFor(a) <= sceneIntensityFor(b)`, with every value above 85 producing a strictly greater intensity than every value in `[70, 85]`.

**Validates: Requirements 8.6, 8.7**

### Property 8: Casper's message reflects slot fullness exactly

For any filled Rune_Slot count in `[0, 3]`, the Casper_Bubble shows the "toss reagents" message when the count is less than 3, and the brew prompt when the count equals 3, and never both.

**Validates: Requirements 6.2, 6.3**

### Property 9: Remaining-reagent caption matches count and pluralizes correctly

For any empty-slot count in `[0, 3]`, `remainingCaption` returns the ready-to-brew message when the count is 0, the singular "Reagent" form when the count is 1, and the plural "Reagents" form for 2 or 3, always including the exact count as a digit when the count is nonzero.

**Validates: Requirements 9.1, 9.3, 9.4**

### Property 10: Adding a reagent fills the lowest-index empty slot and leaves others untouched

For any slots array of length 3 with at least one `null` entry and any reagent id, `addReagentToSlots` returns an array identical to the input except the lowest-index `null` entry is replaced by the reagent id; for any slots array with no `null` entry, it returns the input unchanged.

**Validates: Requirements 10.2**

### Property 11: Purge empties every slot and is idempotent

For any slots array of length 3, `purgeSlots` returns `[null, null, null]`, and applying it twice yields the same result as applying it once; `canPurge` returns `true` if and only if at least one slot is non-null.

**Validates: Requirements 10.3, 10.6**

### Property 12: Removing from a slot touches only that index

For any slots array of length 3 and any valid index 0-2, `removeFromSlot` returns an array equal to the input at every index except the given one, which becomes `null`.

**Validates: Requirements 10.4**

### Property 13: Available stock and add-eligibility are consistent

For any non-negative total stock, any slots array, and any reagent id, `availableStock(totalStock, slots, reagentId)` equals `totalStock` minus the number of slots currently holding that reagent id, never negative; and `canAddReagent` returns `true` if and only if `availableStock(...) > 0` and at least one slot is empty.

**Validates: Requirements 10.5, 10.8, 12.5, 12.7**

### Property 14: Selecting a Formula renders only that Formula's own content

For any of the three Formula ids, selecting it displays a card whose name, rank, description, and optimal-reagent line all belong to that same Formula, and none of the other two Formulas' text appears in the panel.

**Validates: Requirements 11.3, 11.4**

### Property 15: Tab navigation wraps correctly in both directions

For any current tab index in `[0, 2]`, `moveTabIndex` with `'ArrowRight'` moves to `(current + 1) mod 3` and with `'ArrowLeft'` moves to `(current - 1 + 3) mod 3`; with `'Home'` it always returns 0 and with `'End'` it always returns 2, regardless of the current index.

**Validates: Requirements 11.5, 11.6**

### Property 16: Changing the Formula selection never changes the Rune_Slots

For any slots array and any sequence of Formula selections, the slots array after the selections is reference-equal in content to the slots array before them.

**Validates: Requirements 11.8**

### Property 17: Brew eligibility matches the documented precedence exactly

For any filled Rune_Slot count in `[0, 3]` and any Stability value in `[0, 100]`, `canBrew` returns enabled only when the count is 3 and Stability is in `[40, 85]`; it returns disabled with "Fill all 3 rune slots to brew" whenever the count is less than 3; otherwise (count is 3) it returns disabled with "Brew is too unstable. Stir the broth" when Stability is below 40, or "Brew is boiling over. Let it cool" when Stability is above 85.

**Validates: Requirements 13.2, 13.3, 13.4, 13.5**

### Property 18: Brewing is all-or-nothing on ingredient stock

For any `GameState` and any `BrewRequest` whose `consume` map's units for every ingredient key are all less than or equal to that ingredient's current stock, `brewPotion` returns `ok: true`, decrements each named ingredient by exactly its requested units, leaves every other `GameState` field unrelated to those two changes unchanged, and increases `xp` by exactly `xpAward`. For any request where at least one ingredient's requested units exceed its current stock, `brewPotion` returns `ok: false` with a `missingIngredientKey` identifying one such ingredient, and returns a state identical to the input (no partial consumption, no XP change).

**Validates: Requirements 13.6, 13.7, 13.10**

### Property 19: Generic XP grants change only `xp`

For any `GameState` and any positive integer amount, `addXp` returns a state whose `xp` equals the original `xp` plus `amount`, with every other field unchanged; for any non-positive amount, `addXp` returns the input state unchanged.

**Validates: Requirements 13.7**

## Testing Strategy

**Unit tests** (example-based, Vitest + Testing Library) cover:
- Fixed-value renders: initial Break_Timer "05:00", initial Stability 74, initial empty Rune_Slots, initial "Recall Elixir" tab content, six Pantry cards' names/effects, action bar texts, Casper_Bubble `aria-live`.
- Specific interaction sequences: play/pause/reset timer, hearth SFX toggle on/off/error path, stir button animation trigger, purge button, slot remove control, brew success toast + slot clearing, brew failure toast naming the missing reagent, "Drink & Return to Crypt" navigation, Grimoire/Tombstones nav regression (existing tests), hash-load-direct-to-`#/cauldron`, focus-to-heading on page change, scene unmount when the page is inactive, reduced-motion still-frame class assertions, demo-reagent stock staying out of `Ingredients`.
- Regression suites kept green as-is: `GrimoireWidgets.test.tsx` (`HauntedCauldron`), `gameStore.test.ts`, and the rewritten `App.pageSwitching.test.tsx` / `GrimoireShell.test.tsx` cases described in the Components section.

**Property-based tests** (`fast-check`, already a dependency) cover every property above, each in its own `*.property.test.ts(x)` file colocated with the function/component it targets (matching the existing convention seen in `aggregateDoom.property.test.ts`, `doomState.property.test.ts`, etc.):
- `src/utils/hashRouting.property.test.ts` — Property 1.
- `src/components/Sidebar.property.test.tsx` — Property 2.
- `src/utils/formatTimer.property.test.ts` — Property 3.
- `src/utils/cauldron.property.test.ts` — Properties 4, 5, 6, 7, 9, 13, 17, split across focused `describe` blocks or sibling files (`stability.property.test.ts`, `pantry.property.test.ts`) if any single file grows unwieldy.
- `src/components/CasperAlchemistBubble.property.test.tsx` — Property 8.
- `src/utils/runeSlots.property.test.ts` — Properties 10, 11, 12.
- `src/components/FormulaPanel.property.test.tsx` — Property 14.
- `src/utils/tabNav.property.test.ts` — Property 15.
- `src/components/CauldronPage.property.test.tsx` (or a smaller integration-style property test driving just the slots/formula state) — Property 16.
- `src/utils/gameStore.property.test.ts` (extending the existing file or a new sibling) — Properties 18, 19.

Each property test runs at least 100 iterations (fast-check default `numRuns` is already 100; left at the default unless a property's generator space is small enough to warrant exhaustive enumeration instead, e.g. Properties 2, 8, 15, 17 where the input domain is small and finite — those may use `fc.constantFrom`/exhaustive loops over the full domain rather than random sampling, which is strictly stronger than 100 random samples).

**Files to create:**
- `src/types.ts` (modify)
- `src/utils/hashRouting.ts`, `src/utils/hashRouting.property.test.ts`
- `src/utils/formatTimer.ts`, `src/utils/formatTimer.property.test.ts`
- `src/utils/cauldron.ts`, `src/utils/cauldron.property.test.ts` (+ sibling property/unit test files as needed)
- `src/utils/reagents.ts`
- `src/utils/formulas.ts`
- `src/utils/tabNav.ts`, `src/utils/tabNav.property.test.ts`
- `src/utils/runeSlots.property.test.ts` (functions live in `cauldron.ts`; split test file for readability)
- `src/utils/gameStore.ts` (modify: `addXp`, `BrewRequest`, `BrewResult`, `brewPotion`)
- `src/utils/gameStore.property.test.ts` or extend existing `gameStore.test.ts`
- `src/hooks/audioContext.ts` (extracted shared helper), modify `src/hooks/useAmbientSound.ts` to use it
- `src/hooks/useBreakTimer.ts`, `src/hooks/useBreakTimer.test.ts`
- `src/hooks/useBubblingSound.ts`, `src/hooks/useBubblingSound.test.ts`
- `src/hooks/useGameStore.ts` (modify: expose `addXp`, `brewPotion`)
- `src/components/CauldronPage.tsx`, `src/components/CauldronPage.test.tsx`
- `src/components/CauldronScene.tsx`, `src/components/CauldronScene.test.tsx`
- `src/components/HeatGauge.tsx`, `src/components/HeatGauge.test.tsx`
- `src/components/RuneSlots.tsx`, `src/components/RuneSlots.test.tsx`
- `src/components/FormulaPanel.tsx`, `src/components/FormulaPanel.test.tsx`, `src/components/FormulaPanel.property.test.tsx`
- `src/components/ReagentPantry.tsx`, `src/components/ReagentPantry.test.tsx`
- `src/components/BrewActionBar.tsx`, `src/components/BrewActionBar.test.tsx`
- `src/components/BreakTimer.tsx`, `src/components/BreakTimer.test.tsx`
- `src/components/CasperAlchemistBubble.tsx`, `src/components/CasperAlchemistBubble.test.tsx`, `src/components/CasperAlchemistBubble.property.test.tsx`
- `src/styles/cauldronPage.css` (new stylesheet for page layout/panels, separate from the existing `cauldron.css` which stays owned by `HauntedCauldron`)
- `src/styles/sidebar.css` (modify), `src/styles/shell.css` (modify, if the content-offset review above turns up a gap during implementation)
- `src/App.tsx` (modify), `src/App.pageSwitching.test.tsx` (modify/extend), `src/App.cauldronPage.test.tsx` (new)
- `src/components/AppShell.tsx` (modify)
- `src/components/Sidebar.tsx` (modify)
- `src/components/GrimoireShell.test.tsx` (review/modify if it asserts the old `cauldron` nav target shape)
