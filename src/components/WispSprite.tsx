import type { ReactElement } from 'react';
import type { WispMood } from '../utils/wispEvents';
import { WISP_LABEL } from '../utils/wispMessages';

interface WispSpriteProps {
  mood: WispMood;
}

const FACE_INK = '#1a0d2e';

/** Eyes, brows and mouth for each mood. All coordinates are in the 64x72 viewBox. */
function Face({ mood }: { mood: WispMood }): ReactElement {
  const stroke = {
    stroke: FACE_INK,
    strokeWidth: 2.2,
    strokeLinecap: 'round' as const,
    fill: 'none',
  };

  switch (mood) {
    case 'calm':
      // Closed arc eyes (curving down like a sleepy smile) and a gentle smile
      return (
        <g>
          <path d="M19 32 Q24 37 29 32" {...stroke} />
          <path d="M35 32 Q40 37 45 32" {...stroke} />
          <path d="M27 42 Q32 46 37 42" {...stroke} />
        </g>
      );
    case 'worried':
      // Wide eyes with highlights, slanted brows, wavy mouth
      return (
        <g>
          <path d="M18 23 L28 26" {...stroke} />
          <path d="M46 23 L36 26" {...stroke} />
          <ellipse cx="24" cy="33" rx="4.5" ry="5.5" fill={FACE_INK} />
          <ellipse cx="40" cy="33" rx="4.5" ry="5.5" fill={FACE_INK} />
          <circle cx="25.8" cy="30.8" r="1.6" fill="#ffffff" />
          <circle cx="41.8" cy="30.8" r="1.6" fill="#ffffff" />
          <path d="M26 46 Q29 43 32 46 T38 46" {...stroke} />
        </g>
      );
    case 'happy':
      // Upward arc eyes and an open smile
      return (
        <g>
          <path d="M19 34 Q24 27 29 34" {...stroke} />
          <path d="M35 34 Q40 27 45 34" {...stroke} />
          <path d="M25 41 Q32 52 39 41 Z" fill={FACE_INK} stroke={FACE_INK} strokeWidth={1.5} strokeLinejoin="round" />
        </g>
      );
    case 'neutral':
    default:
      // Dot eyes and a small smile
      return (
        <g>
          <circle cx="24" cy="32" r="2.8" fill={FACE_INK} />
          <circle cx="40" cy="32" r="2.8" fill={FACE_INK} />
          <path d="M28 42 Q32 45 36 42" {...stroke} />
        </g>
      );
  }
}

/** Inline SVG ghost. The glow comes from CSS drop-shadow on .wisp-body. */
export function WispSprite({ mood }: WispSpriteProps): ReactElement {
  return (
    <svg
      viewBox="0 0 64 72"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={WISP_LABEL}
      data-mood={mood}
    >
      <title>{WISP_LABEL}</title>
      {/* Rounded head, straight sides, wavy tail hem */}
      <path
        d="M8 62 V32 C8 14 20 4 32 4 C44 4 56 14 56 32 V62 Q50 72 44 64 Q38 56 32 64 Q26 72 20 64 Q14 56 8 62 Z"
        fill="#ffffff"
      />
      {/* Blush */}
      <ellipse cx="15" cy="40" rx="5" ry="3" fill="#ff9ec4" opacity="0.7" />
      <ellipse cx="49" cy="40" rx="5" ry="3" fill="#ff9ec4" opacity="0.7" />
      <Face mood={mood} />
    </svg>
  );
}
