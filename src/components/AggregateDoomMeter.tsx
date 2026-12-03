import type { Subject } from '../types';
import {
  aggregateDoom,
  firstRipHours,
  survivalOdds,
  unfinishedRiteCount,
} from '../utils/aggregateDoom';
import '../styles/doomMeter.css';

export interface AggregateDoomMeterProps {
  subjects: Subject[];
  now?: Date;
}

/** Aggregate doom at or above this value is "IMMINENT PERIL". */
const PERIL_THRESHOLD = 80;

export function AggregateDoomMeter({ subjects, now = new Date() }: AggregateDoomMeterProps) {
  const aggregate = aggregateDoom(subjects);
  const imminent = aggregate >= PERIL_THRESHOLD;
  const hours = firstRipHours(subjects, now);

  const stats: { label: string; value: string }[] = [
    { label: 'First R.I.P.', value: hours === null ? '—' : `${hours}h` },
    { label: 'Rites Unfinished', value: String(unfinishedRiteCount(subjects)) },
    { label: 'Survival Odds', value: `${survivalOdds(aggregate)}%` },
    { label: 'Subjects Entombed', value: String(subjects.length) },
  ];

  return (
    <section className="doom-meter" aria-labelledby="doom-meter-label">
      <div className="doom-meter__head">
        <div>
          <h2 id="doom-meter-label" className="doom-meter__label">Aggregate Doom Meter</h2>
          <p className="doom-meter__figure">{aggregate}% DOOM</p>
        </div>
        <span
          className={`doom-meter__badge ${
            imminent ? 'doom-meter__badge--peril' : 'doom-meter__badge--stirring'
          }`}
        >
          {imminent ? 'IMMINENT PERIL' : 'STIRRING'}
        </span>
      </div>

      <div
        className="doom-meter__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={aggregate}
        aria-label="Aggregate doom"
      >
        <div className="doom-meter__fill" style={{ width: `${aggregate}%` }} />
      </div>

      <div className="doom-meter__captions" aria-hidden="true">
        <span>Spectral Serenity (0%)</span>
        <span>Critical Mass Reached (80%+)</span>
        <span>Total Cataclysm (100%)</span>
      </div>

      <dl className="doom-meter__stats">
        {stats.map((s) => (
          <div key={s.label} className="doom-meter__stat">
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
