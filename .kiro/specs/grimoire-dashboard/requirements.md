# Requirements Document

## Introduction

The Grimoire Dashboard replaces the dashboard layout of the earlier product-redesign-grave-ledger spec with a "Dead Week - Finals Grimoire" app shell: a left sidebar, a top bar, a hero card, a "Subjects of the Crypt" grid, a right column of widgets (Haunted Cauldron, Arcane Feats, Coven Live Ghosts), a Ritual Checklist, and a Wisp tip card. The Intro, SubjectModal logic, curse-level utilities, tombstone state effects, Wisp mascot and AtmosphereLayer from earlier specs stay reusable. The app uses React, Vite and TypeScript, stores data only in localStorage, and has no backend.

The user explicitly overrides the project rule "do not add features beyond the spec" for this spec. Scope is the full screenshot UI, using mock data where real data does not exist. Stored subjects are preserved unchanged. Gamification state (XP, streak, feats, cauldron) lives under a separate localStorage key and never modifies subject data.

Out of scope: backend, real multiplayer, accounts.

## Glossary

- **Dashboard**: The Grimoire page rendered after the Intro completes.
- **App_Shell**: The Sidebar, Top_Bar and main content region that frame all pages.
- **Sidebar**: The left navigation panel, shown as a Drawer below 1024px width.
- **Drawer**: A slide-in panel with a focus trap, used for the mobile Sidebar and the Add_Subject_Drawer.
- **Top_Bar**: The header showing the streak chip, level chip, XP bar, notification and sound icons, and avatar.
- **Hero_Card**: The greeting card with the Witching Hour and Soul Power panels and action buttons.
- **Subject**: A stored record with id, name, examDate, topics and curseLevel, as defined in src/types.ts.
- **Subject_Card**: The tombstone-style card representing one Subject.
- **Subject_Code**: A label derived from the Subject name for display as "R.I.P. <SUBJECT CODE>", being the first 3 letters uppercased plus the first number in the name if present.
- **Curse_Level**: An integer from 0 to 100 stored on each Subject.
- **Doom_Severity**: The display of a Subject's Curse_Level as a bar and percentage.
- **Tombstone_State**: One of calm, flickering, cracked or haunted, as returned by getTombstoneState.
- **Ritual**: A Topic of any Subject, shown in the Ritual_Checklist.
- **Ritual_Checklist**: The panel listing all Rituals across all Subjects.
- **Nearest_Exam_Subject**: The Subject with the earliest examDate that is not in the past.
- **Game_Store**: The module that holds and persists gamification state under the localStorage key "dead-week:grimoire".
- **XP**: Experience points tracked in the Game_Store.
- **Level**: An integer derived from total XP, with a rank title per level.
- **Streak**: The count of consecutive local calendar days on which at least one Topic was marked studied.
- **Cursed_Surge**: A toggle that multiplies XP gains by 1.25 when on.
- **Cauldron**: The Haunted Cauldron widget.
- **Ingredient**: One of Eye of Newt, Cold Brew or Pumpkin Ash, tracked as an integer count.
- **Trance_Bonus**: A local time bonus of 10 minutes granted by drinking a brew.
- **Feat**: An achievement with a progress value, shown in the Arcane Feats widget.
- **Coven_Panel**: The Coven Live Ghosts widget, which displays static demo data.
- **Wisp_Card**: The "Casper Whispers" card showing a rotating study tip.
- **Ambient_Sound**: The optional organ drone generated with the Web Audio API.
- **Ghost_Light_Mode**: A toggle that changes the AtmosphereLayer brightness.
- **Toast**: A short, non-blocking status message.

## Requirements

### Requirement 1: App shell and navigation

**User Story:** As a student, I want a sidebar and top bar around the dashboard, so that I can navigate and see my progress at a glance.

#### Acceptance Criteria

1. THE Sidebar SHALL display the logo badge with the text "Dead Week" and "FINALS GRIMOIRE".
2. THE Sidebar SHALL display a user card with an avatar, the name "Casper", the text "Lv. <Level>" and a short quote.
3. THE Sidebar SHALL display the navigation items Grimoire, Tombstones, Haunted Cauldron, Arcane Feats and Coven Study Hub, with the active item styled as an orange pill.
4. WHEN a navigation item is activated, THE App_Shell SHALL scroll the matching Dashboard section into view and mark that item active.
5. THE Sidebar SHALL display a "Cursed Surge +25% XP" toggle and the text "Dead Week v2.4" with a help icon at the bottom.
6. WHILE the viewport width is below 1024px, THE App_Shell SHALL hide the Sidebar and show a burger button that opens the Sidebar as a Drawer.
7. WHILE the Sidebar Drawer is open, THE Drawer SHALL trap keyboard focus, close on the Escape key, and return focus to the burger button on close.
8. THE Top_Bar SHALL display a chip "<Streak> Day Curse Streak", a level title chip, an XP bar with the text "<current> / <required> XP", a notification icon, a sound icon and an avatar.
9. WHEN the sound icon in the Top_Bar is activated, THE App_Shell SHALL toggle Ambient_Sound.

### Requirement 2: Intro and legacy removal

**User Story:** As a student, I want the Intro to play before the new dashboard, so that the spooky entrance is kept.

#### Acceptance Criteria

1. WHEN the app loads, THE App SHALL play the existing skippable Intro before showing the Dashboard.
2. WHEN the Intro completes or is skipped, THE App SHALL render the Dashboard inside the App_Shell.
3. THE Dashboard SHALL NOT render the old inline add-subject form.
4. THE Dashboard SHALL NOT render the old ghost background.

### Requirement 3: Hero card

**User Story:** As a student, I want a hero card with my rank, countdown and quick actions, so that I know how long I have and can start studying.

#### Acceptance Criteria

1. THE Hero_Card SHALL display the greeting "Spooky studying, Casper" with a rank badge showing the current rank title.
2. THE Hero_Card SHALL display a subtitle stating "Candle flame unquenched for <Streak> nights".
3. WHILE Cursed_Surge is on, THE Hero_Card SHALL display "+25% XP Grim Bonus Active" in the subtitle.
4. THE Hero_Card SHALL display a "Witching Hour" panel with the whole days and the whole hours remaining until the examDate of the Nearest_Exam_Subject, as "<N> Days" and "<H> hrs till Doom".
5. IF no Subject has an examDate that is not in the past, THEN THE Hero_Card SHALL display "No doom foretold" in the Witching Hour panel.
6. THE Hero_Card SHALL display a "Soul Power XP" panel with the XP in the current level, the XP required for the level, the integer percentage, and the rank title.
7. WHEN the "Claim Rite (+50 XP)" button is activated and the daily rite has not been claimed on the current local date, THE Game_Store SHALL add 50 XP and record the claim date.
8. WHILE the daily rite has been claimed on the current local date, THE Hero_Card SHALL disable the "Claim Rite (+50 XP)" button.
9. THE Hero_Card SHALL display the decorative line "Crypt Temperature: 54F (Optimal for Memory Retention)".

### Requirement 4: Pomodoro, Ambient Sound and Ghost Light Mode

**User Story:** As a student, I want a study timer and mood controls, so that I can focus in a spooky atmosphere.

#### Acceptance Criteria

1. WHEN "Ignite Graveyard Pomodoro (25m)" is activated, THE Hero_Card SHALL start a 25-minute countdown displayed as mm:ss.
2. WHILE the Pomodoro countdown runs, THE Hero_Card SHALL offer a control to stop the countdown.
3. WHEN the Pomodoro countdown reaches zero, THE Game_Store SHALL add 25 XP and THE Dashboard SHALL show a Toast announcing completion.
4. WHEN a Trance_Bonus is active, THE Hero_Card SHALL add the bonus minutes to the next Pomodoro countdown and then clear the bonus.
5. THE Ambient_Sound SHALL be off when the app loads.
6. WHEN "Crypt Organ & Chimes" is activated, THE App SHALL toggle Ambient_Sound and reflect the state with an aria-pressed attribute.
7. IF the Web Audio API is unavailable or fails to start, THEN THE App SHALL keep Ambient_Sound off and show a Toast stating that sound is unavailable.
8. WHEN Ambient_Sound is turned off or the Dashboard unmounts, THE App SHALL stop all audio nodes.
9. WHEN "Ghost Light Mode" is toggled on, THE AtmosphereLayer SHALL render in a brighter state, and WHEN toggled off, in its default dimmer state.
10. THE Ghost Light Mode button SHALL reflect its state with an aria-pressed attribute.

### Requirement 5: Subjects of the Crypt

**User Story:** As a student, I want to see all my subjects as tombstone cards, so that I can judge which exam is most dangerous.

#### Acceptance Criteria

1. THE Dashboard SHALL display a "Subjects of the Crypt" section header with the text "<N> final examinations entombed. Quell the doom threshold before the bells toll."
2. THE Dashboard SHALL display one Subject_Card per stored Subject in a grid of 2 columns at 768px width and above, and 1 column below 768px.
3. THE Subject_Card SHALL display the label "R.I.P. <Subject_Code>", an icon, the Subject name in the gothic display font, and a subtitle showing the topic count.
4. THE Subject_Card SHALL display an exam date chip formatted from the Subject examDate.
5. THE Subject_Card SHALL display "<studied>/<total> Rites" for the Topic progress.
6. THE Subject_Card SHALL display a "DOOM SEVERITY" bar and percentage equal to the stored Curse_Level, with the bar color determined by Tombstone_State.
7. WHEN the Curse_Level is greater than 75, THE Subject_Card SHALL display a "CRITICAL" badge.
8. THE Subject_Card SHALL display "Next: <name>" with the name of the first Topic that is not studied, and a flame action that opens the Subject details.
9. IF every Topic of a Subject is studied, THEN THE Subject_Card SHALL display "Next: All rites performed".
10. THE Subject_Card SHALL apply the existing Tombstone_State effects of glow, flicker, cracks and aura.
11. WHEN the delete action on a Subject_Card is activated, THE Dashboard SHALL ask for confirmation and remove the Subject only after the user confirms.
12. WHEN a Subject_Card is opened, THE Dashboard SHALL allow adding, removing and toggling Topics using the existing SubjectModal logic.
13. IF no Subjects are stored, THEN THE Dashboard SHALL display the existing empty state with a prompt to carve a tombstone.

### Requirement 6: Add-subject drawer

**User Story:** As a student, I want to add a subject from a slide-in drawer, so that I can create tombstones without leaving the dashboard.

#### Acceptance Criteria

1. WHEN "+ Carve New Tombstone" is activated, THE Dashboard SHALL open the Add_Subject_Drawer sliding in from the right.
2. THE Add_Subject_Drawer SHALL provide fields for the Subject name, the exam date and Topics entered as chips, using the existing validation rules.
3. WHILE the Add_Subject_Drawer is open, THE Drawer SHALL trap keyboard focus, close on the Escape key, and return focus to the trigger button on close.
4. IF the Subject name is empty or the exam date is missing, THEN THE Add_Subject_Drawer SHALL show an inline error message and keep the Subject unsaved.
5. WHEN the form is submitted with valid values, THE Add_Subject_Drawer SHALL create the Subject through useSubjects, close, and show a Toast confirming the new tombstone.
6. THE Add_Subject_Drawer SHALL NOT include professor or location fields.

### Requirement 7: Haunted Cauldron

**User Story:** As a student, I want to brew potions from ingredients earned by studying, so that I get rewards for breaks.

#### Acceptance Criteria

1. THE Cauldron SHALL display the active concoction "Elixir of Focus +15% retention" and the counts of Eye of Newt, Cold Brew and Pumpkin Ash.
2. WHEN a Topic is marked as studied, THE Game_Store SHALL add 1 Ingredient chosen in rotation among Eye of Newt, Cold Brew and Pumpkin Ash.
3. WHEN "Stir Cauldron & Drink (+10 min trance)" is activated and each Ingredient count is at least 1, THE Game_Store SHALL subtract 1 from each Ingredient, grant a 10-minute Trance_Bonus, increment the brews drunk count, and THE Dashboard SHALL show a Toast.
4. IF any Ingredient count is 0, THEN THE Cauldron SHALL disable the "Stir Cauldron & Drink (+10 min trance)" button and display which Ingredients are missing.
5. WHEN a Topic is unmarked as studied, THE Game_Store SHALL leave the Ingredient counts unchanged.

### Requirement 8: Arcane Feats

**User Story:** As a student, I want achievements computed from my activity, so that I have goals beyond the exam.

#### Acceptance Criteria

1. THE Arcane_Feats widget SHALL display a list of Feats, each with a name, a progress value, and a locked or unlocked state.
2. THE Arcane_Feats widget SHALL include the Feats "Midnight Necromance", "Curse Cleanser", "Caffeine Lich" and "Immortal 4.0 GPA".
3. THE Game_Store SHALL compute "Curse Cleanser" progress as the percentage of Topics across all Subjects that are studied.
4. THE Game_Store SHALL compute "Caffeine Lich" progress as brews drunk out of 5, displayed as "<n>/5 Brews".
5. THE Game_Store SHALL compute "Midnight Necromance" progress as 100% once a Topic has been marked as studied between 00:00 and 03:59 local time, and 0% otherwise.
6. THE Game_Store SHALL compute "Immortal 4.0 GPA" as locked until every Subject has a Curse_Level of 0 and at least one Subject exists.
7. THE Arcane_Feats widget SHALL display "<unlocked> / 12 Unlocked", with 12 Feats defined in total.
8. WHEN a Feat reaches 100%, THE Dashboard SHALL show a Toast naming the unlocked Feat.

### Requirement 9: Coven Live Ghosts

**User Story:** As a student, I want to see fake study companions, so that the dashboard feels alive.

#### Acceptance Criteria

1. THE Coven_Panel SHALL display three static familiars: "Banshee Betty" with "Organic Chem Flashcards" and "18:24 left", "Poltergeist Pete" with "CS 108 Debugging" and "07:50 left", and "Spooky Sally" with "Chanting Math Formulas" and "Resting".
2. THE Coven_Panel data SHALL be marked in a source code comment as demo data.
3. WHEN "Send Ghost Whisper" is activated, THE Dashboard SHALL show a Toast and send no network request.

### Requirement 10: Grimoire Ritual Checklist

**User Story:** As a student, I want one checklist of all topics, so that I can tick off studying across subjects.

#### Acceptance Criteria

1. THE Ritual_Checklist SHALL display the text "Perform incantations to reduce Doom Severity across subjects."
2. THE Ritual_Checklist SHALL display "<studied> / <total> Rituals Dispelled" counting all Topics of all Subjects.
3. THE Ritual_Checklist SHALL list each Ritual with a checkbox, the Topic name, the Subject name and "+<XP> XP" metadata.
4. WHILE a Ritual is studied, THE Ritual_Checklist SHALL show the Topic name with a strikethrough and the status tag "Exorcised".
5. WHILE a Ritual is not studied and its Subject examDate is within 48 hours from now, THE Ritual_Checklist SHALL show the status tag "Urgent".
6. WHILE a Ritual is not studied and its Subject is not within 48 hours of the exam, THE Ritual_Checklist SHALL show the status tag "Pending".
7. WHEN a Ritual checkbox is toggled, THE Dashboard SHALL update the Topic through useSubjects and recompute the Subject Curse_Level.
8. THE Ritual_Checklist SHALL provide a text input with the placeholder "Inscribe a new ritual or study quest into the grimoire..." and an "Inscribe" button.
9. WHEN "Inscribe" is activated with a valid name, THE Dashboard SHALL add a Topic to the selected Subject through useSubjects and clear the input.
10. THE Ritual_Checklist SHALL default the selected Subject to the Nearest_Exam_Subject.
11. WHERE more than one Subject exists, THE Ritual_Checklist SHALL display a Subject select next to the input.
12. IF the input is empty, over 100 characters, or duplicates a Topic name within the selected Subject, THEN THE Ritual_Checklist SHALL show an inline error and add no Topic.
13. IF no Subjects exist, THEN THE Ritual_Checklist SHALL disable the "Inscribe" button and show a prompt to carve a tombstone first.

### Requirement 11: Casper Whispers

**User Story:** As a student, I want the Wisp to give me study tips, so that the mascot feels present.

#### Acceptance Criteria

1. THE Wisp_Card SHALL display the Wisp icon, the title "Casper Whispers", and a study tip in quotation marks.
2. THE Wisp_Card SHALL rotate to the next tip from a list of at least 8 tips every 20 seconds.
3. WHILE the user prefers reduced motion, THE Wisp_Card SHALL change tips without animation.
4. THE Wisp_Card SHALL expose the tip text in an aria-live region with polite priority.

### Requirement 12: Gamification and persistence

**User Story:** As a student, I want XP, levels and streaks saved locally, so that progress remains between visits.

#### Acceptance Criteria

1. WHEN a Topic is marked as studied, THE Game_Store SHALL add 10 XP, multiplied by 1.25 and rounded down when Cursed_Surge is on.
2. WHEN XP is added, THE Dashboard SHALL display a pop-up showing "+<XP> XP" for 1.5 seconds near the triggering control.
3. WHEN a Topic is unmarked as studied, THE Game_Store SHALL leave XP unchanged.
4. THE Game_Store SHALL derive the Level and rank title from total XP, where each Level requires 400 more XP than the previous Level, starting with 2,400 XP for the first level shown in the Top_Bar.
5. WHEN a Topic is marked as studied on a local date that follows the last active date, THE Game_Store SHALL increment the Streak.
6. WHEN a Topic is marked as studied on a local date that is more than one day after the last active date, THE Game_Store SHALL reset the Streak to 1.
7. WHEN a Topic is marked as studied on the same local date as the last active date, THE Game_Store SHALL keep the Streak unchanged.
8. THE Game_Store SHALL persist XP, Streak, last active date, Cursed_Surge, Ingredient counts, brews drunk, Trance_Bonus, Feat flags and the daily rite claim date under the localStorage key "dead-week:grimoire" after every change.
9. IF the "dead-week:grimoire" value is missing, unparseable, or contains values of the wrong type, THEN THE Game_Store SHALL use default values for the invalid fields and continue without error.
10. IF the localStorage write fails, THEN THE Game_Store SHALL keep the in-memory state and continue without error.
11. THE Game_Store SHALL NOT read from or write to the "dead-week:subjects" key, and stored Subjects SHALL remain valid and unchanged after the upgrade.
12. THE Game_Store SHALL keep each Subject Curse_Level between 0 and 100 inclusive, by leaving curse calculation to the existing curseLevelFor utility.

### Requirement 13: Visual style

**User Story:** As a student, I want a consistent dark Halloween look, so that the app is atmospheric and readable.

#### Acceptance Criteria

1. THE Dashboard SHALL use a near-black purple background, panels with subtle borders and 16px to 20px corner radii, and an orange primary accent, defined as tokens in src/styles/tokens.css.
2. THE Dashboard SHALL use Space Grotesk for UI text and the existing gothic display font for headings and Subject names.
3. THE Dashboard SHALL render small labels in uppercase and progress bars with a glow effect.
4. THE Dashboard SHALL render status tags and badges for Exorcised, Urgent, Pending and CRITICAL with distinct colors.
5. THE Dashboard SHALL keep a text contrast ratio of at least 4.5:1 for body text against its background.
6. THE Dashboard SHALL keep the existing AtmosphereLayer and Wisp mascot.

### Requirement 14: Responsive and accessible layout

**User Story:** As a student on any device, I want the dashboard usable on phones and by keyboard, so that I can study anywhere.

#### Acceptance Criteria

1. WHILE the viewport width is 1024px or above, THE Dashboard SHALL show the Sidebar permanently and the right-column widgets beside the main content.
2. WHILE the viewport width is below 1024px, THE Dashboard SHALL stack the right-column widgets below the main content.
3. THE Dashboard SHALL cause no horizontal scrolling at a viewport width of 320px.
4. THE Dashboard SHALL give every interactive control a touch target of at least 44px by 44px.
5. THE Dashboard SHALL show a visible focus outline on every focusable control.
6. THE Dashboard SHALL provide an ARIA label for every icon-only control.
7. WHILE the user prefers reduced motion, THE Dashboard SHALL disable decorative animations including flicker, floating, drawer sliding and XP pop-up movement.
8. THE Toast SHALL be announced through an aria-live region and disappear after 4 seconds.
