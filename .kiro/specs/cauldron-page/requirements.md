# Requirements Document

## Introduction

The Cauldron Page is the third top-level page of Dead Week, reached from the "Haunted Cauldron" sidebar item. It is a close copy of the supplied reference screenshot: a brewing workbench with a break timer, a brew heat stability gauge, a live animated cauldron scene, three reagent slots, a formula selector, a reagent pantry, and an action bar for brewing a potion. Where no real data exists, the page uses static demo content or local-only behavior, flagged as mock in code comments. The user has explicitly overridden the project rule against features beyond the spec for this page.

This spec also covers two cross-page changes requested by the user: a full-viewport-height sidebar on every page, and a live animated cauldron (fire, boiling brew, steam) instead of a static bowl.

Constraints carried from the project: React, Vite, TypeScript, localStorage only, no backend, no router library, dark spooky theme with an orange accent, design tokens in `src/styles/tokens.css`, Space Grotesk for UI text, gothic display headings, responsive layout, `prefers-reduced-motion` support, keyboard accessibility, text contrast of at least 4.5:1, and touch targets of at least 44px. The persisted `dead-week:grimoire` storage shape is unchanged. The existing Grimoire `HauntedCauldron` widget and its tests keep working.

## Glossary

- **App**: The Dead Week React application.
- **AppShell**: The existing component that renders the top bar, Sidebar, and the active page.
- **Sidebar**: The left navigation panel containing the user card, nav items, the Cursed Surge toggle, the Ambient Audio toggle, and the version label.
- **Cauldron_Page**: The new page component rendered when the active page is `cauldron`.
- **Grimoire_Page**: The existing dashboard page (`grimoire`).
- **PageId**: The type of top-level page identifiers, extended to `'grimoire' | 'tombstones' | 'cauldron'`.
- **Game_Store**: The existing persisted store holding XP, ingredients (`eyeOfNewt`, `coldBrew`, `pumpkinAsh`), `brewsDrunk`, and trance bonus.
- **Page_Heading**: The h1 element with id `cauldron-page-title` and text "Haunted Cauldron".
- **Break_Timer**: The 5-minute countdown shown in the header row, held in local component state.
- **Stability**: The Brew Heat Stability value, an integer from 0 to 100, held in local component state.
- **Stability_Label**: The state name derived from Stability: OPTIMAL, STABLE, UNSTABLE, or BOILING OVER.
- **Cauldron_Scene**: The inline SVG animation of the cauldron, fire, boiling brew, bubbles, and steam.
- **Heat_Tone**: The colour palette of the Cauldron_Scene derived from Stability.
- **Reagent**: One of six pantry items: Eye of Newt, Cold Brew Crypt, Spider Silk Yarn, Pumpkin Ember, Toadstool Spore, Bat Wing Shavings.
- **Real_Reagent**: A Reagent whose stock comes from Game_Store ingredients: Eye of Newt (`eyeOfNewt`), Cold Brew Crypt (`coldBrew`), Pumpkin Ember (`pumpkinAsh`).
- **Demo_Reagent**: A Reagent with fixed, local demo stock: Spider Silk Yarn, Toadstool Spore, Bat Wing Shavings.
- **Rune_Slot**: One of three slots (Rune I, Rune II, Rune III) holding a selected Reagent.
- **Formula**: One of three tabs: Recall Elixir, Night Draught, Astral Tonic.
- **Pantry**: The "Arcane Reagents Pantry" panel with a 2-column grid of Reagent cards.
- **Brew_Action**: The "Brew Potion (+150 Focus XP)" button.
- **Casper_Bubble**: The speech bubble from Casper the Alchemist in the header row.
- **Toast**: The existing transient notification component.
- **Mana**: A local number derived from game state, shown in the "Mana" badge.

## Requirements

### Requirement 1: Cauldron Page Navigation

**User Story:** As a student, I want the Haunted Cauldron nav item to open its own page, so that I can brew in a dedicated workspace.

#### Acceptance Criteria

1. THE App SHALL define PageId as `'grimoire' | 'tombstones' | 'cauldron'`.
2. WHEN the user activates the "Haunted Cauldron" nav item, THE AppShell SHALL display the Cauldron_Page and set the URL hash to `#/cauldron`.
3. WHEN the App loads with the URL hash `#/cauldron`, THE App SHALL display the Cauldron_Page.
4. WHEN the hash changes between `#/cauldron`, `#/tombstones`, and any other value, THE App SHALL display the Cauldron_Page, the Tombstones page, and the Grimoire_Page respectively.
5. WHEN the Cauldron_Page becomes the active page, THE App SHALL move keyboard focus to the Page_Heading.
6. THE Cauldron_Page SHALL render exactly one Page_Heading with id `cauldron-page-title` and text "Haunted Cauldron".
7. WHILE the Cauldron_Page is active, THE Sidebar SHALL mark the "Haunted Cauldron" item as the current page with `aria-current="page"` and active styling.
8. WHEN the user activates the "Witching Hour" or "Coven Study Hub" nav item, THE AppShell SHALL keep the existing behavior of those items.
9. THE Grimoire_Page SHALL continue to render the existing HauntedCauldron widget.
10. WHEN the user activates the "Grimoire" or "Tombstones" nav item while the Cauldron_Page is active, THE AppShell SHALL display the selected page and release the Cauldron_Page.

### Requirement 2: Full-Height Sidebar

**User Story:** As a student, I want the sidebar to span the full screen height, so that the toggles stay reachable while I scroll.

#### Acceptance Criteria

1. WHILE the viewport width is at least 1024px, THE Sidebar SHALL be fixed or sticky and occupy the full viewport height using `100vh` with a `100dvh` override.
2. WHILE the viewport width is at least 1024px, THE Sidebar SHALL place the user card and nav items at the top.
3. WHILE the viewport width is at least 1024px, THE Sidebar SHALL pin the Cursed Surge toggle, the Ambient Audio toggle, and the version label to the bottom, independent of page content scrolling.
4. WHILE the viewport width is at least 1024px, THE AppShell SHALL offset the content area horizontally by the Sidebar width.
5. WHILE the viewport width is below 1024px and the Sidebar drawer is open, THE Sidebar SHALL occupy the full viewport height.
6. IF the viewport height is too small to show all Sidebar content, THEN THE Sidebar SHALL scroll its middle region so that the bottom toggles remain visible.
7. THE Sidebar full-height behavior SHALL apply on the Grimoire_Page, the Tombstones page, and the Cauldron_Page.

### Requirement 3: Break Timer

**User Story:** As a student, I want a break timer in the header row, so that I can time a 5-minute break.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display the Break_Timer in `MM:SS` format, initially "05:00", under the label "BREAK TIMER".
2. WHEN the user activates the play button while the Break_Timer is paused, THE Cauldron_Page SHALL start counting down by one second per second.
3. WHEN the user activates the play button while the Break_Timer is running, THE Cauldron_Page SHALL pause the countdown.
4. WHEN the user activates the reset button, THE Cauldron_Page SHALL pause the Break_Timer and set the display to "05:00".
5. WHEN the Break_Timer reaches "00:00", THE Cauldron_Page SHALL stop the countdown and show a Toast announcing that the break is over.
6. WHEN the Cauldron_Page unmounts, THE Cauldron_Page SHALL clear the Break_Timer interval.
7. THE Cauldron_Page SHALL give the play and reset buttons accessible names and a minimum 44px by 44px touch target, and the play button SHALL expose its state with `aria-label` changes between "Start break timer" and "Pause break timer".

### Requirement 4: Hearth and Bubbling Sound

**User Story:** As a student, I want an optional bubbling sound, so that the cauldron feels alive.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display a "Hearth & Bubbling SFX" toggle chip with `aria-pressed`, initially off.
2. WHEN the user turns the toggle on, THE Cauldron_Page SHALL start a looping bubbling sound generated with Web Audio noise.
3. WHEN the user turns the toggle off, THE Cauldron_Page SHALL stop the sound and release the audio resources.
4. IF the Web Audio API is unavailable or throws an error, THEN THE Cauldron_Page SHALL set the toggle to off and show a Toast stating that sound is unavailable.
5. WHEN the Cauldron_Page unmounts, THE Cauldron_Page SHALL stop the sound and release the audio resources.
6. THE Cauldron_Page SHALL keep the toggle operable with the Enter and Space keys and a minimum 44px touch target.

### Requirement 5: Mana and Potion Rank

**User Story:** As a student, I want to see my mana and a potion rank, so that brewing feels like progression.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display a badge containing the Mana number, the word "Mana", and a rank title such as "Rank 3 Potion Master".
2. THE Cauldron_Page SHALL derive Mana from Game_Store state (XP and `brewsDrunk`) using a documented pure function.
3. THE Cauldron_Page SHALL derive the rank number and rank title from Mana using a documented pure function with fixed thresholds.
4. WHEN Game_Store XP or `brewsDrunk` changes, THE Cauldron_Page SHALL update the Mana badge.
5. WHERE the Game_Store has no XP and no brews, THE Cauldron_Page SHALL display a Mana value of 0 and the lowest rank title.

### Requirement 6: Casper the Alchemist Bubble

**User Story:** As a student, I want Casper the Alchemist to guide me, so that the page has the same personality as the reference.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display the Casper_Bubble with the text "Toss 3 cursed reagents into the pot before the brew boils over!" and a Wisp avatar.
2. WHILE fewer than 3 Rune_Slots are filled, THE Casper_Bubble SHALL show the text defined in criterion 1.
3. WHILE all 3 Rune_Slots are filled, THE Casper_Bubble SHALL show a prompt to brew the potion.
4. THE Casper_Bubble SHALL be announced politely with `role="status"` and `aria-live="polite"`.

### Requirement 7: Brew Heat Stability

**User Story:** As a student, I want a brew heat stability gauge, so that I can keep the potion from boiling over.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display a "Brew Heat Stability" panel with the Stability percentage, the Stability_Label, and a glowing gradient bar whose filled width equals Stability percent.
2. THE Cauldron_Page SHALL initialize Stability to 74.
3. THE Cauldron_Page SHALL clamp Stability to the integer range 0 to 100 inclusive after every change.
4. THE Cauldron_Page SHALL map Stability to a Stability_Label using a pure function: 70 to 85 inclusive is OPTIMAL, 40 to 69 is STABLE, 0 to 39 is UNSTABLE, and 86 to 100 is BOILING OVER.
5. THE Cauldron_Page SHALL display a status badge showing the Stability_Label and the Stability percent with the label word, for example "74% Optimal".
6. WHILE the Cauldron_Page is mounted, THE Cauldron_Page SHALL decrease Stability by 1 point every 5 seconds down to a minimum of 0.
7. WHEN the user activates the "Stir Broth (+5% Stability)" button, THE Cauldron_Page SHALL increase Stability by 5 points, clamped to 100, and animate the ladle.
8. THE Cauldron_Page SHALL expose the gauge with `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow` equal to Stability, and `aria-valuetext` containing the Stability_Label.
9. WHEN the Cauldron_Page unmounts, THE Cauldron_Page SHALL clear the Stability decay interval.
10. THE Cauldron_Page SHALL convey the Stability_Label with text in addition to colour.

### Requirement 8: Live Animated Cauldron Scene

**User Story:** As a student, I want the cauldron to be a live animation, so that the page feels like a real brewing scene.

#### Acceptance Criteria

1. THE Cauldron_Scene SHALL render as inline SVG styled with CSS keyframes, using no raster images and no canvas libraries.
2. THE Cauldron_Scene SHALL animate a fire under the cauldron made of at least three layered, flickering flame shapes, glowing embers, and an orange glow on the ground.
3. THE Cauldron_Scene SHALL animate boiling brew in which bubbles rise and pop at the brew surface.
4. THE Cauldron_Scene SHALL animate steam and boiling splashes rising from the top of the pot.
5. THE Cauldron_Scene SHALL display a stirring ladle and a crosshair target.
6. THE Cauldron_Scene SHALL change Heat_Tone with Stability: a cool violet-green brew below 40, an orange-amber brew from 40 to 85, and a red, intense brew above 85.
7. WHILE Stability is above 85, THE Cauldron_Scene SHALL increase flame height, bubble rate, and splash amount compared with the OPTIMAL range.
8. WHILE the user prefers reduced motion, THE Cauldron_Scene SHALL render a still frame with the flames, bubbles, steam, and embers visible and no CSS animation or transition running.
9. THE Cauldron_Scene SHALL be hidden from assistive technology with `aria-hidden="true"`.
10. THE Cauldron_Page SHALL provide a text alternative of the scene state in the form "Cauldron simmering, heat 74%", where the state word follows the Stability_Label and the percentage equals Stability.
11. WHEN the user stirs the broth, THE Cauldron_Scene SHALL play a ladle stir animation and a brief splash burst.
12. WHEN the Cauldron_Page is not the active page, THE App SHALL unmount the Cauldron_Scene so that no animation runs.

### Requirement 9: Remaining Reagent Caption

**User Story:** As a student, I want to see how many reagents the cauldron still needs, so that I know what to do next.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display a caption below the Cauldron_Scene stating the number of remaining empty Rune_Slots, in the form "Simmering: Needs 3 Catalyst Reagents".
2. WHEN a Rune_Slot is filled or purged, THE Cauldron_Page SHALL update the remaining count in the caption.
3. WHEN the remaining count is 1, THE Cauldron_Page SHALL use the singular form "Reagent".
4. WHEN the remaining count is 0, THE Cauldron_Page SHALL replace the caption with a message that the cauldron is ready to brew.
5. THE Cauldron_Page SHALL announce caption changes politely to assistive technology.

### Requirement 10: Rune Slots

**User Story:** As a student, I want rune slots for my chosen reagents, so that I can see and undo my selection.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display a "SELECTED REAGENT VESSELS" section with three Rune_Slots labelled "Rune I", "Rune II", and "Rune III", initially empty.
2. WHEN the user adds a Reagent, THE Cauldron_Page SHALL place the Reagent in the lowest-numbered empty Rune_Slot and show the Reagent name in that slot.
3. WHEN the user activates the "Purge Slots" button, THE Cauldron_Page SHALL empty all three Rune_Slots.
4. WHEN the user activates the filled-slot remove control of one Rune_Slot, THE Cauldron_Page SHALL empty that Rune_Slot only.
5. IF all three Rune_Slots are filled, THEN THE Cauldron_Page SHALL disable every Pantry add button and present the reason "All 3 rune slots are filled" in accessible text.
6. WHILE all Rune_Slots are empty, THE Cauldron_Page SHALL disable the "Purge Slots" button.
7. THE Cauldron_Page SHALL give every slot control an accessible name that includes the slot label and Reagent name, and a minimum 44px touch target.
8. THE Cauldron_Page SHALL allow the same Reagent to occupy more than one Rune_Slot only while the Pantry stock minus the slots already using that Reagent is greater than 0.

### Requirement 11: Ancient Formula Tabs

**User Story:** As a student, I want to choose an ancient formula, so that I can see what the potion needs.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display an "ANCIENT FORMULA TARGET" panel with a "+150 Focus XP" chip.
2. THE Cauldron_Page SHALL display three tabs named "Recall Elixir", "Night Draught", and "Astral Tonic" using `role="tablist"`, `role="tab"`, and `role="tabpanel"`.
3. THE Cauldron_Page SHALL select "Recall Elixir" initially and display the card "Elixir of Focus Recall (Rank 2)" with a description and the line "Optimal: Eye of Newt + Cold Brew + Spores".
4. WHEN the user selects another tab, THE Cauldron_Page SHALL display that Formula card with its own name, rank, description, and optimal-reagent line.
5. WHEN the user presses the Left Arrow or Right Arrow key while a tab has focus, THE Cauldron_Page SHALL move focus and selection to the previous or next tab, wrapping at the ends.
6. WHEN the user presses the Home or End key while a tab has focus, THE Cauldron_Page SHALL move focus and selection to the first or last tab.
7. THE Cauldron_Page SHALL mark the Formula tab content as mock demo data in a code comment.
8. WHEN the user selects a different Formula, THE Cauldron_Page SHALL keep the current Rune_Slots unchanged.

### Requirement 12: Arcane Reagents Pantry

**User Story:** As a student, I want a pantry of reagents, so that I can pick what goes into the pot.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display an "Arcane Reagents Pantry" panel with a count text "N Available", where N is the total stock of all six Reagents minus the units in filled Rune_Slots.
2. THE Cauldron_Page SHALL display six Reagent cards in a 2-column grid with these names and effects: Eye of Newt "Test comprehension +15 Focus", Cold Brew Crypt "Graveyard eye-opener +25 Alert", Spider Silk Yarn "Thesis outline logic +10 Caliber", Pumpkin Ember "Purges procrastination +20 Cleanse", Toadstool Spore "Anchors formulas +15 Memory", Bat Wing Shavings "Midnight cram fuel +30 Stamina".
3. THE Cauldron_Page SHALL read the stock of each Real_Reagent from the Game_Store ingredients.
4. THE Cauldron_Page SHALL give each Demo_Reagent a fixed local stock, flagged as mock in a code comment.
5. THE Cauldron_Page SHALL display the available stock on each Reagent card.
6. WHEN the user activates a Reagent add (+) button, THE Cauldron_Page SHALL place that Reagent in the next free Rune_Slot.
7. IF the available stock of a Reagent is 0, THEN THE Cauldron_Page SHALL disable that Reagent add button and expose the reason "Out of stock" in accessible text and a visible label.
8. THE Cauldron_Page SHALL give each add button an accessible name in the form "Add Eye of Newt to cauldron" and a minimum 44px touch target.
9. WHEN the Game_Store grants ingredients, THE Cauldron_Page SHALL update the stock of the matching Real_Reagent.
10. WHILE the viewport width is below 360px, THE Cauldron_Page SHALL show the Reagent grid in a single column so that no card overlaps another.

### Requirement 13: Brew Potion Action

**User Story:** As a student, I want to brew a potion for XP, so that my reagents become progress.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display the Brew_Action with the text "Brew Potion (+150 Focus XP)" in the primary orange style.
2. WHILE fewer than 3 Rune_Slots are filled, THE Brew_Action SHALL be disabled and a visible reason "Fill all 3 rune slots to brew" SHALL be associated with the button through `aria-describedby`.
3. WHILE Stability is 40 or higher and at most 100 and the Stability_Label is not BOILING OVER, and all 3 Rune_Slots are filled, THE Brew_Action SHALL be enabled.
4. IF Stability is below 40, THEN THE Brew_Action SHALL be disabled with the visible reason "Brew is too unstable. Stir the broth".
5. IF Stability is above 85, THEN THE Brew_Action SHALL be disabled with the visible reason "Brew is boiling over. Let it cool".
6. WHEN the user activates the enabled Brew_Action, THE Cauldron_Page SHALL consume one unit of each Real_Reagent present in the filled Rune_Slots from the Game_Store ingredients, once per slot.
7. WHEN the user activates the enabled Brew_Action, THE Cauldron_Page SHALL award 150 XP through the Game_Store using a generic add-XP function.
8. IF the Game_Store has no generic add-XP function, THEN THE Game_Store SHALL provide a small `addXp` function without changing the stored data shape or the storage key.
9. WHEN the user activates the enabled Brew_Action, THE Cauldron_Page SHALL show a Toast reporting the XP awarded and empty all three Rune_Slots.
10. IF a Real_Reagent in a filled Rune_Slot has insufficient Game_Store stock when the Brew_Action is activated, THEN THE Cauldron_Page SHALL cancel the brew, award no XP, consume no ingredients, and show a Toast stating which Reagent is missing.
11. THE Cauldron_Page SHALL leave Demo_Reagent stock decrements in local state only.
12. THE Cauldron_Page SHALL keep existing Game_Store behavior for `brewsDrunk`, trance bonus, and `markTopicStudied` ingredient grants unchanged.

### Requirement 14: Action Bar and Return

**User Story:** As a student, I want an action bar with my active buff and a way back, so that I can return to studying.

#### Acceptance Criteria

1. THE Cauldron_Page SHALL display a bottom action bar with the label "CURRENT ALCHEMICAL ENCHANTMENT" and the text "Active Buff: +15% XP retention for next 45 min pomodoro".
2. THE Cauldron_Page SHALL flag the active buff text as mock demo content in a code comment.
3. WHEN the user activates the "Drink & Return to Crypt" button, THE AppShell SHALL display the Grimoire_Page and set the URL hash to an empty value or `#/`.
4. THE Cauldron_Page SHALL render "Drink & Return to Crypt" as a ghost button and the Brew_Action as a large orange button, each with a minimum 44px touch target.
5. WHILE the viewport width is below 640px, THE Cauldron_Page SHALL stack the action bar contents vertically without overlap.

### Requirement 15: Shared Chrome and Quality Bar

**User Story:** As a student, I want the page to match the rest of the app's chrome and quality bar, so that it feels like one product.

#### Acceptance Criteria

1. WHILE the Cauldron_Page is active, THE AppShell SHALL display the same top bar as other pages: "7d Flame Streak", the rank chip "Necromancer VI" with XP bar "1,840 / 2,400 XP", "Organ Chimes & Whispers", icons, and avatar.
2. THE Cauldron_Page SHALL flag any top bar values not computed from the Game_Store as mock in a code comment.
3. THE Cauldron_Page SHALL use colour, spacing, and radius values from `src/styles/tokens.css`, adding new tokens there when needed.
4. THE Cauldron_Page SHALL use Space Grotesk for UI text and the existing gothic display font for headings.
5. THE Cauldron_Page SHALL keep text contrast at or above 4.5:1 against its background.
6. THE Cauldron_Page SHALL give every interactive control a minimum 44px by 44px touch target and a visible focus indicator.
7. THE Cauldron_Page SHALL make every control operable with the keyboard alone.
8. WHILE the viewport width is 320px, THE Cauldron_Page SHALL display all content without horizontal scrolling and without overlapping elements.
9. WHILE the viewport width is below 1024px, THE Cauldron_Page SHALL stack the left brewing panel above the right formula and pantry column.
10. WHILE the viewport width is at least 1024px, THE Cauldron_Page SHALL place the brewing panel on the left and the formula and pantry column on the right.
11. WHILE the user prefers reduced motion, THE Cauldron_Page SHALL disable all CSS animations and transitions on the Cauldron_Page, including the stability bar glow and the ladle.

### Requirement 16: Verification and Regression Safety

**User Story:** As a maintainer, I want the new work verified and the existing work protected, so that nothing regresses.

#### Acceptance Criteria

1. THE App SHALL keep the existing HauntedCauldron widget tests and Game_Store tests passing.
2. THE Cauldron_Page SHALL implement the Stability_Label mapping, Stability clamping and decay, Mana derivation, rank derivation, and Break_Timer formatting as pure functions with unit tests.
3. THE App SHALL include component tests for navigation to `#/cauldron`, the Page_Heading focus, the Rune_Slot add and purge flow, the out-of-stock disabled state, the Brew_Action enabled and disabled reasons, and the brew result on the Game_Store.
4. THE App SHALL include a test confirming the Cauldron_Scene has no running animation under `prefers-reduced-motion` and exposes the text alternative.
5. THE App SHALL leave the `dead-week:grimoire` storage shape and key unchanged.
6. THE Cauldron_Page SHALL keep Stability, Rune_Slots, Formula selection, and Break_Timer in memory only, without writing them to localStorage.
