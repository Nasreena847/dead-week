# Requirements Document

## Introduction

This feature is a full visual and presentation overhaul of the Dead Week React/Vite app. The overhaul targets layout, typography, component styling, atmospheric effects, and interaction polish. It is strictly a presentation-layer change: no curse-level calculation logic, data models, or localStorage persistence logic may be altered. The goal is a cohesive dark Halloween aesthetic that is accessible, responsive, and free of horizontal scroll at 360 px, 768 px, and 1280 px breakpoints.

## Glossary

- **App**: The Dead Week React single-page application.
- **Graveyard**: The container that renders all subject tombstone cards.
- **Tombstone**: The card component representing one subject.
- **AddSubjectForm**: The form panel used to create a new subject.
- **AddTopicForm**: The inline form inside a Tombstone used to add a topic to a subject.
- **CurseMeter**: The new visual component that replaces CurseLevelBadge, displaying a prominent bar or ring with numeric label.
- **TombstoneState**: One of four derived states — `calm`, `flickering`, `cracked`, `haunted` — computed from `curseLevel` by the existing `getTombstoneState` utility.
- **AtmosphereLayer**: The decorative full-viewport background layer containing the night-sky gradient, glowing moon, fog, ground strip, and floating ghost illustrations.
- **DaysLeft**: A derived display value — the integer number of calendar days between today and a subject's exam date (negative values displayed as "0 days left" or "Exam passed").
- **ReducedMotion**: The OS/browser preference `prefers-reduced-motion: reduce`.

---

## Requirements

### Requirement 1: Centered Layout and Maximum Width

**User Story:** As a student, I want the app content centered with a comfortable reading width, so that the interface does not stretch awkwardly on wide monitors.

#### Acceptance Criteria

1. THE App SHALL constrain its main content column to a maximum width of 1100 px and center it horizontally within the viewport.
2. THE App SHALL apply the 1100 px maximum-width constraint at all viewport widths, so that no content overflows horizontally.
3. THE App SHALL display no horizontal scrollbar at viewport widths of 360 px, 768 px, and 1280 px.

---

### Requirement 2: Header with Title and Tagline

**User Story:** As a visitor, I want a styled header with the app title and a short spooky tagline, so that the theme and purpose of the app are immediately clear.

#### Acceptance Criteria

1. THE App SHALL render a page header containing the text "Dead Week" in the gothic display font and a one-line spooky tagline in the body font.
2. THE App SHALL display the "Dead Week" heading using the existing `--font-display` CSS variable (Creepster / gothic fallback).
3. THE App SHALL display the tagline in a muted colour that meets a 3:1 minimum contrast ratio against the header background.

---

### Requirement 3: Add Subject Form Panel

**User Story:** As a student, I want the Add Subject form to appear as a distinct, styled panel, so that it feels like a special in-theme interface element rather than a plain form.

#### Acceptance Criteria

1. THE AddSubjectForm SHALL be rendered inside a centered panel with a maximum width of 480 px.
2. THE AddSubjectForm panel SHALL display a subtle border with a colour-accent glow, evoking a gothic crypt-door or parchment aesthetic.
3. THE AddSubjectForm SHALL render all labels left-aligned and all text inputs at full width within the panel.
4. THE AddSubjectForm SHALL display validation error messages in the theme's error colour (`--color-error`) with sufficient contrast against the panel background.
5. WHEN a form field has a validation error, THE AddSubjectForm SHALL display an error message adjacent to that field.

---

### Requirement 4: Responsive Subject Grid

**User Story:** As a student, I want subjects laid out in a grid that adapts to my screen size, so that I can view multiple subjects side by side on larger screens and a clean single column on mobile.

#### Acceptance Criteria

1. THE Graveyard SHALL render subjects in a single-column layout at viewport widths below 640 px.
2. THE Graveyard SHALL render subjects in a two-column layout at viewport widths between 640 px and 1023 px.
3. THE Graveyard SHALL render subjects in a layout of three or more columns at viewport widths of 1024 px and above.
4. THE Graveyard SHALL maintain consistent gap spacing between tombstone cards at all breakpoints.

---

### Requirement 5: Empty-State Graveyard

**User Story:** As a student with no subjects added yet, I want to see a friendly empty-state message with a ghost illustration, so that the page does not feel blank or broken.

#### Acceptance Criteria

1. WHEN the subjects list is empty, THE Graveyard SHALL display the message "The graveyard is empty... for now".
2. WHEN the subjects list is empty, THE Graveyard SHALL display a small ghost illustration rendered using CSS or inline SVG, without any external image files.
3. WHEN subjects are present, THE Graveyard SHALL not display the empty-state message or ghost illustration.

---

### Requirement 6: Tombstone Card Visual Design

**User Story:** As a student, I want each subject card to look like a gothic tombstone, so that the visual design reinforces the Halloween theme.

#### Acceptance Criteria

1. THE Tombstone SHALL render with an arched top using CSS `border-radius` values that produce a tombstone silhouette on the upper corners.
2. THE Tombstone SHALL apply a CSS-gradient stone texture to the card background.
3. THE Tombstone SHALL apply an inner shadow to reinforce the carved-stone depth effect.
4. THE Tombstone SHALL render the subject name with a carved text-shadow effect using the gothic display font.
5. THE Tombstone SHALL display the subject's exam date in a human-readable format.
6. THE Tombstone SHALL display a "days left" label computed from the difference between today's date and the subject's `examDate`.
7. WHEN the exam date has already passed, THE Tombstone SHALL display "Exam passed" instead of a days-left count.

---

### Requirement 7: Topic Checklist Styling

**User Story:** As a student, I want topics to appear as a clearly styled checklist inside the tombstone card, so that I can easily read and interact with them.

#### Acceptance Criteria

1. THE TopicList SHALL render topics as a checklist with checkboxes that are at least 20 px × 20 px in size.
2. THE TopicItem SHALL visually distinguish a studied topic from an unstudied topic using strikethrough text and a muted colour on the topic name.
3. THE AddTopicForm input SHALL display a visible border with at least 1 px width in a contrasting colour.
4. THE AddTopicForm input SHALL display a focus outline that is at least 2 px wide and uses the `--color-accent` colour when focused.
5. THE TopicItem remove button SHALL remain visible within the card but use a muted appearance by default, transitioning to a distinct hover colour on pointer hover.

---

### Requirement 8: Delete-Subject Confirmation Step

**User Story:** As a student, I want a confirmation step before a subject is deleted, so that I do not accidentally lose my study data.

#### Acceptance Criteria

1. WHEN the user activates the delete-subject control, THE Tombstone SHALL present a confirmation prompt before invoking the delete action.
2. WHEN the user confirms deletion, THE Tombstone SHALL invoke the `onDelete` callback to remove the subject.
3. WHEN the user cancels deletion, THE Tombstone SHALL dismiss the confirmation prompt and take no further action.
4. THE delete-subject control SHALL use a visually subtle default appearance and a distinct hover state.

---

### Requirement 9: Curse Meter Component

**User Story:** As a student, I want a prominent visual meter showing the curse level of each subject, so that I can immediately grasp how much danger I am in.

#### Acceptance Criteria

1. THE CurseMeter SHALL replace the existing CurseLevelBadge in each Tombstone.
2. THE CurseMeter SHALL display the numeric curse level (0–100) alongside the visual meter element.
3. THE CurseMeter SHALL display the current TombstoneState as a text label ("Calm", "Flickering", "Cracked", or "Haunted"), so that the state is not communicated by colour alone.
4. THE CurseMeter SHALL apply a colour and glow that reflects the TombstoneState: a purple/green tint for `calm`, an orange tint for `flickering`, a red-orange tint for `cracked`, and a deep-red tint for `haunted`.
5. THE CurseMeter visual element (bar or ring) SHALL scale proportionally to the 0–100 curse-level value.
6. THE CurseMeter SHALL be accessible: the container SHALL carry an `aria-label` that includes both the numeric curse level and the state label.

---

### Requirement 10: Tombstone State Visual Effects

**User Story:** As a student, I want the tombstone card to visually change based on its curse state, so that high-stress subjects are immediately distinguishable.

#### Acceptance Criteria

1. WHEN `TombstoneState` is `calm`, THE Tombstone SHALL render with a clean, static stone appearance and no animation.
2. WHEN `TombstoneState` is `flickering`, THE Tombstone SHALL apply a looping opacity/brightness flicker animation cycling at 1–3 times per second.
3. WHEN `TombstoneState` is `cracked`, THE Tombstone SHALL display a CSS crack-line overlay on top of the card without animation.
4. WHEN `TombstoneState` is `haunted`, THE Tombstone SHALL apply a pulsing red aura (box-shadow animation) and display a floating CSS/SVG ghost element within the card.
5. IF `ReducedMotion` is active, THEN THE Tombstone SHALL disable all looping animations while preserving static visual state indicators (glow colours, crack overlays, ghost element).

---

### Requirement 11: Atmospheric Background

**User Story:** As a student, I want the page background to feel like a spooky night scene, so that the overall experience is immersive.

#### Acceptance Criteria

1. THE AtmosphereLayer SHALL render a dark gradient night-sky background spanning the full viewport.
2. THE AtmosphereLayer SHALL include a glowing moon element built with CSS or inline SVG, without using external image files.
3. THE AtmosphereLayer SHALL include at least two fog layers that drift horizontally using CSS animation.
4. THE AtmosphereLayer SHALL include a ground strip at the bottom of the viewport.
5. THE AtmosphereLayer SHALL include at least two faint floating ghost shapes built with CSS or inline SVG, without external image files.
6. IF `ReducedMotion` is active, THEN THE AtmosphereLayer SHALL freeze or remove all fog and ghost animations.
7. THE AtmosphereLayer SHALL be positioned behind all interactive content and SHALL NOT intercept pointer events.

---

### Requirement 12: Button and Interaction Styling

**User Story:** As a student, I want buttons to be visually consistent, clearly interactive, and easy to use on touch devices, so that the interface feels polished and accessible.

#### Acceptance Criteria

1. THE App primary action buttons (e.g., "Add Subject", "Add Topic") SHALL use a glowing orange background (`--color-accent`) with a purple hover state.
2. THE App secondary and ghost buttons SHALL use an outlined purple style matching `--color-border` / `--color-surface-2`.
3. ALL interactive buttons SHALL have a minimum touch target size of 44 px × 44 px.
4. ALL interactive buttons SHALL display a `focus-visible` outline of at least 2 px using `--color-accent`.
5. ALL interactive buttons SHALL apply smooth transitions of 150 ms or less on colour, opacity, and box-shadow changes.
6. THE AddSubjectForm "+" topic button and the "Add Subject" submit button SHALL be visually consistent in height and padding within the form.

---

### Requirement 13: Typography and Font Loading

**User Story:** As a student, I want the gothic display font used for headings and a clean readable font for body text, so that the theme is consistent and the content remains legible.

#### Acceptance Criteria

1. THE App SHALL load the Creepster font from Google Fonts for all heading elements (`h1`–`h4`).
2. THE App SHALL use a system sans-serif font stack for all body text, matching the existing `--font-body` variable.
3. THE App SHALL not introduce additional font families beyond Creepster and the system body stack.

---

### Requirement 14: Accessibility and Contrast

**User Story:** As a student using assistive technologies or high-contrast needs, I want the interface to be fully navigable by keyboard and to meet minimum contrast requirements, so that I can use the app regardless of my abilities.

#### Acceptance Criteria

1. THE App SHALL maintain a minimum contrast ratio of 4.5:1 for all body text against its background.
2. THE App SHALL maintain a minimum contrast ratio of 3:1 for all large text (18 px bold or 24 px regular) and UI components against their backgrounds.
3. ALL form inputs SHALL have an associated `<label>` element or an `aria-label` attribute.
4. ALL icon-only or symbol buttons SHALL carry an `aria-label` describing their action.
5. THE App SHALL support full keyboard navigation: all interactive elements SHALL be reachable and operable via Tab and Enter/Space keys.
6. IF `ReducedMotion` is active, THEN THE App SHALL disable or reduce all decorative animations across every component.
