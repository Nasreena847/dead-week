import { useState } from 'react';
import type { RoomId } from '../utils/covenData';

/** Inline SVG scene for a room. Used as the fallback when the photo is missing. */
function RoomBannerSvg({ scene }: { scene: RoomId }) {
  const gid = `coven-banner-${scene}`;
  return (
    <svg
      className="room-banner"
      viewBox="0 0 240 110"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a1d6e" />
          <stop offset="1" stopColor="#0f0a1c" />
        </linearGradient>
      </defs>
      <rect width="240" height="110" fill={`url(#${gid})`} />
      {scene === 'catacomb' && (
        <g>
          <circle cx="190" cy="28" r="14" fill="#fff8dc" opacity="0.85" />
          <path d="M30 110V62a22 22 0 0 1 44 0v48z" fill="#05030f" />
          <path d="M96 110V50a26 26 0 0 1 52 0v60z" fill="#05030f" />
          <path d="M170 110V70a18 18 0 0 1 36 0v40z" fill="#05030f" />
          <circle cx="122" cy="44" r="7" fill="#b5a8d6" opacity="0.6" />
        </g>
      )}
      {scene === 'calculus' && (
        <g fill="none" stroke="#ff7a1a" strokeWidth="2" strokeLinecap="round">
          <path d="M10 85C50 85 60 25 100 25S150 85 190 85 220 50 232 40" />
          <path d="M10 95h220" stroke="#a78bfa" opacity="0.6" />
          <path d="M120 20v80" stroke="#a78bfa" opacity="0.4" />
          <circle cx="100" cy="25" r="4" fill="#ff7a1a" />
        </g>
      )}
      {scene === 'alchemy' && (
        <g>
          <path d="M80 100l18-42V30h24v28l18 42z" fill="#4ade80" opacity="0.55" />
          <rect x="94" y="22" width="32" height="8" rx="3" fill="#b5a8d6" />
          <circle cx="110" cy="70" r="5" fill="#bbf7d0" opacity="0.8" />
          <circle cx="122" cy="52" r="3" fill="#bbf7d0" opacity="0.8" />
          <circle cx="170" cy="40" r="6" fill="#a78bfa" opacity="0.6" />
          <circle cx="50" cy="55" r="4" fill="#a78bfa" opacity="0.6" />
        </g>
      )}
      {scene === 'organ' && (
        <g>
          <g fill="#05030f" stroke="#ff7a1a" strokeWidth="1.5">
            <rect x="60" y="40" width="16" height="70" rx="3" />
            <rect x="82" y="25" width="16" height="85" rx="3" />
            <rect x="104" y="15" width="16" height="95" rx="3" />
            <rect x="126" y="25" width="16" height="85" rx="3" />
            <rect x="148" y="40" width="16" height="70" rx="3" />
          </g>
          <circle cx="200" cy="30" r="10" fill="#a78bfa" opacity="0.7" />
        </g>
      )}
    </svg>
  );
}

/** Inner image; keyed by scene so the failed state resets when the room changes. */
function RoomBannerImage({ scene }: { scene: RoomId }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <RoomBannerSvg scene={scene} />;
  return (
    <img
      className="room-banner room-banner-img"
      src={`${import.meta.env.BASE_URL}rooms/${scene}.jpg`}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

/** Decorative photo banner for a room, with the SVG scene as fallback. */
export function RoomBanner({ scene }: { scene: RoomId }) {
  return (
    <div className="room-banner-wrap" aria-hidden="true">
      <RoomBannerImage key={scene} scene={scene} />
      <div className="room-banner-overlay" />
    </div>
  );
}

export default RoomBanner;
