# Requirements Document

## Introduction

The Witching Hour page is a dedicated page of the Dead Week app (React, Vite, TypeScript, localStorage only, no backend, no router library). The sidebar "Witching Hour" item opens this page at `#/witching` instead of scrolling to the Witching Hour panel on the Grimoire page. The page shows a live doom countdown, a curse burden summary, a seven-day lunar exam strip, a list of impending exams, and a right column of widgets (Survival Alchemist, Perpetual Candelabra, Casper the Familiar), followed by a footer strip.

Scope follows the Tombstones and Cauldron pages: real data is used where the app has it (subjects, exam dates, topic progress), and everything else is static or in-memory mock content flagged as mock in code comments. This spec overrides the project rule against extra features for this page only. The page adds no persisted state, and the `dead-week:grimoire` shape and the subjects storage key remain unchanged. The Witching Hour panel (`id="witching"`) on the Grimoire hero card and its tests remain unchanged.

## Glossary

- **Witching_Page**: The new page component rendered when the active page is `witching`.
- **App**: The Dead Week React application, including App.tsx and AppShell.tsx.
- **Sidebar**: The navigation component defined in Sidebar.tsx with the NAV_ITEMS list.
- **Hash_Router**: The module src/utils/hashRouting.ts (pageFromHash, hashForPage).
- **Subject**: A user-created study subject with a name, an optional examDate, and topics.
- **Nearest_Exam**: The Subject with the earliest examDate that is not in the past, as returned by nearestExamSubject.
- **Past_Exam**: A Subject whose examDate is earlier than the current time.
- **Countdown_Matrix**: The hero panel showing DAYS, HOURS, MINS, SECS digits.
- **Burden_Panel**: The "Curse Burden Dispelled" panel inside the hero panel.
- **Lunar_Strip**: The "Cursed Lunar Cycle" horizontally scrollable strip of seven day cards.
- **Day_Card**: One card in the Lunar_Strip.
- **Exam_Week**: The seven consecutive days starting on the day of the Nearest_Exam, or on today when no Nearest_Exam exists.
- **Rites_List**: The "Impending Rites & Final Exams" list of exam cards.
- **Exam_Card**: One card in the Rites_List, one per Subject that has an examDate.
- **Readiness**: The percentage of studied topics out of all topics of a Subject, rounded to a whole number between 0 and 100.
- **Purge_Button**: The "Purge Curse" button on an Exam_Card.
- **Alchemist_Widget**: The "Survival Alchemist" widget with the study and sleep range inputs.
- **Candelabra_Widget**: The "Perpetual Candelabra" widget with the Soundscape toggle and three candles.
- **Casper_Widget**: The "Casper the Familiar" card.
- **Footer_Strip**: The bottom strip with the Bell Toll Dispatch text and two demo actions.
- **Toast**: The existing transient notification component and useToast hook.
- **Mock_Content**: Static or deterministic placeholder content that is not backed by real data and is flagged as mock in code comments.
- **Reduced_Motion**: The user setting `prefers-reduced-motion: reduce`.
- **Ambient_Sound**: A soft rain and hearth sound generated with the Web Audio API through src/hooks/audioContext.ts.

## Requirements

### Requirement 1: Dedicated page navigation

**User Story:** As a student, I want the Witching Hour sidebar item to open its own page, so that I can see all exam information in one place.

#### Acceptance Criteria

1. THE App SHALL define the page identifier `witching` in the PageId type alongside `grimoire`, `tombstones`, and `cauldron`.
2. WHEN the user activates the "Witching Hour" item in the Sidebar, THE App SHALL render the Witching_Page and set the URL hash to `#/witching`.
3. WHEN the page loads with the URL hash `#/witching`, THE Hash_Router SHALL resolve the active page to `witching`.
4. WHEN the browser hash changes to `#/witching` or away from it, THE App SHALL render the page that the hash resolves to.
5. WHEN the Witching_Page becomes active, THE App SHALL move keyboard focus to the h1 element with id `witching-page-title` and text "Witching Hour".
6. WHILE the Witching_Page is active, THE Sidebar SHALL mark the "Witching Hour" item as the current page with `aria-current="page"` and the active visual style.
7. WHEN the user activates the "Coven Study Hub" item, THE Sidebar SHALL keep its existing behavior.
8. THE Grimoire hero card SHALL keep its Witching Hour panel with `id="witching"` and its existing tests passing.
9. THE Witching_Page SHALL render the existing top bar and full-height Sidebar in the same layout as the other pages.

### Requirement 2: Doom countdown matrix

**User Story:** As a student, I want a live doom countdown to my nearest exam, so that I know exactly how much time remains.

#### Acceptance Criteria

1. THE Countdown_Matrix SHALL display the chips "TERM TERMINUS IMPENDING", "Curse Ward Active (Tier III)", and a right-aligned location and date-range chip, and the label "DOOM COUNTDOWN MATRIX".
2. WHERE at least one Subject has a future examDate, THE Countdown_Matrix SHALL derive the date range in the location chip from the Exam_Week.
3. IF no Subject has a future examDate, THEN THE Countdown_Matrix SHALL show the Mock_Content date range "Dec 13–19".
4. THE Countdown_Matrix SHALL display four digit groups labelled DAYS, HOURS, MINS, and SECS, each showing at least two digits and DAYS showing up to three digits, with tabular numerals.
5. THE Countdown_Matrix SHALL separate the digit groups with a visible gap and a colon separator so that adjacent groups do not overlap at viewport widths from 320px upward.
6. WHILE a Nearest_Exam exists, THE Countdown_Matrix SHALL update the displayed time remaining to the Nearest_Exam every 1 second.
7. WHEN the Witching_Page unmounts, THE Countdown_Matrix SHALL clear its 1-second interval.
8. IF no Nearest_Exam exists, THEN THE Countdown_Matrix SHALL display the text "No doom foretold" and show zero in all four digit groups.
9. WHEN the Nearest_Exam time is reached, THE Countdown_Matrix SHALL display zero in all four digit groups and exclude that Subject from the countdown.
10. THE Countdown_Matrix SHALL expose the remaining time to assistive technology as one text label that is not re-announced every second.
11. WHILE Reduced_Motion is active, THE Countdown_Matrix SHALL display digit changes without flip or pulse animation.

### Requirement 3: Curse burden panel

**User Story:** As a student, I want to see how much of my curse burden I have dispelled, so that I can track overall progress.

#### Acceptance Criteria

1. THE Burden_Panel SHALL display the title "Curse Burden Dispelled", a percentage value followed by "Banished", and a progress bar with a glowing gradient fill.
2. WHERE at least one topic exists across all Subjects, THE Burden_Panel SHALL compute the percentage as the number of studied topics divided by the total number of topics, rounded to a whole number between 0 and 100.
3. WHERE at least one topic exists across all Subjects, THE Burden_Panel SHALL display the caption "N Rituals Purged" with N equal to the count of studied topics.
4. WHERE at least one topic exists across all Subjects, THE Burden_Panel SHALL display the caption "N Doom Milestones Left" with N equal to the count of Subjects that have at least one unstudied topic.
5. IF no topics exist across all Subjects, THEN THE Burden_Panel SHALL display the Mock_Content values 64%, "9 Rituals Purged", and "5 Doom Milestones Left".
6. THE Burden_Panel SHALL expose the progress bar with `role="progressbar"` and `aria-valuemin`, `aria-valuemax`, and `aria-valuenow` attributes.

### Requirement 4: Cursed lunar cycle strip

**User Story:** As a student, I want a seven-day lunar strip of the exam week, so that I can see which days hold exams and which are for study.

#### Acceptance Criteria

1. THE Lunar_Strip SHALL display the heading "Cursed Lunar Cycle", the sub label "Dead Week Observance Grid", and the right-aligned label "Active Bell Toll Alert" with an orange dot.
2. THE Lunar_Strip SHALL render exactly seven Day_Cards for the Exam_Week in date order.
3. THE Day_Card SHALL display a date label such as "DEC 13", a weekday such as "SUN", a status icon, a moon phase name, a theme title, and a bottom pill with a time or label.
4. THE Witching_Page SHALL compute the moon phase name and theme title of each Day_Card from the date as a deterministic Mock_Content cycle.
5. WHEN a Day_Card date equals the current local date, THE Lunar_Strip SHALL display a "NOW" badge and an orange outline on that Day_Card.
6. WHEN a Day_Card date equals the examDate day of one or more Subjects, THE Day_Card SHALL display an exam label "EXAM I", "EXAM II", or "EXAM III" by the order of exam days within the Exam_Week and the name of the real Subject.
7. WHERE a Day_Card holds an exam within 48 hours of the current time, THE Day_Card SHALL display a red edge accent.
8. WHEN a Day_Card date equals the day of the last exam in the Exam_Week and the Exam_Week holds more than one exam day, THE Day_Card SHALL display the label "FINAL EXEC" with a medal icon.
9. WHEN a Day_Card holds no exam, THE Day_Card SHALL display a Mock_Content study vigil label.
10. THE Lunar_Strip SHALL scroll horizontally inside its own container with snap scrolling, and each Day_Card SHALL be reachable by keyboard focus.
11. WHILE the viewport width is 320px or more, THE Witching_Page SHALL show no horizontal page scroll caused by the Lunar_Strip.
12. IF no Subject has a future examDate, THEN THE Lunar_Strip SHALL render seven Day_Cards starting on today with study vigil labels and no exam labels.

### Requirement 5: Impending rites list

**User Story:** As a student, I want a list of my impending exams with details, so that I can prepare for each one.

#### Acceptance Criteria

1. THE Rites_List SHALL display the heading "Impending Rites & Final Exams" with a power icon and a count chip "N Active Curses" with N equal to the number of Exam_Cards for future exams.
2. THE Rites_List SHALL render one Exam_Card per Subject that has an examDate, sorted by exam proximity using sortByExamProximity.
3. THE Exam_Card SHALL display an icon tile, the Subject name, the course code from demoProfile in the form "Name (CODE)", a badge, a location and professor line, a countdown, and a date and time line.
4. THE Witching_Page SHALL choose the badge text from the set "FINAL TOLL", "HEAVY LABOR", "ORAL DEFENSE", and "GRAND FINAL" as a deterministic function of the Subject name.
5. THE Exam_Card SHALL show the location and professor line as Mock_Content derived deterministically from the Subject name through demoProfile.
6. WHILE the exam time is in the future, THE Exam_Card SHALL display the countdown as "T-minus Xh Ym" and update the countdown once per minute.
7. THE Exam_Card SHALL display the date line using the real examDate formatted as "Mon, Dec 15" followed by a Mock_Content time such as "09:00 AM".
8. THE Exam_Card SHALL contain an info panel with three Mock_Content facts, deterministic from the Subject name: allowed material, duration in minutes, and curse impact as a grade weight percentage.
9. THE Exam_Card SHALL display the line "Study Readiness: N% Spectral Mastery" with N equal to the Subject Readiness and a colored dot that differs for Readiness below 40, from 40 to 74, and 75 or above.
10. IF the exam time of a Subject is in the past, THEN THE Exam_Card SHALL display "Already Entombed" in place of the countdown and THE Witching_Page SHALL exclude that Subject from the Countdown_Matrix and from the active curse count.
11. THE Exam_Card SHALL wrap long Subject names onto multiple lines without horizontal overflow.
12. WHEN the Rites_List holds more Exam_Cards than fit in the viewport, THE Witching_Page SHALL let the Rites_List scroll with the page.

### Requirement 6: Purge curse action

**User Story:** As a student, I want to purge a curse from an exam card, so that I can mark my next topic as studied without leaving the page.

#### Acceptance Criteria

1. THE Purge_Button SHALL render in the orange primary style on the most urgent Exam_Card and in the ghost style on other Exam_Cards.
2. WHEN the user activates the Purge_Button and the Subject has an unstudied topic, THE Witching_Page SHALL toggle the next unstudied topic, selected by nextUnstudiedTopic, through the existing App handleToggleTopic handler.
3. WHEN the Purge_Button toggles a topic, THE App SHALL update XP, streak, and ingredients through the existing handleToggleTopic behavior.
4. WHEN the Purge_Button toggles a topic, THE Witching_Page SHALL show a Toast naming the Subject and the topic.
5. IF the Subject has no unstudied topic, THEN THE Purge_Button SHALL be disabled and display "All rites performed".
6. THE Purge_Button SHALL have a minimum touch target of 44px by 44px.

### Requirement 7: Survival alchemist widget

**User Story:** As a student, I want a survival alchemist widget, so that I can estimate the cost of my study and sleep plan.

#### Acceptance Criteria

1. THE Alchemist_Widget SHALL display the title "Survival Alchemist" and the label "VIGOR BALANCE".
2. THE Alchemist_Widget SHALL provide a range input "Daily Grimoire Study" from 0 to 14 hours with a default of 6.0 hours and the tick labels "2 hrs (Novice)", "8 hrs (Acolyte)", and "14 hrs (Undead)".
3. THE Alchemist_Widget SHALL provide a range input "Soul Sleep Crypt Rest" from 3 to 10 hours with a default of 6.5 hours and the tick labels "3 hrs (Torment)", "7 hrs (Balanced)", and "10 hrs (Hibernation)".
4. WHEN the user changes a range input, THE Alchemist_Widget SHALL update the displayed value in the form "6.0 hrs" and the input `aria-valuetext`.
5. THE Alchemist_Widget SHALL compute the number of Black Pumpkin Brew draughts as a pure function of study and sleep hours, where fewer sleep hours yield an equal or higher draught count, and display "Required Potions: Black Pumpkin Brew — N Draughts".
6. THE Alchemist_Widget SHALL compute the Sanity Threshold badge as a pure function of study and sleep hours that returns one of "STABLE SANCTUARY", "FRAYING MIND", or "BREAKDOWN IMMINENT".
7. THE Alchemist_Widget SHALL keep the range input values in component memory only and persist nothing to localStorage.
8. THE Alchemist_Widget SHALL label each range input with a visible label associated through `htmlFor` and `id`, and operate with arrow keys.

### Requirement 8: Perpetual candelabra soundscape

**User Story:** As a student, I want an optional ambient soundscape, so that I can study with calming background sound.

#### Acceptance Criteria

1. THE Candelabra_Widget SHALL display the title "Perpetual Candelabra", a toggle chip with `aria-pressed`, three candles labelled "Focus", "Solitude", and "Calm" of different heights, the caption "Catacombs Rain & Hearth Echoes", and the text "432Hz Spell Frequency".
2. THE Candelabra_Widget SHALL start with Ambient_Sound off and the toggle chip showing `aria-pressed="false"`.
3. WHEN the user activates the toggle chip while Ambient_Sound is off, THE Candelabra_Widget SHALL start Ambient_Sound through src/hooks/audioContext.ts, set `aria-pressed="true"`, and show the chip text "Soundscape On".
4. WHEN the user activates the toggle chip while Ambient_Sound is on, THE Candelabra_Widget SHALL stop Ambient_Sound and set `aria-pressed="false"`.
5. IF starting Ambient_Sound fails, THEN THE Candelabra_Widget SHALL keep the toggle off and show a Toast that explains the sound could not start.
6. WHEN the Witching_Page unmounts, THE Candelabra_Widget SHALL stop Ambient_Sound and release its audio nodes.
7. WHILE Reduced_Motion is not active, THE Candelabra_Widget SHALL animate each candle flame with a flicker animation.
8. WHILE Reduced_Motion is active, THE Candelabra_Widget SHALL display the candle flames without animation.

### Requirement 9: Casper the familiar widget

**User Story:** As a student, I want Casper to nudge me about my nearest exam, so that I get focused advice.

#### Acceptance Criteria

1. THE Casper_Widget SHALL display the title "Casper the Familiar", the tag "Grimoire Guide", a Wisp avatar rendered by WispSprite, a quote, and the action "Grant +5% Mana Ward".
2. WHERE a Nearest_Exam exists, THE Casper_Widget SHALL fill a Mock_Content quote template with the real Nearest_Exam Subject name and its T-minus value.
3. IF no Nearest_Exam exists, THEN THE Casper_Widget SHALL display a Mock_Content quote that prompts the user to carve a tombstone.
4. THE Casper_Widget SHALL render the quote inside a region with `aria-live="polite"`.
5. WHEN the user activates "Grant +5% Mana Ward", THE Casper_Widget SHALL show a Mock_Content Toast and change no stored data.

### Requirement 10: Footer strip demo actions

**User Story:** As a student, I want footer actions for alerts and exports, so that I can see how reminders and syllabus export would work.

#### Acceptance Criteria

1. THE Footer_Strip SHALL display a bell icon and the text "Bell Toll Dispatch: SMS Alerts active 1 hour prior to each exam gate opening."
2. THE Footer_Strip SHALL provide the buttons "Sync with Google Crypt Calendar" and "Export Witching Syllabus (PDF)".
3. WHEN the user activates either Footer_Strip button, THE Witching_Page SHALL show a demo Toast, send no network request, and create no file.

### Requirement 11: Empty states

**User Story:** As a student with no exams, I want clear empty states, so that I know how to start.

#### Acceptance Criteria

1. IF no Subject exists, THEN THE Rites_List SHALL display an empty state with a "Carve first tombstone" button.
2. WHEN the user activates the "Carve first tombstone" button, THE Witching_Page SHALL open the existing Add Subject drawer.
3. IF Subjects exist and none has an examDate, THEN THE Rites_List SHALL display an empty state that states no exam is scheduled and offers the same "Carve first tombstone" button.
4. IF no Subject exists, THEN THE Countdown_Matrix, THE Burden_Panel, and THE Lunar_Strip SHALL display their empty or Mock_Content states defined in Requirements 2, 3, and 4.

### Requirement 12: Responsive accessible themed layout

**User Story:** As a student on any device, I want the page to be responsive, accessible, and consistent with the app theme, so that I can use it anywhere.

#### Acceptance Criteria

1. WHILE the viewport width is 1024px or more, THE Witching_Page SHALL place the main column (Countdown_Matrix, Lunar_Strip, Rites_List) beside a right column holding the Alchemist_Widget, Candelabra_Widget, and Casper_Widget.
2. WHILE the viewport width is below 1024px, THE Witching_Page SHALL stack the right column widgets below the main column.
3. WHILE the viewport width is 320px or more, THE Witching_Page SHALL show no horizontal page scroll.
4. THE Witching_Page SHALL render all colors through tokens defined in src/styles/tokens.css and use Space Grotesk for UI text and the gothic display font for headings.
5. THE Witching_Page SHALL provide a text contrast ratio of at least 4.5:1 against its background for all text.
6. THE Witching_Page SHALL provide a minimum touch target of 44px by 44px for each button, toggle, range input, and focusable Day_Card.
7. THE Witching_Page SHALL make all interactive elements operable by keyboard with a visible focus indicator.
8. WHILE Reduced_Motion is active, THE Witching_Page SHALL disable flip, pulse, and flicker animations.
9. THE Witching_Page SHALL store no new data in localStorage and leave the `dead-week:grimoire` shape and the subjects key unchanged.
10. THE Witching_Page SHALL mark each Mock_Content element in code comments as mock.
11. THE Witching_Page SHALL render an h1 with id `witching-page-title` and text "Witching Hour", which MAY be visually subtle.
