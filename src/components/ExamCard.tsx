import { useId } from 'react';
import type { Subject } from '../types';
import { demoProfile } from '../utils/demoProfile';
import { examBadge } from '../utils/examBadge';
import { examCardDateLabel, examCardMockTime, examFacts } from '../utils/examFacts';
import { tMinusLabel } from '../utils/countdownParts';
import { nextUnstudiedTopic } from '../utils/nextRite';
import { readinessPercent, readinessTone } from '../utils/readiness';
import '../styles/examCard.css';

export interface ExamCardProps {
  subject: Subject;
  now: Date;
  isMostUrgent: boolean;
  onToggleTopic(subjectId: string, topicId: string): void;
  onToast(message: string): void;
}

const DAY_MS = 86_400_000;

export function ExamCard({ subject, now, isMostUrgent, onToggleTopic, onToast }: ExamCardProps) {
  const nameId = useId();
  // Mock content: code, location, professor, badge, facts and time are derived from the name.
  const profile = demoProfile(subject.name);
  const facts = examFacts(subject.name);
  const examMs = Date.parse(subject.examDate);
  // Same "past" rule as sortByExamProximity: before the start of today's UTC day
  const todayUtc = Math.floor(now.getTime() / DAY_MS) * DAY_MS;
  const past = Number.isNaN(examMs) || examMs < todayUtc;
  const percent = readinessPercent(subject);
  const tone = readinessTone(percent);
  const nextTopic = nextUnstudiedTopic(subject);

  const handlePurge = () => {
    if (!nextTopic) return;
    onToggleTopic(subject.id, nextTopic.id);
    onToast(`Curse purged: ${subject.name} — ${nextTopic.name}`);
  };

  return (
    <article className="exam-card" aria-labelledby={nameId} data-past={past ? 'true' : 'false'}>
      <header className="exam-card__header">
        <span className="exam-card__icon" aria-hidden="true">📜</span>
        <div className="exam-card__titles">
          <h3 id={nameId} className="exam-card__name">
            {subject.name} ({profile.courseCode})
          </h3>
          <p className="exam-card__meta">
            {/* Mock content: location line */}
            Crypt Hall {profile.courseCode.slice(-3)} // Prof. {profile.professor}
          </p>
        </div>
        <span className="exam-card__badge">{examBadge(subject.name)}</span>
      </header>

      <div className="exam-card__when">
        <p className="exam-card__countdown">
          {past ? 'Already Entombed' : tMinusLabel(examMs - now.getTime())}
        </p>
        <p className="exam-card__date">
          {examCardDateLabel(subject.examDate)} · {examCardMockTime(subject.name)}
        </p>
      </div>

      {/* Mock content: three facts */}
      <dl className="exam-card__facts">
        <div className="exam-card__fact">
          <dt>Allowed</dt>
          <dd>{facts.material}</dd>
        </div>
        <div className="exam-card__fact">
          <dt>Duration</dt>
          <dd>{facts.durationMin} min</dd>
        </div>
        <div className="exam-card__fact">
          <dt>Curse Impact</dt>
          <dd>{facts.weightPercent}% of grade</dd>
        </div>
      </dl>

      <p className="exam-card__readiness">
        <span className="exam-card__dot" data-tone={tone} aria-hidden="true" />
        Study Readiness: {percent}% Spectral Mastery
      </p>

      <button
        type="button"
        className={`btn ${isMostUrgent ? 'btn-primary' : 'btn-ghost'} exam-card__purge`}
        disabled={!nextTopic}
        onClick={handlePurge}
      >
        {nextTopic ? 'Purge Curse' : 'All rites performed'}
      </button>
    </article>
  );
}
