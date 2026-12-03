import { useState } from 'react';
import type { Subject } from '../types';
import { PageHeader } from './PageHeader';
import { AggregateDoomMeter } from './AggregateDoomMeter';
import { FilterTabs, TOMBSTONE_PANEL_ID, tabDomId } from './FilterTabs';
import { TombstoneCard } from './TombstoneCard';
import { CaspersAdviceCard } from './CaspersAdviceCard';
import { CrowOfFocusCard } from './CrowOfFocusCard';
import { filterCounts, filterSubjects, type FilterId } from '../utils/tombstoneFilter';
import { sortByExamProximity } from '../utils/sortByExamProximity';
import '../styles/tombstones.css';

export interface TombstonesPageProps {
  subjects: Subject[];
  onToggleTopic(subjectId: string, topicId: string): void;
  onNewTombstone(): void;
  onDemoAction(message: string): void;
  /** Optional override; defaults to a toast via onDemoAction. */
  onTollKnell?(): void;
  reducedMotion: boolean;
  xpPerStudy?: number;
  now?: Date;
}

const TAB_NAMES: Record<FilterId, string> = {
  all: 'All Epitaphs',
  imminent: 'Imminent Peril',
  cursed: 'Cursed Rites',
  exorcised: 'Exorcised',
};

export function TombstonesPage({
  subjects,
  onToggleTopic,
  onNewTombstone,
  onDemoAction,
  onTollKnell,
  reducedMotion,
  xpPerStudy = 10,
  now = new Date(),
}: TombstonesPageProps) {
  const [activeTab, setActiveTab] = useState<FilterId>('all');

  const counts = filterCounts(subjects);
  // Sort first, then filter (filter preserves order).
  const visible = filterSubjects(sortByExamProximity(subjects, now), activeTab);
  const hasSubjects = subjects.length > 0;

  const handleToll = onTollKnell ?? (() => onDemoAction('The death knell tolls...'));

  return (
    <section className={`tombstones-page${reducedMotion ? ' tombstones-page--reduced' : ''}`}>
      <PageHeader
        subjectCount={subjects.length}
        onTollKnell={handleToll}
        onNewTombstone={onNewTombstone}
      />
      <AggregateDoomMeter subjects={subjects} now={now} />
      <FilterTabs counts={counts} active={activeTab} onChange={setActiveTab} />

      {/* Panel always renders so the tabs' aria-controls never points at a missing element. */}
      <div
        id={TOMBSTONE_PANEL_ID}
        role="tabpanel"
        aria-labelledby={tabDomId(activeTab)}
        className="tombstones-page__panel"
      >
        {!hasSubjects ? (
          <div className="tombstones-page__empty">
            <h2 className="tombstones-page__empty-title">The graveyard lies empty... for now</h2>
            <p className="tombstones-page__empty-text">No tombstones have been carved yet.</p>
            <button type="button" className="tombstones-page__cta" onClick={onNewTombstone}>
              Carve New Tombstone
            </button>
          </div>
        ) : (
          <>
            {visible.length === 0 ? (
              <p className="tombstones-page__empty-text tombstones-page__no-match">
                No tombstones rest under “{TAB_NAMES[activeTab]}”.
              </p>
            ) : (
              <div className="tombstones-page__grid">
                {visible.map(subject => (
                  <TombstoneCard
                    key={subject.id}
                    subject={subject}
                    onToggleNextRite={onToggleTopic}
                    onDemoAction={onDemoAction}
                    xpForNextRite={xpPerStudy}
                    now={now}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div className="tombstones-page__bottom">
        <CaspersAdviceCard subjects={subjects} />
        <CrowOfFocusCard onDemoAction={onDemoAction} />
      </div>
    </section>
  );
}

export default TombstonesPage;
