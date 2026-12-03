import type { Subject } from '../types';
import { examWeek } from '../utils/examWeek';
import { examOrdinalLabels, finalExecIndex } from '../utils/examOrdinal';
import { nowCardIndex } from '../utils/nowCardIndex';
import DayCard from './DayCard';
import '../styles/lunarStrip.css';

const MS_PER_DAY = 86_400_000;

export interface LunarStripProps {
  subjects: Subject[];
  now: Date;
}

/** UTC calendar day number of a date string, or null if unparsable. */
function dayOf(examDate: string): number | null {
  const t = Date.parse(examDate);
  return Number.isNaN(t) ? null : Math.floor(t / MS_PER_DAY);
}

export default function LunarStrip({ subjects, now }: LunarStripProps) {
  const week = examWeek(subjects, now);
  const todayIdx = nowCardIndex(week, now);

  // First subject per UTC day (subjects with an examDate inside the week).
  const subjectByDay = week.map((d) => {
    const day = Math.floor(d.getTime() / MS_PER_DAY);
    return subjects.find((s) => dayOf(s.examDate) === day) ?? null;
  });

  // Ordinals count only days that hold an exam, in date order.
  const examDayIndexes = subjectByDay.flatMap((s, i) => (s ? [i] : []));
  const labels = examOrdinalLabels(examDayIndexes.length);
  const finalIdx = finalExecIndex(examDayIndexes.length);

  return (
    <section className="lunar-strip" aria-labelledby="lunar-strip-title">
      <header className="lunar-strip__header">
        <div className="lunar-strip__heading">
          <h2 id="lunar-strip-title" className="lunar-strip__title">Cursed Lunar Cycle</h2>
          <p className="lunar-strip__sub">Dead Week Observance Grid</p>
        </div>
        <span className="lunar-strip__alert">
          <span className="lunar-strip__dot" aria-hidden="true" />
          Active Bell Toll Alert
        </span>
      </header>

      <div
        className="lunar-strip__scroller"
        role="region"
        aria-label="Exam week days, scroll horizontally"
        tabIndex={0}
      >
        <ul className="lunar-strip__list">
          {week.map((date, i) => {
            const ordinal = examDayIndexes.indexOf(i);
            return (
              <DayCard
                key={date.getTime()}
                date={date}
                now={now}
                examSubject={subjectByDay[i]}
                examLabel={ordinal >= 0 ? labels[ordinal] : null}
                isFinal={ordinal >= 0 && ordinal === finalIdx}
                isToday={i === todayIdx}
              />
            );
          })}
        </ul>
      </div>
    </section>
  );
}
