import { useId, useState, type CSSProperties } from 'react';
import type { Subject } from '../types';
import { getTombstoneState } from '../utils/getTombstoneState';
import { effectsFor, intensityFor, STATE_ICON } from '../utils/curseVisuals';
import { formatExamDate } from '../utils/formatDaysLeft';
import { subjectCode, nextUnstudiedTopic } from '../utils/subjectCode';
import { isCritical } from '../utils/ritualStatus';
import { TopicList } from './TopicList';
import { AddTopicForm } from './AddTopicForm';
import '../styles/tombstone.css';
import '../styles/crypt.css';

export interface SubjectCardProps {
  subject: Subject;
  onDelete(): void;
  /** Returns an error message, or null when the topic was added. */
  onAddTopic(name: string): string | null;
  onRemoveTopic(topicId: string): void;
  onToggleTopic(topicId: string): void;
}

/** Class list from the state's effects; reuses the tombstone.css effect classes. */
function classesFor(state: ReturnType<typeof getTombstoneState>): string {
  const fx = effectsFor(state);
  return [
    'subject-card',
    fx.glow && 'tombstone--glow',
    fx.flicker && 'tombstone--flicker',
    fx.cracks && 'tombstone--cracks',
    fx.aura && 'tombstone--aura',
  ]
    .filter(Boolean)
    .join(' ');
}

export function SubjectCard({ subject, onDelete, onAddTopic, onRemoveTopic, onToggleTopic }: SubjectCardProps) {
  const detailsId = useId();
  const [open, setOpen] = useState(false);
  // Two-step delete: first click asks for confirmation
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Curse level is always shown as an integer in 0..100
  const level = Number.isFinite(subject.curseLevel)
    ? Math.min(100, Math.max(0, Math.round(subject.curseLevel)))
    : 0;
  const state = getTombstoneState(level);
  const total = subject.topics.length;
  const studied = subject.topics.filter((t) => t.studied).length;

  function handleAdd(name: string) {
    setAddError(onAddTopic(name));
  }

  return (
    <article
      className={classesFor(state)}
      data-state={state}
      style={{ '--meter-intensity': intensityFor(level) } as CSSProperties}
    >
      <header className="subject-card__header">
        <p className="subject-card__rip">R.I.P. {subjectCode(subject.name)}</p>
        <span className="subject-card__icon" aria-hidden="true">{STATE_ICON[state]}</span>
        <h3 className="subject-card__name">{subject.name}</h3>
        <p className="subject-card__subtitle">
          {total} {total === 1 ? 'topic' : 'topics'}
        </p>
        {isCritical(level) && <span className="subject-card__critical">CRITICAL</span>}
      </header>

      <div className="subject-card__meta">
        <span className="subject-card__chip">{formatExamDate(subject.examDate)}</span>
        <span className="subject-card__rites">{studied}/{total} Rites</span>
      </div>

      <div className="subject-card__doom">
        <div className="subject-card__doom-head">
          <span className="subject-card__label">DOOM SEVERITY</span>
          <span className="subject-card__percent">{level}%</span>
        </div>
        <div
          className="subject-card__bar"
          role="meter"
          aria-label="Doom severity"
          aria-valuenow={level}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="subject-card__bar-fill" style={{ width: `${level}%` }} />
        </div>
      </div>

      <div className="subject-card__next-row">
        <p className="subject-card__next">Next: {nextUnstudiedTopic(subject.topics)}</p>
        <button
          type="button"
          className="subject-card__flame"
          aria-label={`Open details for ${subject.name}`}
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden="true">🔥</span>
        </button>
      </div>

      {open && (
        <div id={detailsId} className="subject-card__details">
          <TopicList topics={subject.topics} onToggle={onToggleTopic} onRemove={onRemoveTopic} />
          <AddTopicForm existingTopics={subject.topics.map((t) => t.name)} onAdd={handleAdd} />
          {addError && <p className="field-error" role="alert">{addError}</p>}
        </div>
      )}

      {confirmingDelete ? (
        <div className="tombstone-delete-confirm" role="group" aria-label={`Confirm deleting ${subject.name}`}>
          <span className="tombstone-delete-confirm__text">Are you sure?</span>
          <button type="button" className="tombstone-delete" onClick={onDelete}>
            Yes, delete
          </button>
          <button type="button" className="tombstone-delete-cancel" onClick={() => setConfirmingDelete(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="tombstone-delete"
          onClick={() => setConfirmingDelete(true)}
          aria-label={`Delete subject: ${subject.name}`}
        >
          Delete Subject
        </button>
      )}
    </article>
  );
}
