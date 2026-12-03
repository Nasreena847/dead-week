import type { Subject } from '../types';
import { useNow } from '../hooks/useNow';
import { CountdownMatrix } from './CountdownMatrix';
import { BurdenPanel } from './BurdenPanel';
import LunarStrip from './LunarStrip';
import { RitesList } from './RitesList';
import { SurvivalAlchemist } from './SurvivalAlchemist';
import { PerpetualCandelabra } from './PerpetualCandelabra';
import { CasperFamiliarCard } from './CasperFamiliarCard';
import { BellTollFooter } from './BellTollFooter';
import '../styles/witchingPage.css';

export interface WitchingPageProps {
  subjects: Subject[];
  onToggleTopic(subjectId: string, topicId: string): void;
  onOpenAddDrawer(): void;
  onToast(message: string): void;
  reducedMotion: boolean;
  /** Injectable clock for tests; defaults to a live clock ticking every second. */
  now?: Date;
}

/** Witching Hour page: countdown, exam week, rites list and side widgets. */
export function WitchingPage({
  subjects,
  onToggleTopic,
  onOpenAddDrawer,
  onToast,
  reducedMotion,
  now: nowProp,
}: WitchingPageProps) {
  // Always call the hook (rules of hooks); ignore its value when a clock is injected.
  const liveNow = useNow(1000);
  const now = nowProp ?? liveNow;

  return (
    <div className="witching-page">
      <h1 id="witching-page-title" className="witching-page__title" tabIndex={-1}>
        Witching Hour
      </h1>

      <div className="witching-page__main">
        <CountdownMatrix subjects={subjects} now={now} reducedMotion={reducedMotion}>
          <BurdenPanel subjects={subjects} />
        </CountdownMatrix>
        <LunarStrip subjects={subjects} now={now} />
        <RitesList
          subjects={subjects}
          now={now}
          onToggleTopic={onToggleTopic}
          onOpenAddDrawer={onOpenAddDrawer}
          onToast={onToast}
        />
      </div>

      <div className="witching-page__side">
        <SurvivalAlchemist />
        <PerpetualCandelabra reducedMotion={reducedMotion} onToast={onToast} />
        <CasperFamiliarCard subjects={subjects} now={now} onToast={onToast} />
      </div>

      <div className="witching-page__footer">
        <BellTollFooter onToast={onToast} />
      </div>
    </div>
  );
}

export default WitchingPage;
