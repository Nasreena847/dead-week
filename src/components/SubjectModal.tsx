import { useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import type { SubjectDraft } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import {
  addChip,
  removeChipAt,
  validateChip,
  validateExamDate,
  validateSubjectName,
} from '../utils/draftChips';
import { TopicChip } from './TopicChip';
import '../styles/modal.css';

interface SubjectModalProps {
  open: boolean;
  onClose(): void;
  onAdd(draft: SubjectDraft): void;
  /** Element focus returns to if the opener left the DOM (the New Subject button). */
  returnFocusTo: HTMLElement | null;
}

interface FieldErrors {
  name?: string;
  examDate?: string;
  topic?: string;
}

/**
 * Slide-in right drawer for adding a subject (name kept from the modal spec).
 * Fields: name, exam date, topic chips only.
 * The body mounts only while open, so closing (submit, Escape, backdrop)
 * discards all field state.
 */
export function SubjectModal({ open, onClose, onAdd, returnFocusTo }: SubjectModalProps) {
  if (!open) return null;
  return <ModalBody onClose={onClose} onAdd={onAdd} returnFocusTo={returnFocusTo} />;
}

type BodyProps = Omit<SubjectModalProps, 'open'>;

function ModalBody({ onClose, onAdd, returnFocusTo }: BodyProps) {
  const [name, setName] = useState('');
  const [examDate, setExamDate] = useState('');
  const [chips, setChips] = useState<string[]>([]);
  const [topicInput, setTopicInput] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  const panelRef = useRef<HTMLDivElement>(null);
  const topicRef = useRef<HTMLInputElement>(null);
  // Fallback target for focus return, kept current without re-running the trap effect.
  const fallbackRef = useRef<HTMLElement | null>(returnFocusTo);
  fallbackRef.current = returnFocusTo;

  useFocusTrap(panelRef, true, fallbackRef);

  function handleAddChip() {
    const error = validateChip(topicInput, chips);
    const next = error ? null : addChip(chips, topicInput);
    if (!next) {
      setErrors((prev) => ({ ...prev, topic: error ?? undefined }));
      topicRef.current?.focus();
      return;
    }
    setChips(next);
    setTopicInput('');
    setErrors((prev) => ({ ...prev, topic: undefined }));
    topicRef.current?.focus(); // keep focus in the topic field
  }

  function handleTopicKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault(); // Enter adds a chip; it must not submit the form
      handleAddChip();
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: FieldErrors = {
      name: validateSubjectName(name) ?? undefined,
      examDate: validateExamDate(examDate) ?? undefined,
    };
    if (next.name || next.examDate) {
      setErrors(next);
      return;
    }
    onAdd({ name: name.trim(), examDate, topics: chips });
    onClose();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
    }
  }

  return (
    // Backdrop click closes without saving; clicks inside the panel are ignored.
    <div
      className="drawer-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={panelRef}
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="subject-modal-title"
      >
        <div className="drawer-header">
          <h2 id="subject-modal-title" className="modal-title">
            Carve New Tombstone
          </h2>
          <button
            type="button"
            className="drawer-close"
            aria-label="Close"
            onClick={onClose}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="modal-field">
            <label htmlFor="modal-subject-name">Subject name</label>
            <input
              id="modal-subject-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? 'modal-name-error' : undefined}
            />
            {errors.name && (
              <p id="modal-name-error" className="modal-error" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div className="modal-field">
            <label htmlFor="modal-exam-date">Exam date</label>
            <input
              id="modal-exam-date"
              type="date"
              value={examDate}
              onChange={(e) => {
                setExamDate(e.target.value);
                setErrors((prev) => ({ ...prev, examDate: undefined }));
              }}
              aria-invalid={errors.examDate ? true : undefined}
              aria-describedby={errors.examDate ? 'modal-date-error' : undefined}
            />
            {errors.examDate && (
              <p id="modal-date-error" className="modal-error" role="alert">
                {errors.examDate}
              </p>
            )}
          </div>

          <div className="modal-field">
            <label htmlFor="modal-topic">Topics (optional)</label>
            <div className="modal-topic-row">
              <input
                ref={topicRef}
                id="modal-topic"
                type="text"
                value={topicInput}
                onChange={(e) => {
                  setTopicInput(e.target.value);
                  setErrors((prev) => ({ ...prev, topic: undefined }));
                }}
                onKeyDown={handleTopicKeyDown}
                aria-invalid={errors.topic ? true : undefined}
                aria-describedby={errors.topic ? 'modal-topic-error' : undefined}
              />
              <button
                type="button"
                className="modal-btn modal-btn--secondary"
                onClick={handleAddChip}
                aria-label="Add topic"
              >
                +
              </button>
            </div>
            {errors.topic && (
              <p id="modal-topic-error" className="modal-error" role="alert">
                {errors.topic}
              </p>
            )}
            {chips.length > 0 && (
              <ul className="modal-chips" aria-label="Topics added">
                {chips.map((chip, i) => (
                  <TopicChip
                    key={chip.toLowerCase()}
                    name={chip}
                    onRemove={() => setChips((prev) => removeChipAt(prev, i))}
                  />
                ))}
              </ul>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="modal-btn modal-btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="modal-btn modal-btn--primary">
              Carve Tombstone
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
