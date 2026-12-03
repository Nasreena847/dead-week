import type { ReactNode } from 'react';
import type { Subject } from '../types';
import { nearestExamSubject } from '../utils/witchingHour';
import { countdownParts } from '../utils/countdownParts';
import { examWeek, examWeekRangeLabel } from '../utils/examWeek';
import '../styles/countdownMatrix.css';

export interface CountdownMatrixProps {
  subjects: Subject[];
  now: Date;
  reducedMotion: boolean;
  /** Slot to the right of the digits (WitchingPage passes the BurdenPanel). */
  children?: ReactNode;
}

/** Mock content shown when no exam is upcoming. */
const MOCK_RANGE = 'Dec 13–19';
/** Mock content: fixed location for the chip. */
const LOCATION = 'Crypt Hall';

const pad = (n: number, width: number) => String(n).padStart(width, '0');

interface DigitGroupProps {
  label: string;
  value: string;
  animate: boolean;
}

/** One dark tile with a label under it. Purely presentational, hidden from AT. */
function DigitGroup({ label, value, animate }: DigitGroupProps) {
  return (
    <div className="countdown-matrix__group" aria-hidden="true">
      <span
        // key on value so the flip animation replays on every change
        key={value}
        className={`countdown-matrix__tile${animate ? ' countdown-matrix__tile--flip' : ''}`}
      >
        {value}
      </span>
      <span className="countdown-matrix__unit">{label}</span>
    </div>
  );
}

export function CountdownMatrix({ subjects, now, reducedMotion, children }: CountdownMatrixProps) {
  const exam = nearestExamSubject(subjects, now);
  const ms = exam ? Date.parse(exam.examDate) - now.getTime() : null;
  const { days, hours, mins, secs } = countdownParts(ms);
  const range = exam ? examWeekRangeLabel(examWeek(subjects, now)) : MOCK_RANGE;
  const animate = !reducedMotion && exam !== null;

  const ariaLabel = exam
    ? `${days} days ${hours} hours ${mins} minutes ${secs} seconds remaining until ${exam.name}`
    : 'No doom foretold';

  return (
    <section className="countdown-matrix" aria-labelledby="countdown-matrix-label">
      <div className="countdown-matrix__chips">
        <span className="countdown-matrix__chip countdown-matrix__chip--warn">
          <span className="countdown-matrix__dot" aria-hidden="true" />
          TERM TERMINUS IMPENDING
        </span>
        <span className="countdown-matrix__chip countdown-matrix__chip--ward">Curse Ward Active (Tier III)</span>
        <span className="countdown-matrix__chip countdown-matrix__chip--range">
          {LOCATION} · {range}
        </span>
      </div>

      <div className="countdown-matrix__body">
        <div className="countdown-matrix__clock">
          <h2 id="countdown-matrix-label" className="countdown-matrix__label">
            DOOM COUNTDOWN MATRIX
          </h2>
          <div className="countdown-matrix__digits" role="img" aria-label={ariaLabel}>
            <DigitGroup label="DAYS" value={pad(days, 2)} animate={animate} />
            <span className="countdown-matrix__colon" aria-hidden="true">:</span>
            <DigitGroup label="HOURS" value={pad(hours, 2)} animate={animate} />
            <span className="countdown-matrix__colon" aria-hidden="true">:</span>
            <DigitGroup label="MINS" value={pad(mins, 2)} animate={animate} />
            <span className="countdown-matrix__colon" aria-hidden="true">:</span>
            <DigitGroup label="SECS" value={pad(secs, 2)} animate={animate} />
          </div>
          {!exam && <p className="countdown-matrix__empty">No doom foretold</p>}
        </div>
        {children && <div className="countdown-matrix__slot">{children}</div>}
      </div>
    </section>
  );
}

export default CountdownMatrix;
