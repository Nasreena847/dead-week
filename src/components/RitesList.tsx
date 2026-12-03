import type { Subject } from '../types';
import { sortByExamProximity } from '../utils/sortByExamProximity';
import { ExamCard } from './ExamCard';
import '../styles/ritesList.css';

export interface RitesListProps {
  subjects: Subject[];
  now: Date;
  onToggleTopic(subjectId: string, topicId: string): void;
  onOpenAddDrawer(): void;
  onToast(message: string): void;
}

const DAY_MS = 86_400_000;

export function RitesList({ subjects, now, onToggleTopic, onOpenAddDrawer, onToast }: RitesListProps) {
  // Only subjects with a parseable exam date get a card
  const withExam = subjects.filter((s) => !Number.isNaN(Date.parse(s.examDate)));
  const sorted = sortByExamProximity(withExam, now);
  const todayUtc = Math.floor(now.getTime() / DAY_MS) * DAY_MS;
  const isActive = (s: Subject) => Date.parse(s.examDate) >= todayUtc;
  const activeCount = sorted.filter(isActive).length;
  // Sorted order puts future exams first, so the first active card is the most urgent
  const mostUrgentId = sorted.find(isActive)?.id ?? null;

  return (
    <section className="rites-list" aria-labelledby="rites-list-title">
      <header className="rites-list__header">
        <h2 id="rites-list-title" className="rites-list__title">
          <span aria-hidden="true">⚡</span> Impending Rites &amp; Final Exams
        </h2>
        <span className="rites-list__count">{activeCount} Active Curses</span>
      </header>

      {sorted.length === 0 ? (
        <div className="rites-list__empty">
          <p className="rites-list__empty-text">
            {subjects.length === 0
              ? 'No tombstones carved yet. The rites await.'
              : 'No exam is scheduled. Add an exam date to a tombstone.'}
          </p>
          <button type="button" className="btn btn-primary rites-list__cta" onClick={onOpenAddDrawer}>
            Carve first tombstone
          </button>
        </div>
      ) : (
        <div className="rites-list__cards">
          {sorted.map((subject) => (
            <ExamCard
              key={subject.id}
              subject={subject}
              now={now}
              isMostUrgent={subject.id === mostUrgentId}
              onToggleTopic={onToggleTopic}
              onToast={onToast}
            />
          ))}
        </div>
      )}
    </section>
  );
}
