# Requirements Document

## Introduction

In the mobile slide-in drawer on short viewports, the Sidebar logo block, user card and footer consume the full height. The nav shrinks to one clipped row and four of five nav items are hidden. This fix makes the Sidebar compact and keeps every nav item visible. Only CSS changes are in scope.

## Glossary

- **Sidebar**: The Grimoire navigation column rendered by `Sidebar.tsx`, both permanent (>=1024px) and inside the drawer.
- **Drawer**: The slide-in container `.sidebar-drawer__panel` that holds the Sidebar below 1024px.
- **Nav**: The list of five navigation items: Grimoire, Tombstones, Haunted Cauldron, Witching Hour, Coven Study Hub.
- **Compact_Viewport**: A viewport with a height of 700px or less, or the Sidebar inside the Drawer.
- **Touch_Target**: An interactive control of the Sidebar.

## Requirements

### Requirement 1: All nav items visible

**User Story:** As a student on a small phone, I want all five nav items visible, so that I can reach every page from the drawer.

#### Acceptance Criteria

1. THE Sidebar SHALL display all five Nav items fully, without clipping, at viewport sizes of 320x568 and above, in both the Drawer and the permanent Sidebar.
2. THE Sidebar SHALL size the Nav to at least its content height.

### Requirement 2: Whole column scrolls

**User Story:** As a student on a short screen, I want the whole sidebar to scroll when it is too tall, so that no control becomes unreachable.

#### Acceptance Criteria

1. IF the Sidebar content is taller than the Sidebar height, THEN THE Sidebar SHALL scroll the whole column vertically.

### Requirement 3: Compact layout

**User Story:** As a student on a small screen, I want a compact sidebar, so that the logo, user card and footer leave room for the Nav.

#### Acceptance Criteria

1. WHILE the viewport is a Compact_Viewport, THE Sidebar SHALL show the user card with a smaller avatar, reduced padding, a single-line truncated name and no italic quote.
2. WHILE the viewport is a Compact_Viewport, THE Sidebar SHALL use reduced gaps and a compact footer.
3. THE Sidebar SHALL keep each Touch_Target at a height of at least 44px.

### Requirement 4: Desktop unchanged

**User Story:** As a desktop user, I want the desktop sidebar to stay as it is, so that this fix causes no regression.

#### Acceptance Criteria

1. WHERE the viewport width is 1024px or more, THE Sidebar SHALL remain a full-height sticky column.
2. THE Sidebar SHALL keep all existing class names and aria labels.
