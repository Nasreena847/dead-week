# Requirements Document

## Introduction

The Tombstones page ("Graveyard of Finals") is a second page of the Dead Week app, reached from the Sidebar. It closely copies a reference screenshot: a page header, an Aggregate Doom Meter, filter tabs with sorting, a responsive grid of rich Tombstone Cards, and a bottom row with the Casper and Crow of Focus cards. Real Subject data drives names, exam dates, topics and Curse_Levels. Where no real data exists (professor, course code, banner hue, flashcard and note counts, Crow of Focus aura), the page shows deterministic demo content derived from a hash of the Subject name. The user explicitly chose this "everything mock" scope and overrides the project rule against features beyond the spec for this page.

This spec builds on the grimoire-dashboard spec (App_Shell, Sidebar, Subject_Card, Toast, useSubjects, Game_Store, curse utilities). The app stays React, Vite and TypeScript with localStorage only, no backend and no router library. Stored Subjects remain unchanged.

## Glossary

- **App**: The Dead Week web application.
- **App_Shell**: The Sidebar, Top_Bar and main content region that frame all pages, as defined in grimoire-dashboard.
- **Sidebar**: The left navigation panel, shown as a Drawer below 1024px width.
- **Top_Bar**: The header showing the streak chip, rank chip with XP bar, ambient chip, icons and avatar.
- **Page**: One of grimoire or tombstones, the main content view selected by the Sidebar.
- **Page_Switcher**: The state-based mechanism that selects the active Page without a router library.
- **Grimoire_Page**: The existing dashboard Page.
- **Tombstones_Page**: The new Page titled "Graveyard of Finals".
- **Page_Heading**: The h1 element of the active Page.
- **Subject**: A stored record with id, name, examDate, topics and curseLevel, as defined in src/types.ts.
- **Topic**: An item of a Subject with a name and a studied flag.
- **Curse_Level**: An integer from 0 to 100 stored on each Subject, shown as "Doom" on the Tombstones_Page.
- **Doom_Percent**: A Curse_Level clamped to the range 0 to 100.
- **Tombstone_Card**: The rich card representing one Subject on the Tombstones_Page.
- **Status_Strip**: The top strip of a Tombstone_Card showing a state label and Doom_Percent, for example "CRITICAL 92% DOOM".
- **Doom_State**: One of Haunted, Restless, Grim_Hazard or Critical, derived from Doom_Percent, that sets the Status_Strip label and color.
- **Demo_Data**: Mock values derived deterministically from a hash of the Subject name: professor, course code, banner hue, flashcard count, note count.
- **Banner**: The illustration area of a Tombstone_Card, a gradient or SVG scene whose hue comes from Demo_Data.
- **Countdown_Chip**: The overlay chip on the Banner, such as "Demise in 48 Hours" or "Death Knell in 3 Days".
- **Next_Rite**: The first Topic of a Subject whose studied flag is false.
- **Doom_Meter**: The Aggregate Doom Meter panel showing the average Doom_Percent and four mini stats.
- **Aggregate_Doom**: The arithmetic mean of Doom_Percent over all Subjects, rounded to the nearest integer.
- **Filter_Tabs**: The row of tabs "All Epitaphs", "Imminent Peril", "Cursed Rites" and "Exorcised", each with a count.
- **Casper_Card**: The "Casper the Finals Ghost" card with the Wisp avatar and advice.
- **Crow_Card**: The "Crow of Focus" card showing "+15% Focus Aura Active".
- **Add_Subject_Drawer**: The existing Drawer used to add a Subject.
- **Toast**: A short, non-blocking status message.
- **Game_Store**: The module that persists gamification state under the localStorage key "dead-week:grimoire".

## Requirements

### Requirement 1: Page navigation

**User Story:** As a student, I want to switch between pages from the Sidebar, so that I can open the Graveyard of Finals without losing the dashboard.

#### Acceptance Criteria

1. THE Sidebar SHALL list the items Grimoire, Tombstones, Haunted Cauldron, Witching Hour and Coven Study Hub, in that order.
2. WHEN the user activates the Tombstones item, THE Page_Switcher SHALL display the Tombstones_Page.
3. WHEN the user activates the Grimoire item, THE Page_Switcher SHALL display the Grimoire_Page.
4. WHEN the user activates the Haunted Cauldron, Witching Hour or Coven Study Hub item, THE Page_Switcher SHALL display the Grimoire_Page and scroll to the Cauldron widget, the hero Witching Hour panel or the Coven_Panel respectively.
5. THE Sidebar SHALL set aria-current="page" on the item that matches the active Page and, after scrolling, on the matching section item.
6. WHEN the active Page changes, THE Page_Switcher SHALL move keyboard focus to the Page_Heading of the new Page.
7. WHEN the active Page changes to the tombstones Page, THE Page_Switcher SHALL set the URL hash to "#/tombstones".
8. WHEN the App loads with the URL hash "#/tombstones", THE Page_Switcher SHALL display the Tombstones_Page.
9. WHEN the Sidebar is shown as a Drawer and the user activates an item, THE Sidebar SHALL close the Drawer.
10. WHEN the user has selected a Page, THE Page_Switcher SHALL keep stored Subjects and Game_Store state unchanged and write no new localStorage key.

### Requirement 2: Page header

**User Story:** As a student, I want a clear page header with two actions, so that I understand the page and can act quickly.

#### Acceptance Criteria

1. THE Tombstones_Page SHALL display the eyebrow "CATACOMB SANCTUM // DEAD WEEK EPOCH" in the orange accent color.
2. THE Tombstones_Page SHALL display the Page_Heading "Graveyard of Finals" in the gothic display font.
3. THE Tombstones_Page SHALL display the subtitle "<N> cursed examinations entombed for this Dead Week. Quell the impending doom threshold before the midnight bells toll.", where N is the number of Subjects.
4. WHEN the user activates the "Toll Death Knell" button, THE Tombstones_Page SHALL play a bell sound and show a Toast.
5. IF the browser blocks or lacks audio playback, THEN THE Tombstones_Page SHALL show the Toast without a sound and continue operation.
6. WHEN the user activates the "+ Carve New Tombstone" button, THE Tombstones_Page SHALL open the Add_Subject_Drawer.
7. WHILE the viewport width is below 640px, THE Tombstones_Page SHALL stack the header buttons below the title with a 44px minimum touch target each.

### Requirement 3: Aggregate Doom Meter

**User Story:** As a student, I want an overall doom reading, so that I can see how threatened I am across all exams.

#### Acceptance Criteria

1. THE Doom_Meter SHALL display the label "Aggregate Doom Meter" and the figure "<Aggregate_Doom>% DOOM".
2. WHILE Aggregate_Doom is 80 or higher, THE Doom_Meter SHALL display a red "IMMINENT PERIL" badge.
3. WHILE Aggregate_Doom is below 80, THE Doom_Meter SHALL display a badge labeled "STIRRING" in a non-red color.
4. THE Doom_Meter SHALL display a glowing gradient bar whose filled width equals Aggregate_Doom percent of the bar width.
5. THE Doom_Meter SHALL display the captions "Spectral Serenity (0%)", "Critical Mass Reached (80%+)" and "Total Cataclysm (100%)" along the bar.
6. THE Doom_Meter SHALL display the mini stat "First R.I.P." with the whole hours until the nearest future examDate, shown as "<H>h".
7. THE Doom_Meter SHALL display the mini stat "Rites Unfinished" with the count of Topics whose studied flag is false across all Subjects.
8. THE Doom_Meter SHALL display the mini stat "Survival Odds" with the value 100 minus Aggregate_Doom, shown as "<V>%".
9. THE Doom_Meter SHALL display a fourth mini stat "Subjects Entombed" with the number of Subjects.
10. IF no Subject has a future examDate, THEN THE Doom_Meter SHALL display "—" as the "First R.I.P." value.
11. IF there are no Subjects, THEN THE Doom_Meter SHALL display "0% DOOM" and "100%" Survival Odds.
12. THE Doom_Meter SHALL expose the bar as role="progressbar" with aria-valuemin 0, aria-valuemax 100 and aria-valuenow equal to Aggregate_Doom.

### Requirement 4: Filtering and sorting

**User Story:** As a student, I want to filter and sort tombstones, so that I can focus on the most urgent ones.

#### Acceptance Criteria

1. THE Filter_Tabs SHALL display the tabs "All Epitaphs", "Imminent Peril", "Cursed Rites" and "Exorcised", each followed by its Subject count in parentheses.
2. THE Filter_Tabs SHALL count "Imminent Peril" as Subjects with Doom_Percent 80 or higher, "Cursed Rites" as Subjects with Doom_Percent from 1 to 79, and "Exorcised" as Subjects with Doom_Percent 0.
3. WHEN the user activates a tab, THE Tombstones_Page SHALL show only the Tombstone_Cards that match that tab and mark the tab with aria-selected="true".
4. THE Filter_Tabs SHALL support arrow-key navigation between tabs and expose role="tablist" and role="tab".
5. THE Tombstones_Page SHALL display the sort label "Sorted by Death Date Proximity" and order the Tombstone_Cards by examDate ascending, with past examDates after future ones.
6. IF the selected tab matches no Subject, THEN THE Tombstones_Page SHALL display a themed empty message naming the tab.
7. IF there are no Subjects, THEN THE Tombstones_Page SHALL display an empty state with a "Carve New Tombstone" button that opens the Add_Subject_Drawer.

### Requirement 5: Tombstone cards

**User Story:** As a student, I want rich tombstone cards, so that each exam's threat and next step are visible at a glance.

#### Acceptance Criteria

1. THE Tombstones_Page SHALL render one Tombstone_Card per matching Subject in a grid of 4 columns at viewport widths of 1280px or more, 2 columns from 640px to 1279px and 1 column below 640px.
2. THE Tombstone_Card SHALL display a Status_Strip with the Doom_State label and "<Doom_Percent>% DOOM", colored by Doom_State.
3. THE Tombstone_Card SHALL derive Doom_State from Doom_Percent as Haunted below 50, Restless from 50 to 69, Grim_Hazard from 70 to 84 and Critical from 85 to 100.
4. THE Tombstone_Card SHALL display a circular icon, the Subject name in the gothic display font, and the subtitle "<course code> // <professor>" from Demo_Data.
5. THE Tombstone_Card SHALL display a Banner with a hue from Demo_Data and a Countdown_Chip.
6. WHILE the examDate is less than 72 hours away, THE Countdown_Chip SHALL read "Demise in <H> Hours".
7. WHILE the examDate is 72 hours or more away, THE Countdown_Chip SHALL read "Death Knell in <D> Days", where D is the whole days remaining.
8. IF the examDate is in the past, THEN THE Countdown_Chip SHALL read "Already Entombed".
9. THE Tombstone_Card SHALL display a topic progress row with the studied and total Topic counts and a progress bar whose fill equals studied divided by total.
10. THE Tombstone_Card SHALL display a "NEXT CRUCIAL RITE" box with the Next_Rite name and a "+XP" chip showing the XP awarded for studying a Topic.
11. IF a Subject has no unstudied Topic, THEN THE Tombstone_Card SHALL display "All rites performed" in the "NEXT CRUCIAL RITE" box and disable the primary action button.
12. WHEN the user activates the primary action button, THE Tombstone_Card SHALL mark the Next_Rite as studied through the existing Subject and Game_Store logic.
13. THE Tombstone_Card SHALL display two footer mini buttons labeled with Demo_Data counts, such as "Hex Cards (32)" and "Grimoire Notes (14)".
14. WHEN the user activates a footer mini button, THE Tombstone_Card SHALL show a Toast stating the feature is a demo.
15. WHEN a Subject name exceeds the card width, THE Tombstone_Card SHALL wrap the name onto additional lines without overlapping adjacent elements.
16. THE Tombstone_Card SHALL give every interactive element a minimum touch target of 44px by 44px.

### Requirement 6: Deterministic demo data

**User Story:** As a student, I want deterministic demo content, so that the mock details stay stable between visits.

#### Acceptance Criteria

1. THE App SHALL derive the professor, course code, Banner hue, flashcard count and note count of a Subject only from a hash of the Subject name.
2. WHEN the same Subject name is hashed twice, THE App SHALL return identical Demo_Data.
3. THE App SHALL keep the flashcard count and note count each within 1 to 99.
4. THE App SHALL keep the Banner hue within 0 to 359 degrees.
5. THE App SHALL mark every Demo_Data function and constant with a code comment stating the content is demo data.
6. THE App SHALL leave stored Subjects unchanged and write no Demo_Data to localStorage.

### Requirement 7: Casper and Crow cards

**User Story:** As a student, I want Casper and the Crow on this page, so that the page feels alive and gives me advice.

#### Acceptance Criteria

1. THE Casper_Card SHALL display the title "Casper the Finals Ghost", the Wisp avatar and a "Spiritual Guide" tag.
2. THE Casper_Card SHALL display quoted advice that names a real Subject, chosen from the Subject with the highest Doom_Percent.
3. WHEN the user activates the "Consult Casper" button, THE Casper_Card SHALL show the next advice in a fixed cycle of at least 3 messages.
4. IF there are no Subjects, THEN THE Casper_Card SHALL display advice inviting the user to carve a first tombstone.
5. THE Crow_Card SHALL display the title "Crow of Focus", the text "+15% Focus Aura Active" and an icon button.
6. WHEN the user activates the Crow_Card icon button, THE Crow_Card SHALL show a Toast stating the feature is a demo.
7. THE Casper_Card advice region SHALL use aria-live="polite" so that changed advice is announced.

### Requirement 8: Shell consistency

**User Story:** As a student, I want the shell to match the reference on this page, so that navigation and status look consistent.

#### Acceptance Criteria

1. WHILE the Tombstones_Page is active, THE Top_Bar SHALL display the streak chip, the rank chip with XP bar, the ambient chip "Organ Chimes & Whispers", the icons and the avatar, with values read from the Game_Store.
2. THE Sidebar SHALL display a user card with the name "Casper", the title "Spectral Scholar" and the level read from the Game_Store.
3. THE Sidebar SHALL display a Cursed Surge toggle with a "+25% XP" pill and an Ambient Audio toggle.
4. WHEN the user changes the Cursed Surge or Ambient Audio toggle, THE Sidebar SHALL apply the same behavior as on the Grimoire_Page.

### Requirement 9: Accessibility and responsiveness

**User Story:** As a student on any device, I want the page to be accessible and comfortable, so that I can use it by keyboard, on a phone and with reduced motion.

#### Acceptance Criteria

1. THE Tombstones_Page SHALL use the colors and spacing from src/styles/tokens.css, the Space Grotesk font for UI text and the gothic display font for headings.
2. THE Tombstones_Page SHALL provide a text contrast ratio of at least 4.5:1 against its background for all text.
3. THE Tombstones_Page SHALL make every interactive element reachable and operable by keyboard with a visible focus indicator.
4. WHILE the user prefers reduced motion, THE Tombstones_Page SHALL disable the glow pulse, Banner animation and bar fill transitions.
5. WHILE the viewport width is 320px or more, THE Tombstones_Page SHALL show all text without horizontal page scrolling or overlapping elements.
6. THE Tombstones_Page SHALL clamp every displayed Curse_Level to Doom_Percent between 0 and 100.
7. THE Tombstones_Page SHALL show each Doom_Percent as text in addition to color so that state is not conveyed by color alone.
