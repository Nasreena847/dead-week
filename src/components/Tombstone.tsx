import { useState } from 'react';
import type { Subject } from '../types';
import { getTombstoneState } from '../utils/getTombstoneState';
import { effectsFor } from '../utils/curseVisuals';
import { formatExamDate } from '../utils/formatDaysLeft';
import { CurseMeter } from './CurseMeter';
import { DaysLeftChip } from './DaysLeftChip';
import { TopicList } from './TopicList';
import { AddTopicForm } from './AddTopicForm';

interface TombstoneProps {
  subject: Subject;
  onDelete(): void;
  onAddTopic(name: string): void;
  onRemoveTopic(id: string): void;
  onToggleTopic(id: string): void;
}

/** Builds the class list from the state's effects; only the current state's effects are present. */
function classesFor(state: ReturnType<typeof getTombstoneState>): string {
  const fx = effectsFor(state);
  return [
    'tombstone',
    fx.glow && 'tombstone--glow',
    fx.flicker && 'tombstone--flicker',
    fx.cracks && 'tombstone--cracks',
    fx.aura && 'tombstone--aura',
  ]
    .filter(Boolean)
    .join(' ');
}

export function Tombstone({ subject, onDelete, onAddTopic, onRemoveTopic, onToggleTopic }: TombstoneProps) {
  const state = getTombstoneState(subject.curseLevel);
  // Two-step delete: first click asks for confirmation
  const [confirmingDelete, setConfirmingDelete] = useState<boolean>(false);

  return (
    <article className={classesFor(state)} data-state={state}>
      {state === 'haunted' && (
        <div className="tombstone-ghost" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C7.58 2 4 5.58 4 10v11l2.67-2 2.66 2L12 19l2.67 2 2.66-2L20 21V10c0-4.42-3.58-8-8-8zm-3 9a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm6 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3z" />
          </svg>
        </div>
      )}
      <header className="tombstone-header">
        <h2 className="tombstone-name">{subject.name}</h2>
        <CurseMeter curseLevel={subject.curseLevel} state={state} />
      </header>
      <p className="tombstone-exam-date">
        Exam: {formatExamDate(subject.examDate)} <DaysLeftChip examDate={subject.examDate} />
      </p>
      <TopicList
        topics={subject.topics}
        onToggle={onToggleTopic}
        onRemove={onRemoveTopic}
      />
      <AddTopicForm
        existingTopics={subject.topics.map((t) => t.name)}
        onAdd={onAddTopic}
      />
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
