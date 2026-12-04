# Implementation Plan: Room Banner Images

## Overview

Render photo banners on Coven room cards with the existing SVG scene as a fallback, then verify with the type checker and Coven tests.

## Tasks

- [x] 1.1 Show photo banners on room cards with SVG fallback
  - In `src/components/RoomBanner.tsx`, move the existing SVG into an internal `RoomBannerSvg` component (keep the SVG code and `room-banner` class)
  - Render a wrapper with `aria-hidden="true"` containing `<img src={`${import.meta.env.BASE_URL}rooms/${scene}.jpg`} alt="" loading="lazy" decoding="async">` and a bottom dark gradient overlay div
  - Add an `onError` state that swaps the `img` for `RoomBannerSvg`
  - Add CSS in the existing Coven room card stylesheet: `object-fit: cover`, same banner height, overlay beneath the ghost-count badge
  - Create `public/rooms/README.md` explaining that `catacomb.jpg`, `calculus.jpg`, `alchemy.jpg` and `organ.jpg` (about 600x340, landscape) go in that folder
  - Do not change `README.md` or the card layout beyond the image
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 3.1, 3.2, 4.1, 5.1, 5.2_

- [x] 2. Final checkpoint - tsc and Coven tests
  - Run `node node_modules/typescript/bin/tsc -b`
  - Run `npx vitest --run src/components/CovenHubPage src/components/RoomBanner src/components/RoomCard src/components/RoomGrid`
  - Ensure all tests pass, ask the user if questions arise.
  - _Requirements: 5.2_

## Notes

- No optional tasks. Images are supplied by the user; the SVG fallback covers missing files.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] }
  ]
}
```
