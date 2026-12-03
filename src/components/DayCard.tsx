import type { Subject } from '../types';
import { moonPhase, dayTheme } from '../utils/moonCycle';
import { isUrgent } from '../utils/isUrgent';
import { examCardMockTime } from '../utils/examFacts';
import '../styles/dayCard.css';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export interface DayCardProps {
  date: Date;
  now: Date;
  /** Real subject whose examDate falls on this day, if any. */
  examSubject: Subject | null;
  /** "EXAM I", "EXAM II", ... or null when this day holds no exam. */
  examLabel: string | null;
  isFinal: boolean;
  isToday: boolean;
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" />
    </svg>
  );
}

function SkullIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d="M12 3a8 8 0 0 0-8 8c0 2.6 1.2 4.3 3 5.4V20h2v-2h2v2h2v-2h2v2h2v-3.6c1.8-1.1 3-2.8 3-5.4a8 8 0 0 0-8-8zm-3 10a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6zm6 0a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6z"
        fill="currentColor"
      />
    </svg>
  );
}

function MedalIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M7 2h4l1 5-3 2zM17 2h-4l-1 5 3 2z" fill="currentColor" opacity="0.7" />
      <circle cx="12" cy="15" r="6" fill="currentColor" />
    </svg>
  );
}

/** One day of the Cursed Lunar Cycle strip. Moon phase and theme are mock content. */
export default function DayCard({ date, now, examSubject, examLabel, isFinal, isToday }: DayCardProps) {
  const dateLabel = `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
  const weekday = WEEKDAYS[date.getUTCDay()];
  const phase = moonPhase(date);
  const theme = dayTheme(date);

  const urgent = examSubject !== null && isUrgent(Date.parse(examSubject.examDate) - now.getTime());

  const classes = ['day-card'];
  if (isToday) classes.push('day-card--now');
  if (examSubject) classes.push('day-card--exam');
  if (urgent) classes.push('day-card--urgent');
  if (isFinal) classes.push('day-card--final');

  const pill = examSubject ? examCardMockTime(examSubject.name) : theme.vigilLabel;
  const title = examSubject ? examSubject.name : theme.title;

  return (
    <li
      className={classes.join(' ')}
      tabIndex={0}
      aria-label={`${dateLabel}, ${weekday}${examSubject ? `, ${examLabel ?? 'exam'}: ${examSubject.name}` : ''}${isToday ? ', today' : ''}`}
      aria-current={isToday ? 'date' : undefined}
    >
      <div className="day-card__top">
        <span className="day-card__date">{dateLabel}</span>
        <span className="day-card__weekday">{weekday}</span>
      </div>

      {isToday && <span className="day-card__now-badge">NOW</span>}

      <span className="day-card__icon" aria-hidden="true">
        {isFinal ? <MedalIcon /> : examSubject ? <SkullIcon /> : <MoonIcon />}
      </span>

      <span className="day-card__phase">{phase}</span>

      {examLabel && (
        <span className="day-card__exam-label">{isFinal ? 'FINAL EXEC' : examLabel}</span>
      )}
      {isFinal && examLabel && <span className="day-card__ordinal">{examLabel}</span>}

      <span className="day-card__title">{title}</span>

      <span className="day-card__pill">{pill}</span>
    </li>
  );
}
