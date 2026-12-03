# Requirements Document

## Introduction

This feature redesigns the Dead Week web app (React + Vite, data in localStorage, no backend) into a polished product with a cinematic intro called "The Grave Ledger". The change covers presentation and interaction only. The curse calculation, the data models (`Subject`, `Topic`, `SubjectDraft`), and the localStorage logic stay unchanged. All art is CSS or inline SVG. The design is dark indigo and black with rich purple surfaces, a pumpkin orange primary accent, and moon-white text. Headings use a gothic display font and UI text uses a clean sans-serif. The layout is mobile-friendly and responsive. Curse level is always a number between 0 and 100.

## Glossary

- **App**: The Dead Week React application.
- **Design_Tokens_File**: The single CSS file that declares all design tokens as CSS custom properties.
- **Intro**: The full-screen "Grave Ledger" cinematic sequence shown on every page load.
- **Intro_Skip_Control**: The visible "Skip" button of the Intro.
- **Reduced_Motion_Preference**: The user's `prefers-reduced-motion: reduce` setting.
- **Dashboard**: The main app-window screen shown after the Intro.
- **Top_Bar**: The sticky header of the Dashboard.
- **Hero_Strip**: The section under the Top_Bar with heading, tagline, and Wisp greeting bubble.
- **Stats_Row**: The row of compact stat cards (Subjects, Topics left, Highest curse, Next exam).
- **Subject_Grid**: The centered grid of Tombstone_Cards.
- **Empty_State**: The illustrated view shown when no subjects exist.
- **New_Subject_Button**: The primary "+ New Subject" button in the Top_Bar.
- **Floating_Add_Button**: The floating "+" button shown on mobile viewports.
- **Subject_Modal**: The dialog for adding a subject.
- **Topic_Chip**: A removable chip in the Subject_Modal representing a topic draft.
- **Tombstone_Card**: The arched stone card that represents one subject.
- **Curse_Meter**: The ring or bar on a Tombstone_Card showing the curse level number and state text.
- **Curse_State**: One of Calm, Flickering, Cracked, or Haunted, as already derived by the existing `getTombstoneState` logic.
- **Days_Left_Chip**: The chip on a Tombstone_Card showing days until the exam, from the existing `formatDaysLeft` logic.
- **Wisp**: The white ghost mascot drawn as inline SVG.
- **Speech_Bubble**: The text bubble attached to Wisp.
- **Wisp_Lines_Module**: The single small module holding Wisp's 8 click lines.
- **Atmosphere_Layer**: The background of night gradient, moon, stars, fog, drifting wisps, and ground strip.
- **Touch_Target**: Any interactive control.

### Requirement 1: Design tokens

**User Story:** As a developer, I want all design tokens in one CSS file, so that the look stays consistent and easy to change.

#### Acceptance Criteria

1. THE Design_Tokens_File SHALL declare colors, radii, spacing, shadows, and font families as CSS custom properties on the `:root` selector, with at least one custom property in each of the five categories.
2. THE Design_Tokens_File SHALL define every spacing token as a positive integer multiple of 8px, with a minimum of 8px and a maximum of 128px.
3. THE Design_Tokens_File SHALL define a dark indigo/black base color token, a purple surface color token, a pumpkin orange primary accent color token, and a moon-white text color token.
4. THE Design_Tokens_File SHALL define the text color token and the base color token so that the contrast ratio between them is at least 4.5:1.
5. THE Design_Tokens_File SHALL define a gothic display font family token and a sans-serif font family token, each with a generic fallback family.
6. THE App SHALL apply the gothic display font family token to heading elements (`h1` to `h6`) only, and the sans-serif font family token to all other UI text.
7. THE App SHALL reference token variables via `var()` for every color, radius, spacing, shadow, and font-family value in component styles, with zero hard-coded values for these properties outside the Design_Tokens_File.
8. IF a referenced token variable is not defined in the Design_Tokens_File, THEN THE App SHALL fall back to the browser default for that property, and the build SHALL complete without errors.

### Requirement 2: Cinematic intro playback

**User Story:** As a user, I want a short cinematic intro on every load, so that the app feels like a polished product.

#### Acceptance Criteria

1. WHEN the page loads, THE App SHALL display the Intro full-screen, covering 100% of the viewport width and height, before the Dashboard is visible.
2. WHEN the Intro starts, THE Intro SHALL show a black leather book with an embossed skull or sigil drawn as inline SVG, rising from darkness with fog and a candle glow.
3. WHEN the book has finished rising, THE Intro SHALL open the book with a CSS 3D page flip lasting between 0.8 and 1.5 seconds.
4. WHEN the book is open, THE Intro SHALL reveal exactly three original lines of text on the aged page in a handwriting-style font, using a typewriter or ink reveal, with each line fully visible within 1.5 seconds of its reveal start.
5. WHEN the three lines are fully revealed, THE Intro SHALL show Wisp peeking from behind the book and waving for between 0.8 and 1.5 seconds.
6. WHEN Wisp has finished waving, THE Intro SHALL close or fade the book and fade in the Dashboard over a period of 0.5 to 1 second.
7. THE Intro SHALL complete its full sequence, from page load to the Dashboard being fully visible, in 6 seconds, with a tolerance of plus or minus 1 second.
8. THE Intro SHALL use only CSS and inline SVG for art, with no image files and no third-party trademarks or copyrighted characters.
9. THE App SHALL start the Intro on every page load and SHALL NOT write any Intro data to localStorage or any other storage.
10. IF the Intro fails to render or an error occurs during the sequence, THEN THE App SHALL skip the Intro and display the Dashboard within 1 second, with existing saved Dashboard data left unchanged.

### Requirement 3: Intro skipping

**User Story:** As a user, I want to skip the intro at any time, so that it never slows me down.

#### Acceptance Criteria

1. WHILE the Intro is playing, THE Intro SHALL display the Intro_Skip_Control within 100 ms of the Intro starting and keep it visible until the Intro ends.
2. WHEN the user activates the Intro_Skip_Control by click, tap, or keyboard, THE Intro SHALL end and the Dashboard SHALL display within 100 ms of the activation.
3. WHEN the user presses Enter or Space while the Intro is playing, THE Intro SHALL end and the Dashboard SHALL display within 100 ms of the key press.
4. WHEN the user clicks or taps anywhere on the Intro, THE Intro SHALL end and the Dashboard SHALL display within 100 ms of the click or tap.
5. WHEN the Intro ends, whether by skipping or by completing, THE App SHALL move keyboard focus to the Dashboard heading within 100 ms of the Dashboard displaying.
6. THE Intro_Skip_Control SHALL be reachable with the Tab key, SHALL be operable with Enter and Space, and SHALL show a visible focus indicator while it has keyboard focus.
7. WHILE the Intro is playing, THE App SHALL keep the Dashboard content rendered in the DOM but hidden from view, so that the Dashboard displays with no additional loading delay after the Intro ends.
8. IF the user skips the Intro before the Intro has finished loading or animating, THEN THE Intro SHALL stop all running Intro animations and THE Dashboard SHALL display with all saved subjects and topics unchanged.

### Requirement 4: Intro with reduced motion

**User Story:** As a user who prefers reduced motion, I want a static intro, so that I am not exposed to animation.

#### Acceptance Criteria

1. WHILE the Reduced_Motion_Preference is active, THE Intro SHALL display a static open book with all three lines of text fully visible (opacity 100%, not clipped or hidden) within 100 milliseconds of the Intro mounting.
2. WHILE the Reduced_Motion_Preference is active, THE Intro SHALL display an "Enter" button that is visible and keyboard-focusable within 100 milliseconds of the Intro mounting.
3. WHILE the Reduced_Motion_Preference is active, THE Intro SHALL run no CSS animation, no CSS transition, and no auto-advance timer, and SHALL remain displayed until the user activates the "Enter" button.
4. WHEN the user activates the "Enter" button by click, tap, or the Enter or Space key, THE Intro SHALL end and THE Dashboard SHALL display within 500 milliseconds.
5. WHEN the Intro ends, THE App SHALL preserve all subject and topic data stored in localStorage unchanged.
6. IF the Reduced_Motion_Preference is unavailable or cannot be read, THEN THE Intro SHALL treat the Reduced_Motion_Preference as inactive and display the animated intro.

### Requirement 5: Dashboard shell

**User Story:** As a user, I want a clear app-window dashboard, so that I can see my status and act quickly.

#### Acceptance Criteria

1. WHILE the page scrolls, THE Top_Bar SHALL remain fixed at the top edge of the viewport and stay fully visible above the page content.
2. THE Top_Bar SHALL display the logo and the text "Dead Week" at the left edge of the Top_Bar.
3. THE Top_Bar SHALL display, at the right side, a chip showing the subject count as a whole number from 0 to the total number of subjects, and a chip showing the number of whole days from today to the nearest upcoming exam date.
4. IF no subject has an upcoming exam date, THEN THE Top_Bar SHALL display a placeholder value (such as "—") in the days-to-exam chip instead of a number.
5. THE Top_Bar SHALL display the New_Subject_Button.
6. WHEN the user activates the New_Subject_Button, THE App SHALL open the Subject_Modal.
7. THE Hero_Strip SHALL display a heading of at most 40 characters, a tagline of at most 100 characters, and a Wisp greeting bubble with the exact text "Welcome back... N souls await." where N is the current subject count.
8. THE Stats_Row SHALL display four cards labelled Subjects, Topics left, Highest curse, and Next exam.
9. THE Stats_Row SHALL compute its values from the existing subject data and the existing curse values (each a number from 0 to 100) without modifying either.
10. IF no subjects exist, THEN THE Stats_Row SHALL display 0 for Subjects, 0 for Topics left, 0 for Highest curse, and a placeholder value (such as "—") for Next exam.
11. THE Subject_Grid SHALL be horizontally centered with a maximum width of 1100px.
12. WHILE the viewport width is below 600px (phone width), THE Subject_Grid SHALL display 1 column.
13. WHILE the viewport width is from 600px to 1023px (tablet width), THE Subject_Grid SHALL display 2 columns.
14. WHILE the viewport width is 1024px or greater (desktop width), THE Subject_Grid SHALL display 3 columns.
15. WHILE no subjects exist, THE Dashboard SHALL display the Empty_State with an inline SVG illustration and a "+ New Subject" call-to-action.
16. WHEN the user activates the Empty_State call-to-action, THE App SHALL open the Subject_Modal.

### Requirement 6: Subject modal behavior

**User Story:** As a user, I want to add a subject in a modal, so that the dashboard stays uncluttered.

#### Acceptance Criteria

1. THE App SHALL display zero add-subject form fields on the Dashboard while the Subject_Modal is closed.
2. WHEN the user activates the New_Subject_Button by click, tap, or the Enter or Space key, THE App SHALL open the Subject_Modal within 100 ms.
3. WHILE the viewport width is below 600px, THE App SHALL display the Floating_Add_Button.
4. WHEN the user activates the Floating_Add_Button by click, tap, or the Enter or Space key, THE App SHALL open the Subject_Modal within 100 ms.
5. WHEN the user presses the "N" key (case-insensitive, without Ctrl, Alt, or Meta modifiers) while the Subject_Modal is closed and focus is not in a text input, textarea, or editable element, THE App SHALL open the Subject_Modal within 100 ms.
6. WHILE focus is in a text input, textarea, or editable element, THE App SHALL ignore the "N" key shortcut and SHALL leave the typed character unchanged.
7. THE Subject_Modal SHALL be centered horizontally and vertically in the viewport, styled with a parchment or crypt panel appearance and a soft glow, and SHALL remain fully visible without horizontal scrolling at viewport widths from 320 px upward.
8. THE Subject_Modal SHALL expose `role="dialog"`, `aria-modal="true"`, and an `aria-labelledby` attribute referencing the id of a visible title element with non-empty text.
9. WHEN the Subject_Modal opens, THE Subject_Modal SHALL move keyboard focus to the first focusable element inside the dialog.
10. WHILE the Subject_Modal is open, THE Subject_Modal SHALL keep keyboard focus within the dialog, so that pressing Tab on the last focusable element moves focus to the first, and pressing Shift+Tab on the first moves focus to the last.
11. WHEN the user presses Escape while the Subject_Modal is open, THE Subject_Modal SHALL close without saving a subject.
12. WHEN the user clicks or taps the backdrop outside the Subject_Modal panel, THE Subject_Modal SHALL close without saving a subject.
13. WHEN the Subject_Modal closes by Escape, backdrop click, or successful subject submission, THE App SHALL return keyboard focus to the control that opened it.
14. IF the control that opened the Subject_Modal is no longer in the document when the Subject_Modal closes, THEN THE App SHALL move keyboard focus to the New_Subject_Button.
15. WHEN the Subject_Modal opens or closes, THE Subject_Modal SHALL animate with scale and fade for a duration between 150 ms and 300 ms.
16. WHILE the Reduced_Motion_Preference is active, THE Subject_Modal SHALL open and close with no scale animation and no fade animation.

### Requirement 7: Subject modal form

**User Story:** As a user, I want to enter a name, exam date, and topics in the modal, so that I can create a subject in one step.

#### Acceptance Criteria

1. THE Subject_Modal SHALL provide three fields, each with a visible text label: subject name, exam date, and topic.
2. WHEN the user presses Enter in the topic field or activates the topic "+" button with text containing at least 1 non-whitespace character, THE Subject_Modal SHALL trim the text, add it as a Topic_Chip, clear the topic field, and keep focus in the topic field.
3. WHEN the user activates the remove control of a Topic_Chip, THE Subject_Modal SHALL remove only that Topic_Chip and leave the other Topic_Chips unchanged.
4. IF the subject name is empty after trimming or longer than 100 characters, THEN THE Subject_Modal SHALL show an inline themed validation message associated with the subject name field, keep the modal open, and preserve all entered values.
5. IF the exam date is empty or not a valid calendar date, THEN THE Subject_Modal SHALL show an inline themed validation message associated with the exam date field, keep the modal open, and preserve all entered values.
6. IF a topic name is empty after trimming, longer than 100 characters, or matches an existing Topic_Chip (case-insensitive), THEN THE Subject_Modal SHALL show an inline themed validation message associated with the topic field, SHALL NOT add the Topic_Chip, and SHALL preserve the text in the topic field.
7. WHEN the user submits the form and the subject name and exam date are valid, THE Subject_Modal SHALL pass a `SubjectDraft` containing the trimmed name, the exam date, and the current Topic_Chips (0 or more) to the existing add-subject logic, close the modal, and clear all fields and Topic_Chips.
8. WHEN a subject is added, THE Subject_Grid SHALL animate the new Tombstone_Card rising from the ground, with a duration of 300 to 800 milliseconds.
9. WHILE the Reduced_Motion_Preference is active, THE Subject_Grid SHALL display the new Tombstone_Card in its final position without the rising animation.

### Requirement 8: Tombstone card content

**User Story:** As a user, I want each subject shown as a tombstone with a clear curse meter, so that I can see urgency at a glance.

#### Acceptance Criteria

1. THE Tombstone_Card SHALL render an arched stone shape using CSS or inline SVG, with a rounded top edge and a flat bottom edge.
2. THE Tombstone_Card SHALL display the subject name in a carved-style gothic heading font, positioned directly above the Curse_Meter.
3. THE Curse_Meter SHALL display the curse level as an integer between 0 and 100 inclusive, together with the Curse_State as text.
4. THE Curse_Meter SHALL convey the Curse_State through text and a distinct shape or icon for each Curse_State, in addition to color.
5. THE Curse_Meter SHALL scale its color intensity and glow strength monotonically with the curse level, so that a higher curse level never appears less intense than a lower one.
6. THE Tombstone_Card SHALL display the exam date and the Days_Left_Chip.
7. THE Tombstone_Card SHALL display topics as a checklist, each with a checkbox touch area of at least 44px by 44px.
8. THE Tombstone_Card SHALL provide an "add topic" input with a visible text label and a text contrast ratio of at least 4.5:1 against its background.
9. WHEN the user activates the delete control, THE Tombstone_Card SHALL display a confirm step offering a confirm action and a cancel action, and SHALL keep the subject until the user chooses one.
10. WHEN the user confirms the deletion, THE App SHALL delete the subject using the existing delete logic, remove its Tombstone_Card, and persist the change to localStorage.
11. WHEN the user cancels the deletion, THE Tombstone_Card SHALL dismiss the confirm step and keep the subject and its topics unchanged.
12. WHEN the pointer hovers a Tombstone_Card, THE Tombstone_Card SHALL lift upward with a transition lasting between 150ms and 300ms.
13. WHEN a Tombstone_Card first appears, THE Tombstone_Card SHALL play an entrance animation lasting between 300ms and 600ms.
14. WHILE the Reduced_Motion_Preference is active, THE Tombstone_Card SHALL omit the hover lift transition and the entrance animation.

### Requirement 9: Tombstone state effects

**User Story:** As a user, I want visual effects that match each curse state, so that rising danger feels tangible.

#### Acceptance Criteria

1. WHILE the Curse_State is Calm (curse level 0 to 25 inclusive), THE Tombstone_Card SHALL display a constant glow with no animation, no crack overlay, and no red aura.
2. WHILE the Curse_State is Flickering (curse level 26 to 50 inclusive), THE Tombstone_Card SHALL display a looping flickering light effect that varies glow intensity, with no crack overlay and no red aura.
3. WHILE the Curse_State is Cracked (curse level 51 to 75 inclusive), THE Tombstone_Card SHALL display a CSS crack overlay that does not block pointer interaction with the card's controls, with no red aura.
4. WHILE the Curse_State is Haunted (curse level 76 to 100 inclusive), THE Tombstone_Card SHALL display the CSS crack overlay and a looping pulsing red aura.
5. THE Tombstone_Card SHALL derive the Curse_State from the existing curse level, using the ranges in criteria 1 to 4, without changing the curse calculation or the stored curse level value.
6. WHEN the curse level changes so that the Curse_State changes, THE Tombstone_Card SHALL remove the effects of the previous state and display only the effects of the new state.
7. WHILE the Reduced_Motion_Preference is active, THE Tombstone_Card SHALL display the effects of its current Curse_State as static visuals, with the glow, crack overlay, and red aura still visible and with no flicker, pulse, or entrance animation.

### Requirement 10: Wisp behavior

**User Story:** As a user, I want a friendly ghost that reacts to my progress, so that studying feels lighter.

#### Acceptance Criteria

1. THE Wisp SHALL render as a white ghost in inline SVG.
2. THE Wisp SHALL float along a continuous wandering path with a vertical bobbing motion of no more than 12px, without abrupt jumps between positions.
3. WHEN the Intro ends, THE Wisp SHALL show its greeting in the Speech_Bubble and SHALL hide the greeting after a fixed delay of no more than 5 seconds.
4. WHILE the highest curse level is greater than 75, THE Wisp SHALL display a worried expression.
5. WHILE the highest curse level is 75 or less, THE Wisp SHALL display a smiling expression.
6. WHEN the user checks a topic, THE Wisp SHALL play a celebration animation lasting 1 second or less and the Speech_Bubble SHALL show "+10".
7. WHEN a subject becomes fully studied, THE Wisp SHALL display a happy expression and the Speech_Bubble SHALL show one happy line from the Wisp_Lines_Module.
8. WHEN the user clicks the Wisp body, THE Wisp SHALL spin one full turn and the Speech_Bubble SHALL show one line chosen at random from the 8 click lines of the Wisp_Lines_Module.
9. THE Wisp_Lines_Module SHALL contain exactly 8 click lines, each between 1 and 60 characters long.
10. THE Wisp SHALL set `pointer-events: none` on all elements except its body so that buttons and forms stay clickable.
11. THE Speech_Bubble SHALL have a text contrast ratio of at least 4.5:1 and SHALL use `aria-live="polite"`.
12. WHILE the Reduced_Motion_Preference is active, THE Wisp SHALL stay in a fixed position without wandering, bobbing, or spinning, and THE Speech_Bubble SHALL still update its text for greetings, reactions, and clicks.

### Requirement 11: Atmosphere

**User Story:** As a user, I want a subtle night backdrop, so that the mood is spooky without hurting readability.

#### Acceptance Criteria

1. THE Atmosphere_Layer SHALL render a night gradient, one glowing moon, between 20 and 60 twinkling stars, at least one slow fog layer with a loop duration of at least 20 seconds, between 3 and 8 faint white drifting wisps, and a ground strip along the bottom edge of the viewport, using CSS or inline SVG only and no external image or network requests.
2. THE Atmosphere_Layer SHALL sit behind all Dashboard content, SHALL cover the full viewport width and height at viewport widths from 320 px to 1920 px, and SHALL NOT capture pointer events.
3. THE App SHALL keep a contrast ratio of at least 4.5:1 for body text and at least 3:1 for large text (18 pt or larger, or 14 pt bold or larger) against the rendered Atmosphere_Layer elements behind it, including the moon, fog, and wisps at their brightest animation frame.
4. WHILE the Reduced_Motion_Preference is active, THE Atmosphere_Layer SHALL render the night gradient, moon, stars, fog, wisps, and ground strip in a static state, with twinkle, fog, and drift animations all stopped (animation duration of 0 s or animation none).
5. IF the Atmosphere_Layer fails to render any of its elements, THEN THE App SHALL continue to display all Dashboard content and controls as usable, on the page's plain dark background.

### Requirement 12: Buttons, accessibility, and responsiveness

**User Story:** As a user on any device or input method, I want accessible, consistent controls, so that I can use the app comfortably.

#### Acceptance Criteria

1. THE App SHALL style every primary button with a glowing orange fill and every secondary button with a purple outline.
2. THE App SHALL provide a visually distinct hover state, active state, and focus-visible state for every button, where each state differs from the default state in at least one of fill, outline, or glow, and the focus-visible indicator is at least 2px thick.
3. THE App SHALL size every Touch_Target to at least 44px by 44px.
4. THE App SHALL meet a text contrast ratio of at least 4.5:1 for body text (text smaller than 18px regular or 14px bold) and at least 3:1 for large text and UI component boundaries.
5. THE App SHALL provide a non-empty accessible name for every control and associate every input with a visible or programmatically linked label.
6. THE App SHALL allow every feature to be operated by keyboard alone, using Tab and Shift+Tab to move focus in a logical order matching visual order, and Enter or Space to activate buttons.
7. WHILE the Reduced_Motion_Preference is active, THE App SHALL disable every non-essential animation and transition, where non-essential means any motion that is purely decorative and not required to convey state or information.
8. WHILE the viewport width is 360px, 768px, or 1280px, THE App SHALL display all content with no horizontal scrolling.

### Requirement 13: Data integrity and scope

**User Story:** As a maintainer, I want the redesign limited to presentation, so that existing data and behavior stay safe.

#### Acceptance Criteria

1. THE App SHALL produce the same curse level (a number from 0 to 100) as before the redesign for any given subject, using the existing curse calculation, data models, and localStorage read/write logic without modification.
2. WHEN the App loads with subjects saved in localStorage before the redesign, THE App SHALL display every saved subject and topic with the same curse level, name, and topic completion state that were stored, and SHALL NOT alter the stored data during load.
3. IF localStorage data saved before the redesign is missing or cannot be parsed, THEN THE App SHALL behave exactly as the existing localStorage logic does today and SHALL NOT block use of the App.
4. THE App SHALL implement the redesign as small, well-named components, each in its own file with one exported component.
5. THE App SHALL include only the features listed in these requirements.
6. WHEN `npm run build` is run, THE App SHALL complete with exit code 0, zero TypeScript errors, and zero build errors.
