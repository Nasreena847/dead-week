import './styles/global.css';
import './styles/tombstone.css';
import './styles/wisp.css';
import './App.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PageId, SubjectDraft } from './types';
import { useSubjects } from './hooks/useSubjects';
import { useGameStore } from './hooks/useGameStore';
import { useAmbientSound } from './hooks/useAmbientSound';
import { usePomodoro } from './hooks/usePomodoro';
import { useToast } from './hooks/useToast';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { localDateString } from './utils/gameStore';
import { Intro } from './components/Intro';
import { IntroErrorBoundary } from './components/IntroErrorBoundary';
import { AppShell, type XpGain } from './components/AppShell';
import { Wisp } from './components/Wisp';

import { hashForPage, pageFromHash } from './utils/hashRouting';

const PAGE_HEADING_IDS: Record<PageId, string> = {
  grimoire: 'hero-card-title',
  tombstones: 'tombstones-page-title',
  cauldron: 'cauldron-page-title',
  witching: 'witching-page-title',
  coven: 'coven-page-title',
};

export default function App() {
  const subjectsApi = useSubjects();
  const { subjects, storageError } = subjectsApi;
  const reducedMotion = usePrefersReducedMotion();
  const { toasts, showToast, dismissToast } = useToast();

  const [page, setPage] = useState<PageId>(() => pageFromHash(window.location.hash));
  const [introDone, setIntroDone] = useState(false);
  const [xpGain, setXpGain] = useState<XpGain | null>(null);
  const xpGainId = useRef(0);

  const game = useGameStore({
    subjects,
    onSaveError: (message) => showToast(message, 'error'),
    onXpGain: (amount) => setXpGain({ id: ++xpGainId.current, amount }),
    onFeatUnlocked: (names) => names.forEach((n) => showToast(`Feat unlocked: ${n}`, 'success')),
  });

  const ambient = useAmbientSound({
    onError: (message) => showToast(message, 'error'),
  });

  const pomodoro = usePomodoro({
    onComplete: () => {
      game.addPomodoroXp();
      showToast('Pomodoro complete. The crypt is quiet.', 'success');
    },
    consumeTranceBonus: game.consumeTranceBonus,
  });

  // Surface subject save failures as a toast as well as the banner.
  useEffect(() => {
    if (storageError) showToast(storageError, 'error');
  }, [storageError, showToast]);

  // Keep the persisted sound flag in step with the real audio state.
  const { setAmbientSound } = game;
  useEffect(() => {
    setAmbientSound(ambient.enabled);
  }, [ambient.enabled, setAmbientSound]);

  const finishIntro = useCallback(() => setIntroDone(true), []);

  // Move focus to the main content heading as soon as the Intro ends.
  useEffect(() => {
    if (!introDone) return;
    const heading = document.getElementById('hero-card-title');
    if (!heading) return;
    heading.setAttribute('tabindex', '-1');
    heading.focus();
  }, [introDone]);

  // Keep the URL hash in step with the page (no router; hash only, no storage).
  useEffect(() => {
    const wanted = hashForPage(page);
    if (window.location.hash === wanted) return;
    if (wanted) window.location.hash = wanted;
    else history.replaceState(null, '', window.location.pathname + window.location.search);
  }, [page]);

  // Back/forward or manual hash edits switch the page too.
  useEffect(() => {
    const onHashChange = () => setPage(pageFromHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Move focus to the new page's heading on page change (skip the first mount;
  // the intro-end effect handles that).
  const firstPageRun = useRef(true);
  useEffect(() => {
    if (firstPageRun.current) {
      firstPageRun.current = false;
      return;
    }
    const heading = document.getElementById(PAGE_HEADING_IDS[page]);
    if (!heading) return;
    heading.setAttribute('tabindex', '-1');
    heading.focus();
  }, [page]);

  // One handler for SubjectCard and RitualChecklist: toggle, then tell the game store.
  const handleToggleTopic = (subjectId: string, topicId: string) => {
    const wasStudied = subjects
      .find((s) => s.id === subjectId)
      ?.topics.find((t) => t.id === topicId)?.studied;
    if (wasStudied === undefined) return;
    subjectsApi.toggleTopic(subjectId, topicId);
    game.markTopicStudied(wasStudied, !wasStudied);
  };

  const handleAddSubject = (draft: SubjectDraft) => {
    subjectsApi.addSubject(draft);
    showToast(`Tombstone carved: ${draft.name}`, 'success');
  };

  const handleDrink = () => {
    if (game.drinkCauldron()) showToast('Elixir of Focus brewed. +10 min trance.', 'success');
  };

  if (!introDone) {
    return (
      <IntroErrorBoundary onError={finishIntro}>
        <Intro onFinish={finishIntro} reducedMotion={reducedMotion} />
      </IntroErrorBoundary>
    );
  }

  return (
    <>
      <AppShell
        subjects={subjects}
        page={page}
        onNavigatePage={setPage}
        onDemoAction={(message) => showToast(message, 'info')}
        streak={game.state.streak}
        cursedSurge={game.state.cursedSurge}
        level={game.level.level}
        rankTitle={game.level.rankTitle}
        xpIntoLevel={game.level.xpIntoLevel}
        xpForLevel={game.level.xpForLevel}
        dailyRiteClaimed={game.state.dailyRiteClaimedDate === localDateString(new Date())}
        ambientSoundOn={ambient.enabled}
        ghostLightMode={game.state.ghostLightMode}
        ingredients={game.state.ingredients}
        xp={game.state.xp}
        brewsDrunk={game.state.brewsDrunk}
        onBrew={game.brewPotion}
        onToast={(message, kind) => showToast(message, kind ?? 'info')}
        onAddXp={game.addXp}
        feats={game.feats}
        pomodoro={pomodoro}
        onAddSubject={handleAddSubject}
        onDeleteSubject={subjectsApi.deleteSubject}
        onAddTopic={subjectsApi.addTopic}
        onRemoveTopic={subjectsApi.removeTopic}
        onToggleTopic={handleToggleTopic}
        onClaimRite={() => game.claimDailyRite()}
        onToggleCursedSurge={game.toggleCursedSurge}
        onToggleAmbientSound={ambient.toggle}
        onToggleGhostLightMode={game.toggleGhostLightMode}
        onDrinkCauldron={handleDrink}
        onWhisper={() => showToast('Your ghost whisper drifts into the dark.', 'info')}
        toasts={toasts}
        onDismissToast={dismissToast}
        xpGain={xpGain}
      />
      <Wisp subjects={subjects} />
    </>
  );
}
