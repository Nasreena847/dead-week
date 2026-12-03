import { useId, useState } from 'react';
import type { ChangeEvent } from 'react';
import { draughtsFor, sanityFor } from '../utils/alchemy';
import type { SanityThreshold } from '../utils/alchemy';
import { formatHours } from '../utils/formatHours';
import '../styles/survivalAlchemist.css';

export interface SurvivalAlchemistProps {
  /** For tests only; the component manages its own state otherwise. */
  initialStudyHours?: number;
  initialSleepHours?: number;
}

interface HoursSliderProps {
  id: string;
  label: string;
  min: number;
  max: number;
  value: number;
  ticks: readonly string[];
  onChange(value: number): void;
}

/** One labelled range input with a value readout and tick labels. */
function HoursSlider({ id, label, min, max, value, ticks, onChange }: HoursSliderProps) {
  const handle = (e: ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value));
  return (
    <div className="survival-alchemist__field">
      <div className="survival-alchemist__field-head">
        <label className="survival-alchemist__label" htmlFor={id}>
          {label}
        </label>
        <output className="survival-alchemist__value" htmlFor={id}>
          {formatHours(value)}
        </output>
      </div>
      <input
        id={id}
        className="survival-alchemist__range"
        type="range"
        min={min}
        max={max}
        step={0.5}
        value={value}
        onChange={handle}
        aria-valuetext={formatHours(value)}
      />
      <ul className="survival-alchemist__ticks">
        {ticks.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

const SANITY_TONE: Record<SanityThreshold, string> = {
  'STABLE SANCTUARY': 'stable',
  'FRAYING MIND': 'fraying',
  'BREAKDOWN IMMINENT': 'breakdown',
};

/** Survival Alchemist widget. State is local only; nothing is persisted. */
export function SurvivalAlchemist({
  initialStudyHours = 6,
  initialSleepHours = 6.5,
}: SurvivalAlchemistProps) {
  const [study, setStudy] = useState(initialStudyHours);
  const [sleep, setSleep] = useState(initialSleepHours);
  const uid = useId();
  const studyId = `${uid}-study`;
  const sleepId = `${uid}-sleep`;

  const draughts = draughtsFor(study, sleep);
  const sanity = sanityFor(study, sleep);

  return (
    <section className="survival-alchemist" aria-labelledby={`${uid}-title`}>
      <header className="survival-alchemist__header">
        <h2 className="survival-alchemist__title" id={`${uid}-title`}>
          Survival Alchemist
        </h2>
        <span className="survival-alchemist__kicker">VIGOR BALANCE</span>
      </header>

      <HoursSlider
        id={studyId}
        label="Daily Grimoire Study"
        min={0}
        max={14}
        value={study}
        ticks={['2 hrs (Novice)', '8 hrs (Acolyte)', '14 hrs (Undead)']}
        onChange={setStudy}
      />
      <HoursSlider
        id={sleepId}
        label="Soul Sleep Crypt Rest"
        min={3}
        max={10}
        value={sleep}
        ticks={['3 hrs (Torment)', '7 hrs (Balanced)', '10 hrs (Hibernation)']}
        onChange={setSleep}
      />

      <div className="survival-alchemist__potion">
        <span className="survival-alchemist__potion-label">
          Required Potions: Black Pumpkin Brew
        </span>
        <span className="survival-alchemist__potion-count">
          {'\u2014'} {draughts} Draughts
        </span>
      </div>

      <div className="survival-alchemist__sanity">
        <span className="survival-alchemist__sanity-label">Sanity Threshold</span>
        <span
          className={`survival-alchemist__badge survival-alchemist__badge--${SANITY_TONE[sanity]}`}
        >
          {sanity}
        </span>
      </div>
    </section>
  );
}

export default SurvivalAlchemist;
