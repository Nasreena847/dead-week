import '../styles/atmosphere.css';
import { BackgroundWisps } from './BackgroundWisps';

/** Number of twinkling stars (spec: 20 to 60). */
const STAR_COUNT = 36;

/**
 * Deterministic star field. Positions come from a golden-ratio sequence so the
 * layout is scattered but identical on every render (no Math.random).
 */
const STARS = Array.from({ length: STAR_COUNT }, (_, i) => ({
  left: `${((i * 61.803) % 100).toFixed(2)}%`,
  top: `${((i * 37.2 + (i % 5) * 7) % 70).toFixed(2)}%`, // upper 70% of the sky
  size: 1 + (i % 3), // 1 to 3 px
  duration: 3 + (i % 5), // 3 to 7 s twinkle
  delay: -((i * 0.7) % 7),
}));

/**
 * Purely decorative full-viewport background layer.
 * Renders night sky, moon, stars, fog, ground strip, and faint drifting wisps.
 * `bright` (Ghost Light Mode) lifts the sky, moon and stars.
 * aria-hidden and pointer-events: none so it never interferes with content.
 */
export function AtmosphereLayer({ bright = false }: { bright?: boolean }) {
  return (
    <div
      className={`atmosphere${bright ? ' atmosphere--bright' : ''}`}
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      {/* Twinkling stars: tiny CSS dots */}
      {STARS.map((s, i) => (
        <span
          key={i}
          className="atmo-star"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      {/* CSS moon: pure circle + glow, no images */}
      <div className="atmo-moon" />

      {/* Fog layers: drift horizontally via CSS keyframes (40 s and 60 s) */}
      <div className="fog fog--1" />
      <div className="fog fog--2" />

      {/* Ground strip at viewport bottom */}
      <div className="atmo-ground" />

      {/* Faint white wisps drifting slowly */}
      <BackgroundWisps />
    </div>
  );
}
