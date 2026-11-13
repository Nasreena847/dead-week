# Requirements Document

## Introduction

Wisp-mascot-polish is a presentation-only visual upgrade for Dead Week. It adds a friendly ghost mascot named Wisp (inline SVG) that wanders, greets, and reacts to study progress, and it polishes the layout: centered app, header, tombstone cards, curse meter, background wisps, buttons, empty states, and an intro animation. The curse calculation, data models, and localStorage logic are not changed. The design follows the steering file (dark spooky Halloween palette, mobile-friendly, small well-named components, curse level always 0 to 100).

## Glossary

- **Dead_Week_App**: The React and Vite web application.
- **Wisp**: The white ghost mascot drawn as inline SVG.
- **Wisp_Messages_Module**: The single small source module holding all Wisp text (greetings, reaction lines, click lines).
- **Speech_Bubble**: The text bubble with a tail shown next to Wisp.
- **Highest_Curse**: The largest curse level among all subjects, a number from 0 to 100, read from existing data.
- **Calm_Threshold**: A Highest_Curse of 25 or less, matching the existing calm tombstone state.
- **Worried_Threshold**: A Highest_Curse of more than 75, matching the existing haunted tombstone state.
- **Subject**: A study subject card with topics and a curse level.
- **Tombstone_Card**: The card showing one Subject.
- **Curse_Meter**: The bar on a Tombstone_Card showing the curse level.
- **State_Label**: One of Calm, Flickering, Cracked, or Haunted, derived from the existing tombstone state.
- **Background_Wisps**: Faint white translucent shapes drifting behind the content.
- **Reduced_Motion**: The user setting matched by the CSS media query prefers-reduced-motion: reduce.
- **Primary_Button**: A button with a glowing orange style.
- **Secondary_Button**: A button with a purple outline style.
- **Fully_Studied**: A Subject whose topics are all checked, per existing data.
- **Intro_Animation**: The page-load sequence where the title fades in and then cards rise one by one.

## Requirements

### Requirement 1: Wisp Appearance

**User Story:** As a student, I want a friendly ghost mascot, so that the app feels welcoming.

#### Acceptance Criteria

1. THE Dead_Week_App SHALL render Wisp as an inline SVG with a white body, a soft glow, simple eyes, a blush, and a wavy tail.
2. THE Dead_Week_App SHALL render Wisp without any image file.
3. THE Dead_Week_App SHALL give Wisp an accessible name through a title or aria-label on the SVG.

### Requirement 2: Idle Wandering

**User Story:** As a student, I want Wisp to float around the page, so that the app feels alive.

#### Acceptance Criteria

1. WHILE Wisp is idle, THE Dead_Week_App SHALL move Wisp along a smooth wandering path across the page using CSS keyframes that animate only the transform property.
2. WHILE Wisp is idle, THE Dead_Week_App SHALL apply a bobbing motion to Wisp.
3. WHILE Wisp moves horizontally, THE Dead_Week_App SHALL tilt Wisp in the direction of movement.
4. THE Dead_Week_App SHALL set pointer-events to none on the Wisp container and pointer-events to auto on the Wisp body only.
5. THE Dead_Week_App SHALL keep the Wisp container from intercepting clicks on forms and buttons.

### Requirement 3: Greeting

**User Story:** As a student, I want Wisp to greet me on load, so that I know how many subjects await.

#### Acceptance Criteria

1. WHEN the page loads and at least one Subject exists, THE Dead_Week_App SHALL move Wisp to the header area and show a Speech_Bubble reading "Welcome back... N souls await.", where N is the number of Subjects.
2. WHEN the page loads and no Subject exists, THE Dead_Week_App SHALL move Wisp to the header area and show a Speech_Bubble reading "It's quiet here... add a subject to begin."
3. WHEN the greeting has been visible for 4 seconds, THE Dead_Week_App SHALL hide the Speech_Bubble and return Wisp to wandering.

### Requirement 4: Reactions

**User Story:** As a student, I want Wisp to react to my progress, so that I get feedback on my study state.

#### Acceptance Criteria

1. WHILE Highest_Curse is at or below the Calm_Threshold, THE Dead_Week_App SHALL show Wisp with a smiling calm expression.
2. WHILE Highest_Curse is above the Worried_Threshold, THE Dead_Week_App SHALL show Wisp with wide eyes and a worried expression.
3. WHEN Highest_Curse rises above the Worried_Threshold, THE Dead_Week_App SHALL show a Speech_Bubble with a worried line such as "The exam is close!".
4. WHEN a topic is checked, THE Dead_Week_App SHALL play a small spin on Wisp and show "+10" in the Speech_Bubble.
5. WHEN a Subject becomes Fully_Studied, THE Dead_Week_App SHALL show Wisp with a happy expression and a Speech_Bubble with a happy line.
6. THE Dead_Week_App SHALL read curse levels and topic state from existing data without modifying the curse calculation, data models, or localStorage logic.

### Requirement 5: Click Interaction

**User Story:** As a student, I want to click Wisp, so that it plays with me.

#### Acceptance Criteria

1. WHEN the user clicks Wisp, THE Dead_Week_App SHALL spin Wisp and show a Speech_Bubble containing one line chosen at random from a list of 8 lines.
2. THE Wisp_Messages_Module SHALL contain exactly 8 click lines.
3. WHERE keyboard access is provided, THE Dead_Week_App SHALL let the user activate Wisp with the Enter key and the Space key.

### Requirement 6: Speech Bubble

**User Story:** As a student, I want readable speech bubbles, so that I can follow what Wisp says.

#### Acceptance Criteria

1. THE Speech_Bubble SHALL have a text-to-background contrast ratio of at least 4.5:1.
2. THE Speech_Bubble SHALL display a tail pointing toward Wisp.
3. WHEN a Speech_Bubble appears, THE Dead_Week_App SHALL fade the Speech_Bubble in, and WHEN a Speech_Bubble is dismissed, THE Dead_Week_App SHALL fade the Speech_Bubble out.
4. THE Speech_Bubble SHALL expose its text in a region with aria-live set to "polite".

### Requirement 7: Reduced Motion

**User Story:** As a student sensitive to motion, I want Wisp to stay still, so that the app is comfortable to use.

#### Acceptance Criteria

1. WHILE Reduced_Motion is active, THE Dead_Week_App SHALL hold Wisp still in a fixed corner of the viewport.
2. WHILE Reduced_Motion is active, THE Dead_Week_App SHALL update the Speech_Bubble text for greetings, reactions, and clicks without moving or spinning Wisp.
3. WHILE Reduced_Motion is active, THE Dead_Week_App SHALL disable the Background_Wisps drift and the Intro_Animation movement.

### Requirement 8: Message Module

**User Story:** As a maintainer, I want all Wisp text in one place, so that I can edit it easily.

#### Acceptance Criteria

1. THE Wisp_Messages_Module SHALL contain all greeting, worried, celebration, happy, and click texts used by Wisp.
2. THE Dead_Week_App SHALL import every Wisp text from the Wisp_Messages_Module and define no Wisp text elsewhere.

### Requirement 9: Page Layout and Header

**User Story:** As a student, I want a centered, polished layout, so that the app looks professional.

#### Acceptance Criteria

1. THE Dead_Week_App SHALL center the main content with a maximum width of 1100px.
2. THE Dead_Week_App SHALL center the Subject grid within the main content.
3. THE Dead_Week_App SHALL render a header containing the title, a short tagline, and a subtle divider.
4. THE Dead_Week_App SHALL render headings in a gothic-style font and body text in a readable font.

### Requirement 10: Tombstone Card and Curse Meter

**User Story:** As a student, I want clear cards, so that I can read each subject's curse at a glance.

#### Acceptance Criteria

1. THE Tombstone_Card SHALL stack the Subject title above the Curse_Meter.
2. THE Curse_Meter SHALL be at least 16px tall and span the full width of the card content area.
3. WHEN the curse level is 0, THE Curse_Meter SHALL display a visible empty track.
4. THE Tombstone_Card SHALL display the numeric curse level and the State_Label beside the Curse_Meter.
5. THE Dead_Week_App SHALL derive the State_Label from the existing tombstone state function.
6. WHEN a Subject has no topics, THE Tombstone_Card SHALL display a friendly empty-state message.

### Requirement 11: Background Wisps

**User Story:** As a student, I want a subtle atmospheric background, so that the page feels spooky without distraction.

#### Acceptance Criteria

1. THE Dead_Week_App SHALL render Background_Wisps as faint white translucent shapes in place of the green background ghosts.
2. THE Dead_Week_App SHALL drift the Background_Wisps slowly behind the content using transform animation.
3. THE Background_Wisps SHALL have pointer-events set to none.

### Requirement 12: Spacing and Buttons

**User Story:** As a student, I want consistent controls, so that the app is easy to use on touch devices.

#### Acceptance Criteria

1. THE Dead_Week_App SHALL define a single spacing scale as CSS custom properties and use the scale for margins and padding in the changed components.
2. THE Primary_Button SHALL use a glowing orange style.
3. THE Secondary_Button SHALL use a purple outline style.
4. THE Dead_Week_App SHALL give every button and other interactive control a minimum touch target of 44px by 44px.

### Requirement 13: Intro Animation

**User Story:** As a student, I want a short intro, so that the app feels polished on load.

#### Acceptance Criteria

1. WHEN the page loads, THE Dead_Week_App SHALL fade in the title.
2. WHEN the title fade-in completes, THE Dead_Week_App SHALL raise the Tombstone_Cards into view one at a time with a staggered delay.
3. THE Intro_Animation SHALL complete within 3 seconds for up to 10 Tombstone_Cards.

### Requirement 14: Responsiveness

**User Story:** As a student on any device, I want the app to fit my screen, so that I can use it anywhere.

#### Acceptance Criteria

1. THE Dead_Week_App SHALL display without horizontal scrolling at viewport widths of 360px, 768px, and 1280px.
2. THE Dead_Week_App SHALL keep all text readable and all controls usable at viewport widths of 360px, 768px, and 1280px.
3. THE Speech_Bubble SHALL remain fully inside the viewport at a width of 360px.

### Requirement 15: Scope and Build

**User Story:** As a maintainer, I want the change limited to presentation, so that existing behavior stays intact.

#### Acceptance Criteria

1. THE Dead_Week_App SHALL keep the curse calculation, data models, and localStorage logic unchanged.
2. THE Dead_Week_App SHALL add no features beyond those listed in this document.
3. WHEN the command `npm run build` is run, THE Dead_Week_App SHALL build without errors.
4. WHEN the existing test suite is run, THE Dead_Week_App SHALL pass all tests unrelated to replaced presentation markup.
