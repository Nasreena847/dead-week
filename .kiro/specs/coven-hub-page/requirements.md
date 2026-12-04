# Requirements Document

## Introduction

The Coven Study Hub is the fifth top-level page of the Dead Week app (React, Vite, TypeScript, localStorage only, no backend). It replaces the current "Coven Study Hub" Sidebar item, which scrolls to a section of the Grimoire page. The page shows a hero card with a group Pomodoro, four haunted study rooms, a list of live ghosts that can receive whispers, a Casper host card, and a weekly leaderboard.

Scope is "everything, with mock data". Real data is used where it exists (the player's XP from the game store, the existing `useNow`, `useSoundscape` and `useBreakTimer` hooks). All other data (ghosts, room counts, karma, other leaderboard rows) is mock and flagged as mock in code comments. The existing Sidebar, TopBar and AppShell are reused; only the main content is new.

## Glossary

- **Coven_Page**: The new page with PageId `coven` and hash `#/coven`.
- **App**: The root component that owns page state, hash sync and focus handling.
- **Router**: The `hashRouting` module that maps hashes to PageIds and back.
- **Sidebar**: The navigation component whose items come from `NAV_ITEMS`.
- **Hero_Card**: The top panel with chips, heading, paragraph, two pills and the Trance_Card.
- **Trance_Card**: The nested "GROUP SÉANCE POMODORO" card inside the Hero_Card.
- **Room**: One of the four haunted study rooms (Chamber) shown as a Room_Card.
- **Room_Card**: A card with a banner scene, ghost-count badge, title, description, two tag pills and an action button.
- **Joined_Room**: The single Room the player has entered, or none.
- **Ghost**: A mock study companion shown as a Ghost_Row.
- **Ghost_Row**: A row with avatar, name, time-left badge, activity subtitle and a whisper button.
- **Whisper**: A message sent to one Ghost that awards 5 Karma.
- **Karma**: The collective score shown in the Karma pill. It starts at 1,280 when no saved state exists.
- **Casper_Host_Card**: The card with the Casper quote and the "Summon Study Buddy" button.
- **Buddy_Message**: The text shown after the player summons a study buddy.
- **Leaderboard**: The "Coven Leaderboard" card with three ranked rows.
- **Player_XP**: The total XP in the game store (`state.xp`).
- **Soundscape**: The ambient audio provided by the `useSoundscape` hook.
- **Coven_Store**: The localStorage key `dead-week:coven` that holds Coven_Page state.
- **Live_Region**: An element with `aria-live="polite"` used to announce messages.

## Requirements

### Requirement 1: Coven page navigation

**User Story:** As a student, I want the Sidebar item "Coven Study Hub" to open its own page, so that I can reach the hub directly and bookmark it.

#### Acceptance Criteria

1. THE Router SHALL map the hash `#/coven` to the PageId `coven` and the PageId `coven` to the hash `#/coven`.
2. THE Router SHALL keep resolving an unrecognized hash to the PageId `grimoire`, using a Map-based lookup.
3. WHEN the player activates the "Coven Study Hub" Sidebar item, THE App SHALL show the Coven_Page and set the hash to `#/coven`.
4. WHILE the Coven_Page is shown, THE Sidebar SHALL mark "Coven Study Hub" with `aria-current="page"` and mark no other item.
5. WHEN the Coven_Page is shown after a page change, THE App SHALL move focus to the Coven_Page main heading.
6. THE Sidebar SHALL contain no nav item that scrolls to a Grimoire section.
7. THE Grimoire page SHALL keep rendering its existing Coven panel.

### Requirement 2: Hero card

**User Story:** As a student, I want a hero card that introduces the hub, so that I know what the page offers at a glance.

#### Acceptance Criteria

1. THE Hero_Card SHALL show the chips "142 Spectral Scholars Online" and "COVEN SESSION #09 • FINALS WEEK", the heading "Coven Study Hub" as the page `h1`, and the paragraph "Synchronize your focus with fellow night-owls. Enter a séance chamber, brew collective Soul Power, and banish Dead Week dread together."
2. THE Hero_Card SHALL show an orange dot on the "142 Spectral Scholars Online" chip.
3. THE Hero_Card SHALL show a Soundscape pill and a Karma pill.
4. THE Coven_Page SHALL render in the existing dark purple and black theme with orange accents, using colors from `src/styles/tokens.css`.

### Requirement 3: Soundscape toggle

**User Story:** As a student, I want to toggle ambient crypt rain from the hero card, so that I can study with background sound.

#### Acceptance Criteria

1. THE Soundscape pill SHALL be a button with `aria-pressed` equal to the Soundscape enabled state and the visible label "Crypt Rain & Whispers: ON" or "Crypt Rain & Whispers: OFF".
2. WHEN the player activates the Soundscape pill, THE Coven_Page SHALL call the `toggle` function of `useSoundscape`.
3. IF `useSoundscape` reports an error, THEN THE Coven_Page SHALL show the error message in a toast and keep the Soundscape off.
4. WHEN the Coven_Page unmounts, THE Soundscape SHALL be released by the `useSoundscape` hook cleanup.

### Requirement 4: Group Pomodoro

**User Story:** As a student, I want a group Pomodoro I can join, so that I can focus together with the coven and earn bonus XP.

#### Acceptance Criteria

1. THE Trance_Card SHALL show the heading "GROUP SÉANCE POMODORO", a circular orange progress ring, the time label and the word "FOCUS", a room title, the text "<N> ghosts currently locked in", and a join button.
2. WHILE the player has not joined the trance, THE Trance_Card SHALL show "25:00" and the button label "Join Trance (+20% Coven XP)".
3. WHEN the player activates the join button, THE Trance_Card SHALL start a 25-minute countdown that decrements once per second using `useBreakTimer`, and change the button label to "Leave Trance".
4. WHEN the player activates "Leave Trance", THE Trance_Card SHALL stop the countdown and restore "25:00".
5. WHILE the countdown runs, THE progress ring SHALL show the elapsed fraction of 1,500 seconds.
6. WHEN the countdown reaches 00:00, THE Coven_Page SHALL grant 30 XP through the game store `addXp` function (the 25 XP `POMODORO_XP` value plus 20%, rounded to a whole number) and show a toast with the awarded amount.
7. WHEN the countdown reaches 00:00, THE Trance_Card SHALL return to the not-joined state.
8. WHILE the player has a Joined_Room, THE Trance_Card SHALL show that Room's title; otherwise THE Trance_Card SHALL show "Midnight Trance Coven".
9. THE Trance_Card SHALL show 68 ghosts locked in as the base mock count, plus 1 while the trance is joined.

### Requirement 5: Haunted study rooms

**User Story:** As a student, I want to see the haunted study rooms, so that I can choose where to study.

#### Acceptance Criteria

1. THE Coven_Page SHALL show a section with the eyebrow "01 / LIVE SÉANCE CHAMBERS", the `h2` "Haunted Study Rooms", and the right-aligned text "4 Active Chambers • Auto-synced".
2. THE Coven_Page SHALL show four Room_Cards in this order: "Catacomb Silent Vigil" (28 ghosts), "Necro-Calculus Cramming" (14), "Dark Alchemy Lab Prep" (19), "Midnight Lo-Fi & Organ" (41).
3. THE Room_Card SHALL show a CSS or inline SVG banner scene, a ghost-count badge with an orange dot and the text "<N> Ghosts", the title, the description, two tag pills and an action button.
4. THE Room_Card SHALL use the descriptions and tags from the product brief: Silent and Focus 18:40; STEM and Sprint 22:15; Lab Prep and Break 04:10; Lo-Fi Beats and Focus 12:55.
5. THE Coven_Page SHALL load no external images for Room banners.

### Requirement 6: Enter and leave chambers

**User Story:** As a student, I want to enter and leave a chamber, so that I can join a room one at a time.

#### Acceptance Criteria

1. WHEN the player activates "Enter Chamber" on a Room_Card, THE Coven_Page SHALL set that Room as the Joined_Room and add 1 to its ghost count.
2. WHILE a Room is the Joined_Room, THE Room_Card of that Room SHALL show the button label "Leave Chamber" and a status text "In Chamber".
3. WHEN the player activates "Leave Chamber", THE Coven_Page SHALL clear the Joined_Room and subtract 1 from that Room's ghost count.
4. WHEN the player activates "Enter Chamber" on a Room while another Room is the Joined_Room, THE Coven_Page SHALL leave the previous Room (subtract 1 from its count) and enter the new Room (add 1 to its count).
5. THE Coven_Page SHALL keep the ghost count of every Room equal to its base count plus 1 for the Joined_Room only.
6. WHEN the Joined_Room changes, THE Coven_Page SHALL announce "Entered <Room title>" or "Left <Room title>" in a Live_Region.

### Requirement 7: Room timers

**User Story:** As a student, I want the room tag timers to tick, so that the chambers feel live.

#### Acceptance Criteria

1. THE Room_Card timer tag SHALL show its label and a `MM:SS` countdown that decreases by one second each second, driven by `useNow` with a 1,000 ms interval.
2. WHEN a Room timer shows 00:00, THE Room_Card SHALL show 24:59 on the next second for a focus or sprint tag and 04:59 for a break tag.
3. THE Room timer SHALL be computed from the start value and the elapsed whole seconds since the Coven_Page mounted, so that the displayed value always lies between 00:00 and 24:59 (04:59 for a break tag).

### Requirement 8: Live ghosts and whispers

**User Story:** As a student, I want to see which ghosts are studying and send them whispers, so that I can boost the coven's Karma.

#### Acceptance Criteria

1. THE Coven_Page SHALL show a section with the eyebrow "02 / SPECTRAL PRESENCE", the `h2` "Coven Live Ghosts", and the hint chip "Send whispers to boost Karma".
2. THE Coven_Page SHALL show four Ghost_Rows: Banshee Betty (18m, "Cramming: Abnormal Ps…"), Poltergeist Pete (24m, "Debugging: Data Struct…"), Spooky Sam (09m, "Reviewing: Organic Che…"), Phantom Phil (41m, "Drafting: Constitutional…").
3. THE Ghost_Row SHALL show a round icon avatar, the name truncated with an ellipsis when too long, an orange badge "<N>m left", the activity subtitle, and the button "Send Ghost Whisper (+5 Karma)".
4. WHEN the player activates the whisper button of a Ghost, THE Coven_Page SHALL add 5 to Karma, change that button to a disabled button labeled "Whisper sent", and announce "Whisper sent to <name>. +5 Karma." in a Live_Region.
5. WHILE the whisper button of a Ghost is in the "Whisper sent" state, THE Coven_Page SHALL keep Karma unchanged when that button receives an activation.
6. WHEN the Coven_Page is loaded and Coven_Store holds valid saved state, THE Coven_Page SHALL restore the Karma and the "Whisper sent" state of each Ghost; otherwise THE Coven_Page SHALL show Karma as 1,280 and every whisper button as available.
7. THE Karma pill SHALL show the Karma with thousands separators, in the form "Collective Karma: 1,280".

### Requirement 9: Study buddy

**User Story:** As a student, I want Casper to pair me with a study buddy, so that I have company while studying.

#### Acceptance Criteria

1. THE Casper_Host_Card SHALL show a purple sparkle avatar, the label "CASPER • COVEN HOST", the quote "Your focus aura is glowing! Pair up with a fellow apparition to banish procrastination before midnight.", and the orange button "Summon Study Buddy".
2. WHEN the player activates "Summon Study Buddy", THE Casper_Host_Card SHALL choose one Ghost from the Ghost_Rows and show a Buddy_Message "Casper paired you with <Ghost name>. Study together for <N> more minutes!" in a Live_Region, where <N> is that Ghost's minutes left.
3. WHEN the player activates "Summon Study Buddy" again, THE Casper_Host_Card SHALL choose a Ghost other than the current buddy and update the Buddy_Message.
4. THE buddy choice SHALL be a pure function of the Ghost list and the current buddy, with the random source injected so that tests are deterministic.

### Requirement 10: Weekly leaderboard

**User Story:** As a student, I want a weekly leaderboard that includes my real XP, so that I can see how I rank.

#### Acceptance Criteria

1. THE Coven_Page SHALL show a section with the eyebrow "03 / WEEKLY SOUL POWER", the `h2` "Coven Leaderboard", and a trophy icon marked `aria-hidden="true"`.
2. THE Leaderboard SHALL show three rows, each with a rank number, a name, an XP value formatted with thousands separators, and an orange gradient XP bar.
3. THE Leaderboard SHALL contain the mock entries Banshee Betty with 4,920 XP and Phantom Phil with 4,310 XP, and one entry "Casper (You)" whose XP equals Player_XP.
4. WHEN Player_XP is not available, THE Leaderboard SHALL use the mock value 3,840 XP for "Casper (You)".
5. THE Leaderboard SHALL order rows by XP in descending order, with ties resolved in favor of the player, and number the rows 1 to 3 in that order.
6. THE XP bar width of each row SHALL equal that row's XP divided by the highest XP in the Leaderboard, as a percentage between 0 and 100.
7. WHEN Player_XP changes, THE Leaderboard SHALL re-rank on the next render.

### Requirement 11: Accessibility

**User Story:** As a student using assistive technology or a keyboard, I want the page to be accessible, so that I can use every control.

#### Acceptance Criteria

1. THE Coven_Page SHALL have one `h1` (the Hero_Card heading) and an `h2` for each of the three sections, and each section SHALL be labelled by its `h2` with `aria-labelledby`.
2. THE Coven_Page SHALL render each interactive element as a native `button`, reachable by the Tab key and activatable with Enter and Space, with a visible focus outline.
3. THE Room_Card buttons and Whisper buttons SHALL have accessible names that include the Room title or the Ghost name (for example `aria-label="Enter Chamber: Catacomb Silent Vigil"`).
4. THE Coven_Page SHALL provide one Live_Region for Room, Whisper and Buddy_Message announcements.
5. THE progress ring and decorative icons, banners and avatars SHALL be marked `aria-hidden="true"`, and THE progress ring SHALL expose the time label as text.
6. WHILE the user prefers reduced motion, THE Coven_Page SHALL render without animated glows, pulses or transitions.
7. THE text and its background on the Coven_Page SHALL keep a contrast ratio of at least 4.5:1 for body text.

### Requirement 12: Responsive layout

**User Story:** As a student on any device, I want the page to adapt to my screen size, so that it is usable on a phone.

#### Acceptance Criteria

1. WHILE the viewport width is 1024px or more, THE Room grid SHALL show 4 columns; WHILE the width is from 600px to 1023px, 2 columns; WHILE the width is below 600px, 1 column.
2. WHILE the viewport width is below 900px, THE Hero_Card SHALL stack the Trance_Card below the hero text.
3. WHILE the viewport width is below 900px, THE spectral presence row SHALL stack the Ghost list above the Casper_Host_Card and Leaderboard column.
4. THE Coven_Page SHALL cause no horizontal page scroll at a viewport width of 320px.
5. THE Coven_Page SHALL use tap targets at least 44px high for buttons.

### Requirement 13: Safe state storage

**User Story:** As a student, I want my Coven state kept safely, so that a corrupt save never breaks the page.

#### Acceptance Criteria

1. WHEN the Joined_Room, a whisper, the Karma or the buddy changes, THE Coven_Page SHALL store the Joined_Room id, the list of whispered Ghost ids, the Karma, and the buddy Ghost id under the key `dead-week:coven`.
2. THE Coven_Page SHALL leave the keys `dead-week:grimoire` and `dead-week:subjects` unchanged in name and value shape.
3. IF the stored Coven_Store value is missing, is not valid JSON, or has fields of the wrong type, THEN THE Coven_Page SHALL fall back to the default state without throwing.
4. IF the stored Joined_Room id or a stored Ghost id does not match a known Room or Ghost, THEN THE Coven_Page SHALL discard that field.
5. THE Coven_Page SHALL clamp the loaded Karma to a non-negative whole number.
6. IF writing to localStorage throws, THEN THE Coven_Page SHALL continue with in-memory state.
