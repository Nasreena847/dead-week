import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import type { Subject } from '../types';
import { ritualStatus } from '../utils/ritualStatus';
import { nearestExamSubject } from '../utils/witchingHour';
import { validateTopicName } from '../utils/topicValidation';
import '../styles/ritualChecklist.css';

export interface RitualChecklistProps {
  subjects: Subject[];
  onToggleTopic(subjectId: string, topicId: string): void;
  onAddTopic(subjectId: string, name: string): string | null;
  onNewTombstone?(): void;
  now?: Date;
}

const XP_PER_RITUAL = 10;

export function RitualChecklist({
  subjects,
  onToggleTopic,
  onAddTopic,
  onNewTombstone,
  now,
}: RitualChecklistProps) {
  const uid = useId();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);

  const clock = now ?? new Date();
  const rituals = subjects.flatMap((s) => s.topics.map((t) => ({ subject: s, topic: t })));
  const studied = rituals.filter((r) => r.topic.studied).length;

  // Selected subject: user's pick if it still exists, else nearest exam, else first.
  const selected =
    subjects.find((s) => s.id === pickedId) ??
    nearestExamSubject(subjects, clock) ??
    subjects[0] ??
    null;
  const noSubjects = subjects.length === 0;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const trimmed = name.trim();
    const invalid = validateTopicName(
      trimmed,
      selected.topics.map((t) => t.name),
    );
    if (invalid) {
      setError(invalid);
      return;
    }
    const failure = onAddTopic(selected.id, trimmed);
    if (failure) {
      setError(failure);
      return;
    }
    setError(null);
    setName('');
  }

  const inputId = `${uid}-input`;
  const selectId = `${uid}-subject`;
  const errorId = `${uid}-error`;

  return (
    <section id="rituals" className="rituals" aria-labelledby={`${uid}-title`}>
      <header className="rituals__header">
        <div>
          <h2 id={`${uid}-title`} className="rituals__title">Grimoire Ritual Checklist</h2>
          <p className="rituals__summary">
            Perform incantations to reduce Doom Severity across subjects.
          </p>
        </div>
        <span className="rituals__count">{studied} / {rituals.length} Rituals Dispelled</span>
      </header>

      {rituals.length > 0 && (
        <ul className="rituals__list">
          {rituals.map(({ subject, topic }) => {
            const status = ritualStatus(topic.studied, subject.examDate, clock);
            const checkId = `${uid}-${topic.id}`;
            return (
              <li key={topic.id} className="rituals__row">
                <label className="rituals__check" htmlFor={checkId}>
                  <input
                    id={checkId}
                    type="checkbox"
                    checked={topic.studied}
                    onChange={() => onToggleTopic(subject.id, topic.id)}
                    aria-label={`Mark ${topic.name} as studied`}
                  />
                </label>
                <div className="rituals__body">
                  <span
                    className={
                      topic.studied ? 'rituals__name rituals__name--studied' : 'rituals__name'
                    }
                  >
                    {topic.name}
                  </span>
                  <span className="rituals__meta">
                    {subject.name} • +{XP_PER_RITUAL} XP
                  </span>
                </div>
                <span className={`rituals__status rituals__status--${status.toLowerCase()}`}>
                  {status}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <form className="rituals__form" onSubmit={handleSubmit} noValidate>
        <label className="rituals__sr" htmlFor={inputId}>New ritual name</label>
        <input
          id={inputId}
          className="rituals__input"
          type="text"
          value={name}
          disabled={noSubjects}
          placeholder="Inscribe a new ritual or study quest into the grimoire..."
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        {subjects.length > 1 && selected && (
          <>
            <label className="rituals__sr" htmlFor={selectId}>Subject</label>
            <select
              id={selectId}
              className="rituals__select"
              value={selected.id}
              onChange={(e) => {
                setPickedId(e.target.value);
                setError(null);
              }}
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </>
        )}
        <button type="submit" className="rituals__submit" disabled={noSubjects}>
          Inscribe
        </button>
      </form>

      {error && (
        <p id={errorId} className="rituals__error" role="alert">{error}</p>
      )}

      {noSubjects && (
        <p className="rituals__prompt">
          {onNewTombstone ? (
            <button type="button" className="rituals__link" onClick={onNewTombstone}>
              Carve a tombstone first
            </button>
          ) : (
            'Carve a tombstone first'
          )}
        </p>
      )}
    </section>
  );
}
