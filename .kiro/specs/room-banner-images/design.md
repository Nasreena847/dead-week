# Design Document

## Overview

`RoomBanner` becomes a wrapper `div` containing an `img` and a bottom gradient overlay. A `failed` state, set by the image `onError`, swaps the `img` for the existing SVG scene. Language: TypeScript (React, Vite).

## Architecture

```
RoomBanner({ scene })
 ├─ wrapper div.room-banner-wrap  (aria-hidden="true")
 │   ├─ failed ? <RoomBannerSvg scene/> : <img.room-banner-img src=BASE_URL+rooms/<scene>.jpg>
 │   └─ div.room-banner-overlay  (dark gradient, bottom)
```

## Components and Interfaces

- `RoomBanner({ scene }: { scene: RoomId })`: keeps its props. Holds `const [failed, setFailed] = useState(false)`. Resets `failed` to false when `scene` changes (use `key={scene}` on the inner image component or reset on prop change).
- `RoomBannerSvg`: the existing SVG code moved unchanged into an internal component, keeping the `room-banner` class on the `svg`.
- `img` attributes: `className="room-banner room-banner-img"`, `src={`${import.meta.env.BASE_URL}rooms/${scene}.jpg`}`, `alt=""`, `loading="lazy"`, `decoding="async"`, `onError={() => setFailed(true)}`.
- CSS (in the existing Coven room card stylesheet): `.room-banner-wrap { position: relative; }`, `.room-banner-img { width: 100%; height: <current banner height>; object-fit: cover; display: block; }`, `.room-banner-overlay { position: absolute; inset: auto 0 0 0; height: 50%; background: linear-gradient(to top, rgba(5,3,15,0.9), transparent); pointer-events: none; }`. The ghost-count badge keeps a higher `z-index` than the overlay.

## Data Models

None. `RoomId` is `'catacomb' | 'calculus' | 'alchemy' | 'organ'`. Images live at `public/rooms/<id>.jpg`.

## Error Handling

An image load error switches to the SVG scene. No retry and no network request beyond the local file.

## Testing Strategy

Example-based unit tests only. In jsdom, fire `error` on the `img` and assert the `svg` appears. Assert `alt=""`, `aria-hidden` on the wrapper, and the `src` ending in `/rooms/<id>.jpg`. Existing Coven tests must keep passing. No Correctness Properties section applies: this is UI rendering, where property-based testing is not appropriate.
