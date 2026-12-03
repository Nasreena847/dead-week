import type { ReactElement } from 'react';
import type { WispMood } from '../utils/wispEvents';
import { WISP_LABEL } from '../utils/wispMessages';

interface WispSpriteProps {
  mood: WispMood;
}

const FACE_INK = '#1a0d2e';
const OUTLINE = '#c9b3ff';

/** Mouth paths per mood (64x72 viewBox). Exported so tests can tell moods apart. */
export const MOUTH_PATHS = {
  calm: 'M27 46 Q32 51 37 46',
  neutral: 'M28 47 Q32 50 36 47',
  worried: 'M26 51 Q29 47 32 51 T38 51',
  happy: 'M25 45 Q32 58 39 45 Z',
} as const;

/** Large shiny eyes, two highlights each. The group blinks through CSS (wisp-eyes). */
function Eyes({ worried }: { worried?: boolean }): ReactElement {
  const ry = worried ? 9.5 : 9;
  return (
    <g className="wisp-eyes">
      <ellipse cx="21" cy="34" rx="7" ry={ry} fill={FACE_INK} />
      <ellipse cx="43" cy="34" rx="7" ry={ry} fill={FACE_INK} />
      {/* Two highlights per eye: one big, one small */}
      <circle cx="23.5" cy="30.5" r="3" fill="#ffffff" />
      <circle cx="45.5" cy="30.5" r="3" fill="#ffffff" />
      <circle cx="19" cy="38" r="1.4" fill="#ffffff" />
      <circle cx="41" cy="38" r="1.4" fill="#ffffff" />
    </g>
  );
}

/** Eyes, brows and mouth for each mood. */
function Face({ mood }: { mood: WispMood }): ReactElement {
  const stroke = {
    stroke: FACE_INK,
    strokeWidth: 2.4,
    strokeLinecap: 'round' as const,
    fill: 'none',
  };
  switch (mood) {
    case 'worried':
      // Slanted brows, wavy mouth and a sweat drop
      return (
        <g>
          <path d="M13 21 L28 26" {...stroke} />
          <path d="M51 21 L36 26" {...stroke} />
          <Eyes worried />
          <path d={MOUTH_PATHS.worried} {...stroke} />
          <path
            className="wisp-sweat"
            d="M56 18 Q60 25 56 28 Q52 25 56 18 Z"
            fill="#8fd8ff"
            stroke="#ffffff"
            strokeWidth="1"
          />
        </g>
      );
    case 'happy':
      // Joyful arc eyes and an open mouth with a tongue
      return (
        <g>
          <path d="M14 37 Q21 25 28 37" {...stroke} strokeWidth={3.2} />
          <path d="M36 37 Q43 25 50 37" {...stroke} strokeWidth={3.2} />
          <path d={MOUTH_PATHS.happy} fill={FACE_INK} stroke={FACE_INK} strokeWidth={1.5} strokeLinejoin="round" />
          <path d="M28 52 Q32 49 36 52 Q32 56 28 52 Z" fill="#ff7aa8" />
        </g>
      );
    case 'calm':
      return (
        <g>
          <Eyes />
          <path d={MOUTH_PATHS.calm} {...stroke} />
        </g>
      );
    case 'neutral':
    default:
      return (
        <g>
          <Eyes />
          <path d={MOUTH_PATHS.neutral} {...stroke} />
        </g>
      );
  }
}

/** Little sparkle star centred on (x, y). */
function Sparkle({ x, y, s, delay }: { x: number; y: number; s: number; delay: string }): ReactElement {
  return (
    <path
      className="wisp-sparkle"
      style={{ animationDelay: delay }}
      d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`}
      fill="#fff6c8"
    />
  );
}

/**
 * Chunky inline SVG mascot: round gradient body with a wavy tail, big shiny eyes,
 * blush, stubby arms, a tiny candle flame and sparkles.
 * The glow comes from CSS drop-shadow on .wisp-body.
 */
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
      <defs>
        <radialGradient id="wisp-grad" cx="40%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#efe6ff" />
          <stop offset="100%" stopColor="#cdb8ff" />
        </radialGradient>
      </defs>

      {/* Sparkle stars */}
      <Sparkle x={6} y={12} s={3.5} delay="0s" />
      <Sparkle x={59} y={40} s={3} delay="-0.8s" />
      <Sparkle x={52} y={8} s={2.4} delay="-1.6s" />

      {/* Tiny candle flame on the head */}
      <g className="wisp-flame">
        <rect x="30" y="2" width="4" height="5" rx="1.5" fill="#fff1d6" stroke={OUTLINE} strokeWidth="0.8" />
        <path d="M32 -3 Q36 0 32 3 Q28 0 32 -3 Z" fill="#ff9a2e" />
        <path d="M32 -1 Q34 0.5 32 2 Q30 0.5 32 -1 Z" fill="#ffe08a" />
      </g>

      {/* Stubby arms behind the body */}
      <ellipse className="wisp-arm wisp-arm--left" cx="5" cy="48" rx="4.5" ry="6.5" fill="url(#wisp-grad)" stroke={OUTLINE} strokeWidth="1.5" transform="rotate(25 5 48)" />
      <ellipse className="wisp-arm wisp-arm--right" cx="59" cy="48" rx="4.5" ry="6.5" fill="url(#wisp-grad)" stroke={OUTLINE} strokeWidth="1.5" transform="rotate(-25 59 48)" />

      {/* Big round body with a wavy tail and a glowing outline */}
      <path
        d="M6 58 V34 C6 16 18 7 32 7 C46 7 58 16 58 34 V58 Q58 68 50 66 Q45 64 41 67 Q36 70 32 67 Q28 70 23 67 Q19 64 14 66 Q6 68 6 58 Z"
        fill="url(#wisp-grad)"
        stroke={OUTLINE}
        strokeWidth="2.2"
      />
      {/* Shine on the head */}
      <path d="M13 22 Q17 14 25 12" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.9" />

      {/* Blush cheeks */}
      <ellipse cx="10.5" cy="46" rx="4.5" ry="3" fill="#ff9ec4" opacity="0.8" />
      <ellipse cx="53.5" cy="46" rx="4.5" ry="3" fill="#ff9ec4" opacity="0.8" />

      <Face mood={mood} />
    </svg>
  );
}
