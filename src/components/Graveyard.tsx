import { useEffect, useState, type CSSProperties } from 'react';
import type { Subject } from '../types';
import { Tombstone } from './Tombstone';

interface GraveyardProps {
  subjects: Subject[];
  onDelete(id: string): void;
  onAddTopic(subjectId: string, name: string): void;
  onRemoveTopic(subjectId: string, topicId: string): void;
  onToggleTopic(subjectId: string, topicId: string): void;
}

// Intro lasts at most 3s (13.3); afterwards cards added later don't replay it
const INTRO_DURATION_MS = 3000;

export function Graveyard({ subjects, onDelete, onAddTopic, onRemoveTopic, onToggleTopic }: GraveyardProps) {
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), INTRO_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  if (subjects.length === 0) {
    return (
      <div className="graveyard graveyard--empty">
        <div className="graveyard-ghost" aria-hidden="true">
          <svg viewBox="0 0 64 80" width="64" height="80" fill="currentColor" focusable="false">
            {/* Ghost body with wavy hem */}
            <path d="M32 4C16 4 8 16 8 32v40l8-6 8 8 8-8 8 8 8-8 8 6V32C56 16 48 4 32 4z" />
            {/* Eyes and mouth are cut out via the page background colour */}
            <ellipse cx="24" cy="32" rx="4" ry="6" fill="#0d0816" />
            <ellipse cx="40" cy="32" rx="4" ry="6" fill="#0d0816" />
            <ellipse cx="32" cy="48" rx="4" ry="5" fill="#0d0816" />
          </svg>
        </div>
        <p className="graveyard-empty-message">The graveyard is empty... for now</p>
      </div>
    );
  }

  return (
    <div className={intro ? 'graveyard graveyard--intro' : 'graveyard'}>
      {subjects.map((subject, index) => (
        <div
          key={subject.id}
          className="graveyard-slot"
          style={{ '--card-index': index } as CSSProperties}
        >
          <Tombstone
            subject={subject}
            onDelete={() => onDelete(subject.id)}
            onAddTopic={(name) => onAddTopic(subject.id, name)}
            onRemoveTopic={(topicId) => onRemoveTopic(subject.id, topicId)}
            onToggleTopic={(topicId) => onToggleTopic(subject.id, topicId)}
          />
        </div>
      ))}
    </div>
  );
}
