import type { CSSProperties } from 'react';
import type { TombstoneState } from '../types';
import { STATE_ICON, intensityFor } from '../utils/curseVisuals';

interface CurseMeterProps {
  curseLevel: number;    // 0–100
  state: TombstoneState; // passed in from Tombstone (avoids re-computing)
}

// Maps TombstoneState values to their display labels
const STATE_LABELS: Record<TombstoneState, string> = {
  calm: 'Calm',
  flickering: 'Flickering',
  cracked: 'Cracked',
  haunted: 'Haunted',
};

export function CurseMeter({ curseLevel, state }: CurseMeterProps) {
  const stateLabel = STATE_LABELS[state];
  // Always show an exact integer in 0..100, even for out-of-range or fractional input
  const level = Number.isFinite(curseLevel)
    ? Math.min(100, Math.max(0, Math.round(curseLevel)))
    : 0;
  // --meter-intensity (0..1) drives color/glow strength in CSS
  const style = { '--meter-intensity': intensityFor(level) } as CSSProperties;

  return (
    <div
      className="curse-meter"
      data-state={state}
      style={style}
      role="meter"
      aria-valuenow={level}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Curse level: ${level}, state: ${stateLabel}`}
    >
      <div className="curse-meter__track">
        <div
          className="curse-meter__fill"
          style={{ width: `${level}%` }}
        />
      </div>
      <span className="curse-meter__label">
        <span className="curse-meter__icon" aria-hidden="true">{STATE_ICON[state]}</span>
        <span className="curse-meter__number">{level}</span>
        <span className="curse-meter__state">{stateLabel}</span>
      </span>
    </div>
  );
}
