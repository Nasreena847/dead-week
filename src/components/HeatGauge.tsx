import { clampStability, heatToneFor, stabilityBadgeText, stabilityLabel } from '../utils/cauldron';
import '../styles/heatGauge.css';

export interface HeatGaugeProps {
  stability: number;
  onStir(): void;
}

/** "Brew Heat Stability" panel: progressbar, status badges, and the stir button. */
export function HeatGauge({ stability, onStir }: HeatGaugeProps) {
  const value = clampStability(stability);
  const label = stabilityLabel(value);
  const tone = heatToneFor(value);

  return (
    <section className="heat-gauge" aria-labelledby="heat-gauge-title">
      <div className="heat-gauge__header">
        <h2 id="heat-gauge-title" className="heat-gauge__title">
          Brew Heat Stability
        </h2>
        <div className="heat-gauge__badges">
          <span className={`heat-gauge__badge heat-gauge__badge--${tone}`}>
            {stabilityBadgeText(value)}
          </span>
          <span className={`heat-gauge__badge heat-gauge__badge--label heat-gauge__badge--${tone}`}>
            {label}
          </span>
        </div>
      </div>

      <div
        className="heat-gauge__track"
        role="progressbar"
        aria-label="Brew heat stability"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${label} ${value}%`}
      >
        <div
          className={`heat-gauge__bar heat-gauge__bar--${tone}`}
          style={{ width: `${value}%` }}
        />
      </div>

      <button type="button" className="heat-gauge__stir" onClick={onStir}>
        Stir Broth (+5% Stability)
      </button>
    </section>
  );
}
