import type { Subject } from '../types';
import { burdenStats } from '../utils/burdenStats';
import '../styles/burdenPanel.css';

export interface BurdenPanelProps {
  subjects: Subject[];
}

/** "Curse Burden Dispelled" panel: overall progress bar plus two captions. */
export function BurdenPanel({ subjects }: BurdenPanelProps) {
  const stats = burdenStats(subjects);

  return (
    <section className="burden-panel" aria-labelledby="burden-panel-title">
      <div className="burden-panel__header">
        <h2 id="burden-panel-title" className="burden-panel__title">
          Curse Burden Dispelled
        </h2>
        <span className="burden-panel__percent">{stats.percent}% Banished</span>
      </div>

      <div
        className="burden-panel__track"
        role="progressbar"
        aria-label="Curse burden dispelled"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={stats.percent}
      >
        <div className="burden-panel__fill" style={{ width: `${stats.percent}%` }} />
      </div>

      <div className="burden-panel__captions">
        <span className="burden-panel__caption">{stats.purged} Rituals Purged</span>
        <span className="burden-panel__caption">
          {stats.milestonesLeft} Doom Milestones Left
        </span>
      </div>
    </section>
  );
}
