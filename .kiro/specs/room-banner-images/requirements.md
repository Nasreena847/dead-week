# Requirements Document

## Introduction

The Coven Study Hub room cards currently show an inline SVG scene at the top. This feature makes each card show an illustrated photo banner (`/rooms/<id>.jpg`), edge to edge, with the existing SVG scene as a fallback when the image is missing. Card layout is unchanged apart from the image.

## Glossary

- **RoomBanner**: The React component in `src/components/RoomBanner.tsx` that renders the banner at the top of a room card.
- **Room_Id**: One of `catacomb`, `calculus`, `alchemy`, `organ`.
- **Banner_Image**: The file `rooms/<Room_Id>.jpg` served from the `public` folder.
- **SVG_Scene**: The existing inline SVG illustration rendered per Room_Id.
- **Banner_Area**: The top region of a room card occupied by the RoomBanner, at its current height.

## Requirements

### Requirement 1: Photo banners

**User Story:** As a student, I want room cards to show illustrated haunted-room images, so that the Coven Study Hub looks atmospheric.

#### Acceptance Criteria

1. THE RoomBanner SHALL render an `img` element whose `src` is `import.meta.env.BASE_URL` followed by `rooms/<Room_Id>.jpg`.
2. THE RoomBanner SHALL set `alt` to an empty string, `loading` to `lazy` and `decoding` to `async` on the `img` element.
3. THE RoomBanner SHALL size the `img` element to fill the Banner_Area edge to edge with `object-fit: cover` at the same height as the current banner.
4. THE RoomBanner SHALL render the Banner_Image from a local path without any network or external URL.
5. THE RoomBanner SHALL keep its existing class names.

### Requirement 2: SVG fallback

**User Story:** As a student, I want the card to still look right when an image is missing, so that the hub never shows a broken picture.

#### Acceptance Criteria

1. IF the Banner_Image fails to load, THEN THE RoomBanner SHALL render the SVG_Scene for the same Room_Id in place of the `img` element.
2. THE RoomBanner SHALL retain the SVG_Scene code for every Room_Id.

### Requirement 3: Readable badge

**User Story:** As a student, I want the ghost-count badge to stay readable over the image, so that I can see how many ghosts are in a room.

#### Acceptance Criteria

1. THE RoomBanner SHALL display a dark gradient overlay across the bottom of the Banner_Area.
2. THE RoomBanner SHALL render the overlay beneath the ghost-count badge in stacking order.

### Requirement 4: Decorative banner

**User Story:** As a screen reader user, I want decorative banners ignored, so that room cards read cleanly.

#### Acceptance Criteria

1. THE RoomBanner SHALL set `aria-hidden="true"` on its wrapper element.

### Requirement 5: Image folder guidance

**User Story:** As a developer, I want to know where to put the images, so that I can add them.

#### Acceptance Criteria

1. THE project SHALL include `public/rooms/README.md` stating that `catacomb.jpg`, `calculus.jpg`, `alchemy.jpg` and `organ.jpg` belong in that folder, at about 600x340 pixels in landscape orientation.
2. WHEN the existing Coven tests run, THE RoomBanner SHALL keep them passing.
