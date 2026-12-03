import { useId, type CSSProperties } from 'react';
import type { Subject } from '../types';
import { doomPercent, doomStateFor, type DoomState } from '../utils/doomState';
import { demoProfile } from '../utils/demoProfile';
import { countdownLabel } from '../utils/countdownLabel';
import { nextUnstudiedTopic, topicProgress } from '../utils/nextRite';
import '../styles/tombstoneCard.css';

export interface TombstoneCardProps {
  subject: Subject;
  onToggleNextRite(subjectId: string, topicId: string): void;
  onDemoAction(message: string): void;
  /** XP shown on the Next Rite chip (computed by the caller so it matches real XP). */
  xpForNextRite: number;
  now?: Date;
}

const STATE_LABEL: Record<DoomState, string> = {
  critical: 'CRITICAL',
  'grim-hazard': 'GRIM HAZARD',
  restless: 'RESTLESS',
  haunted: 'HAUNTED',
};

const STATE_ICON: Record<DoomState, string> = {
  critical: '💀',
  'grim-hazard': '☠️',
  restless: '👻',
  haunted: '🕯️',
};

export function TombstoneCard({
  subject,
  onToggleNextRite,
  onDemoAction,
  xpForNextRite,
  now = new Date(),
}: TombstoneCardProps) {
  const nameId = useId();
  const doom = doomPercent(subject.curseLevel);
  const state = doomStateFor(doom);
  // Demo data: professor, course code, hue and footer counts are mock values.
  const profile = demoProfile(subject.name);
  const { studied, total, fraction } = topicProgress(subject);
  const nextRite = nextUnstudiedTopic(subject);

  return (
    <article className="tomb-card" data-state={state} aria-labelledby={nameId}>
      <div className="tomb-card__strip">
        {STATE_LABEL[state]} {doom}% DOOM
      </div>

      <header className="tomb-card__header">
        <span className="tomb-card__icon" aria-hidden="true">{STATE_ICON[state]}</span>
        <div className="tomb-card__titles">
          <h3 id={nameId} className="tomb-card__name">{subject.name}</h3>
          <p className="tomb-card__subtitle">{profile.courseCode} // {profile.professor}</p>
        </div>
      </header>

      {/* Banner: pure CSS scene; hue comes from demo data through a CSS variable */}
      <div
        className="tomb-card__banner"
        style={{ '--banner-hue': profile.hue } as CSSProperties}
      >
        <span className="tomb-card__moon" aria-hidden="true" />
        <span className="tomb-card__hills" aria-hidden="true" />
        <span className="tomb-card__chip">{countdownLabel(subject.examDate, now)}</span>
      </div>

      <div className="tomb-card__progress">
        <div className="tomb-card__progress-head">
          <span className="tomb-card__label">Rites studied</span>
          <span className="tomb-card__count">{studied} / {total}</span>
        </div>
        <div
          className="tomb-card__bar"
          role="progressbar"
          aria-label={`${subject.name} topics studied`}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={studied}
        >
          <div className="tomb-card__bar-fill" style={{ width: `${Math.round(fraction * 100)}%` }} />
        </div>
      </div>

      <div className="tomb-card__rite">
        <p className="tomb-card__label">NEXT CRUCIAL RITE</p>
        <div className="tomb-card__rite-row">
          <p className="tomb-card__rite-name">{nextRite ? nextRite.name : 'All rites performed'}</p>
          {nextRite && <span className="tomb-card__xp">+{xpForNextRite} XP</span>}
        </div>
      </div>

      <button
        type="button"
        className="tomb-card__action"
        disabled={!nextRite}
        onClick={() => nextRite && onToggleNextRite(subject.id, nextRite.id)}
      >
        Exorcise Ritual
      </button>

      <footer className="tomb-card__footer">
        <button
          type="button"
          className="tomb-card__mini"
          onClick={() => onDemoAction('Hex Cards is a demo feature')}
        >
          Hex Cards ({profile.flashcardCount})
        </button>
        <button
          type="button"
          className="tomb-card__mini"
          onClick={() => onDemoAction('Grimoire Notes is a demo feature')}
        >
          Grimoire Notes ({profile.noteCount})
        </button>
      </footer>
    </article>
  );
}
