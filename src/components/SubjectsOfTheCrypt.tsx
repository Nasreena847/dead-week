import type { Subject } from '../types';
import { SubjectCard } from './SubjectCard';
import { EmptyState } from './EmptyState';
import '../styles/crypt.css';

export interface SubjectsOfTheCryptProps {
  subjects: Subject[];
  onNewTombstone(): void;
  onDelete(id: string): void;
  onAddTopic(subjectId: string, name: string): string | null;
  onRemoveTopic(subjectId: string, topicId: string): void;
  onToggleTopic(subjectId: string, topicId: string): void;
  now?: Date;
}

export function SubjectsOfTheCrypt({
  subjects,
  onNewTombstone,
  onDelete,
  onAddTopic,
  onRemoveTopic,
  onToggleTopic,
}: SubjectsOfTheCryptProps) {
  return (
    <section id="tombstones" className="crypt" aria-labelledby="crypt-title">
      <header className="crypt__header">
        <div>
          <h2 id="crypt-title" className="crypt__title">Subjects of the Crypt</h2>
          <p className="crypt__subtitle">
            {subjects.length} final examinations entombed. Quell the doom threshold before the bells toll.
          </p>
        </div>
        <button type="button" className="crypt__new" onClick={onNewTombstone}>
          + Carve New Tombstone
        </button>
      </header>

      {subjects.length === 0 ? (
        <EmptyState onNewSubject={onNewTombstone} />
      ) : (
        <div className="crypt__grid">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onDelete={() => onDelete(subject.id)}
              onAddTopic={(name) => onAddTopic(subject.id, name)}
              onRemoveTopic={(topicId) => onRemoveTopic(subject.id, topicId)}
              onToggleTopic={(topicId) => onToggleTopic(subject.id, topicId)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
