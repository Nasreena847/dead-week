import '../styles/atmosphere.css';
import { BackgroundWisps } from './BackgroundWisps';

/**
 * Purely decorative full-viewport background layer.
 * Renders night sky, moon, fog, ground strip, and faint drifting wisps.
 * aria-hidden and pointer-events: none so it never interferes with content.
 */
export function AtmosphereLayer() {
  return (
    <div
      className="atmosphere"
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      {/* CSS moon: pure circle + glow, no images */}
      <div className="atmo-moon" />

      {/* Fog layers — drift horizontally via CSS keyframes */}
      <div className="fog fog--1" />
      <div className="fog fog--2" />

      {/* Ground strip at viewport bottom */}
      <div className="atmo-ground" />

      {/* Faint white wisps drifting slowly */}
      <BackgroundWisps />
    </div>
  );
}
