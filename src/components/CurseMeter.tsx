import type { TombstoneState } from '../types';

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

  return (
    <div
      className="curse-meter"
      data-state={state}
      role="meter"
      aria-valuenow={curseLevel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Curse level: ${curseLevel}, state: ${stateLabel}`}
    >
      <div className="curse-meter__track">
        <div
          className="curse-meter__fill"
          style={{ width: `${curseLevel}%` }}
        />
      </div>
      <span className="curse-meter__label">
        <span className="curse-meter__number">{curseLevel}</span>
        <span className="curse-meter__state">{stateLabel}</span>
      </span>
    </div>
  );
}
