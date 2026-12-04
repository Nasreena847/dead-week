# Implementation Plan: Sidebar Fit Fix

## Overview

Make the Sidebar column the single scroll container, stop the nav from shrinking, and compact the logo, user card and footer in the drawer and on short viewports. The change is CSS only.

## Tasks

- [x] 1. Fix sidebar fit
  - [x] 1.1 Fix sidebar layout on short and narrow viewports
    - In `src/styles/sidebar.css`, set `.sidebar` to `overflow-x: hidden; overflow-y: auto` and give `.sidebar > *` `flex-shrink: 0`
    - Set `.sidebar > nav` to `flex: none` and remove its `min-height: 0` and `overflow-y: auto`
    - Add compact rules for `.sidebar-drawer__panel .sidebar` and `@media (max-height: 700px)`: smaller padding and gaps, 36px avatar and logo badge, single-line truncated user name, hidden `.sidebar__quote`, compact footer and surge row
    - Keep interactive controls at 44px or more and leave the >=1024px sticky full-height rules unchanged
    - Keep all class names and aria labels; edit `src/components/Sidebar.tsx` only if strictly needed
    - _Requirements: 1.1, 1.2, 2.1, 3.1, 3.2, 3.3, 4.1, 4.2_

- [x] 2. Final checkpoint - tsc and Sidebar-related tests
  - Run `node node_modules/typescript/bin/tsc -b`
  - Run `npx vitest --run src/components/Sidebar src/components/AppShell src/App`
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Each task references specific requirements for traceability.
- The Wisp z-index needs no change: `.wisp-dock` is 40 and the drawer is 50.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] }
  ]
}
```
