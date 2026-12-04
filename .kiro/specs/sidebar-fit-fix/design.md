# Design Document

## Overview

This is a CSS-only fix in `src/styles/sidebar.css`. `Sidebar.tsx` changes only if strictly needed, and class names and aria labels stay unchanged. The language is CSS.

## Architecture

The Sidebar column becomes the single scroll container.

- `.sidebar`: replace `overflow: hidden` with `overflow-x: hidden; overflow-y: auto`.
- `.sidebar > *`: `flex-shrink: 0`, so no child shrinks.
- `.sidebar > nav`: `flex: none`, with no `min-height: 0` and no own overflow. The Nav always renders at its content height.
- `.sidebar__footer` keeps `margin-top: auto`, so it sits at the bottom when there is spare room.
- `.sidebar-drawer__panel` keeps `height: 100dvh`, so the scroll happens inside `.sidebar`.
- The permanent Sidebar at >=1024px keeps its sticky, full-height rules.

## Components and Interfaces

Apply one shared rule set to `.sidebar-drawer__panel .sidebar` and to `@media (max-height: 700px) .sidebar`:

- Smaller padding and gaps.
- Logo badge and avatar 36px, logo title 1.25rem.
- User card: `align-items: center`, small padding, name with `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`, children with `min-width: 0`, and `.sidebar__quote` hidden.
- Footer: smaller gap and smaller surge row padding.
- Nav items, `.sidebar__switch` and `.sidebar__help` keep `var(--touch-target)` (44px).

## Data Models

None. No state or storage changes.

## Wisp stacking

`.wisp-dock` is z-index 40, below the Drawer at 50. No bubble or toast element in `wisp.css` uses a higher z-index, so no change is needed.

## Testing Strategy

Existing Sidebar, AppShell and App tests plus `tsc -b`. Layout is CSS only, so no property tests apply and the design has no Correctness Properties.

## Error handling

There are no runtime paths. A layout regression would show up as clipped Nav items, which the existing Sidebar tests catch by role and label.
