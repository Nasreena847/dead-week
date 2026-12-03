import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import '../styles/shell.css';
import type { PageId, Subject, SubjectDraft } from '../types';
import type { Feat } from '../utils/feats';
import type { BrewRequest, BrewResult, Ingredients } from '../utils/gameStore';
import type { Toast as ToastItem } from '../hooks/useToast';
import { shouldOpenOnN } from '../utils/keyboard';
import { levelChipLabel } from '../utils/levelCurve';
import { AtmosphereLayer } from './AtmosphereLayer';
import { NAV_ITEMS, Sidebar, type SectionId } from './Sidebar';
import { TombstonesPage } from './TombstonesPage';
import CauldronPage from './CauldronPage';
import { WitchingPage } from './WitchingPage';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { xpForStudyAction } from '../utils/gameStore';
import { SidebarDrawer } from './SidebarDrawer';
import { TopBar } from './TopBar';
import { HeroCard, type HeroCardProps } from './HeroCard';
import { SubjectsOfTheCrypt } from './SubjectsOfTheCrypt';
import { RitualChecklist } from './RitualChecklist';
import { WispCard } from './WispCard';
import { HauntedCauldron } from './HauntedCauldron';
import { ArcaneFeats } from './ArcaneFeats';
import { CovenPanel } from './CovenPanel';
import { AddSubjectDrawer } from './AddSubjectDrawer';
import { Toast } from './Toast';
import { XpPopup } from './XpPopup';

/** A just-earned XP amount. `id` must change for every new gain so the pop-up replays. */
export interface XpGain {
  id: number;
  amount: number;
}

export interface AppShellProps {
  subjects: Subject[];

  // Game state (already derived by the caller)
  streak: number;
  cursedSurge: boolean;
  level: number;
  rankTitle: string;
  xpIntoLevel: number;
  xpForLevel: number;
  dailyRiteClaimed: boolean;
  ambientSoundOn: boolean;
  ghostLightMode: boolean;
  ingredients: Ingredients;
  xp: number;
  brewsDrunk: number;
  onBrew(request: BrewRequest): BrewResult;
  onToast(message: string): void;
  feats: Feat[];
  pomodoro: HeroCardProps['pomodoro'];

  // Subject handlers
  onAddSubject(draft: SubjectDraft): void;
  onDeleteSubject(id: string): void;
  onAddTopic(subjectId: string, name: string): string | null;
  onRemoveTopic(subjectId: string, topicId: string): void;
  onToggleTopic(subjectId: string, topicId: string): void;

  // Game handlers
  onClaimRite(): void;
  onToggleCursedSurge(): void;
  onToggleAmbientSound(): void;
  onToggleGhostLightMode(): void;
  onDrinkCauldron(): void;
  onWhisper(): void;

  /** Current page; owned by App (hash sync, focus). */
  page: PageId;
  onNavigatePage(page: PageId): void;
  /** Shows a toast for demo-only controls on the Tombstones page. */
  onDemoAction(message: string): void;

  // Toasts
  toasts: ToastItem[];
  onDismissToast(id: number): void;

  /** Latest XP gain; the shell shows "+<amount> XP" next to the control last used. */
  xpGain?: XpGain | null;
  /** Injectable clock for tests. */
  now?: Date;
}

interface PopupState extends XpGain {
  left: number;
  top: number;
}

/** scrollIntoView is missing in jsdom, so guard the call. */
function scrollToSection(id: string, smooth: boolean): void {
  const el = document.getElementById(id);
  if (el && typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  }
}

/**
 * Page layout after the Intro: sidebar (permanent at 1024px+, drawer below),
 * sticky top bar, main column plus right column, drawers, toasts and XP pop-up.
 * Presentational: all data and handlers arrive through props.
 */
export function AppShell(props: AppShellProps) {
  const {
    subjects,
    ghostLightMode,
    xpGain,
    now,
    toasts,
    onDismissToast,
    onAddSubject,
    onToggleTopic,
    onAddTopic,
  } = props;

  const [lastGrimoireSection, setLastGrimoireSection] = useState<SectionId>('grimoire');
  const [pendingScroll, setPendingScroll] = useState<{ id: SectionId } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [popup, setPopup] = useState<PopupState | null>(null);

  const burgerRef = useRef<HTMLButtonElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  // Last button/input the user clicked; the XP pop-up anchors to it.
  const lastControlRef = useRef<Element | null>(null);
  const lastGainIdRef = useRef<number | null>(xpGain?.id ?? null);

  const reducedMotionSmooth =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const { page, onNavigatePage } = props;
  const prefersReducedMotion = usePrefersReducedMotion();
  const activeSection: SectionId =
    page === 'tombstones'
      ? 'tombstones'
      : page === 'cauldron'
        ? 'cauldron'
        : page === 'witching'
          ? 'witching'
          : lastGrimoireSection;

  const handleNavigate = useCallback(
    (id: SectionId) => {
      const target = NAV_ITEMS.find((n) => n.id === id)?.target;
      if (!target) return;
      onNavigatePage(target.page);
      if (target.page === 'grimoire') {
        setLastGrimoireSection(id);
        // The Grimoire content may not be mounted yet; scroll in an effect below.
        setPendingScroll({ id });
      }
    },
    [onNavigatePage],
  );

  // Scroll once the Grimoire content is mounted. A fresh object per click replays the scroll.
  useEffect(() => {
    if (!pendingScroll || page !== 'grimoire') return;
    scrollToSection(pendingScroll.id, reducedMotionSmooth);
    setPendingScroll(null);
  }, [pendingScroll, page, reducedMotionSmooth]);

  // N opens the Add Subject drawer unless typing or a dialog is open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (shouldOpenOnN(e, document.activeElement, addOpen || menuOpen)) {
        e.preventDefault();
        setAddOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [addOpen, menuOpen]);

  // Remember the control the user last activated (capture phase, any child).
  function rememberControl(e: ReactMouseEvent) {
    const target = e.target as Element | null;
    lastControlRef.current = target?.closest('button, input, label') ?? null;
  }

  // New XP gain: anchor the pop-up to the triggering control, else the top bar XP area.
  useEffect(() => {
    if (!xpGain || xpGain.id === lastGainIdRef.current) return;
    lastGainIdRef.current = xpGain.id;
    const anchor =
      lastControlRef.current && lastControlRef.current.isConnected
        ? lastControlRef.current
        : document.querySelector('.grim-topbar__xp');
    const rect = anchor?.getBoundingClientRect();
    // Fall back to a visible spot near the top when there is no layout (e.g. jsdom).
    const left = rect && rect.width > 0 ? rect.left + rect.width / 2 : 80;
    const top = rect && rect.height > 0 ? rect.top : 80;
    setPopup({ ...xpGain, left, top });
  }, [xpGain]);

  const clearPopup = useCallback(() => setPopup(null), []);

  const sidebarProps = {
    level: props.level,
    rankTitle: props.rankTitle,
    activeSection,
    cursedSurge: props.cursedSurge,
    onNavigate: handleNavigate,
    onToggleCursedSurge: props.onToggleCursedSurge,
    ambientSoundOn: props.ambientSoundOn,
    onToggleAmbientSound: props.onToggleAmbientSound,
  };

  return (
    <div
      className={`app-shell${ghostLightMode ? ' app-shell--ghost-light' : ''}`}
      onClickCapture={rememberControl}
    >
      <AtmosphereLayer bright={ghostLightMode} />

      <div className="app-shell__layout">
        <Sidebar {...sidebarProps} className="sidebar--permanent" />
        <SidebarDrawer
          {...sidebarProps}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          returnFocusTo={burgerRef.current}
        />

        <div className="app-shell__body">
          <TopBar
            streak={props.streak}
            levelLabel={levelChipLabel(props.level)}
            xpIntoLevel={props.xpIntoLevel}
            xpForLevel={props.xpForLevel}
            ambientSoundOn={props.ambientSoundOn}
            onToggleSound={props.onToggleAmbientSound}
            onOpenMenu={() => setMenuOpen(true)}
            burgerRef={burgerRef}
          />

          {/* Content region; bottom padding keeps the floating Wisp clear of the last row */}
          <main ref={mainRef} className="app-shell__content" id="main-content">
            {page === 'cauldron' ? (
              <CauldronPage
                xp={props.xp}
                brewsDrunk={props.brewsDrunk}
                ingredients={props.ingredients}
                reducedMotion={prefersReducedMotion}
                onBrew={props.onBrew}
                onReturn={() => onNavigatePage('grimoire')}
                onToast={props.onToast}
              />
            ) : page === 'witching' ? (
              <WitchingPage
                subjects={subjects}
                onToggleTopic={onToggleTopic}
                onOpenAddDrawer={() => setAddOpen(true)}
                onToast={props.onToast}
                reducedMotion={prefersReducedMotion}
                now={now}
              />
            ) : page === 'tombstones' ? (
              <TombstonesPage
                subjects={subjects}
                onToggleTopic={onToggleTopic}
                onNewTombstone={() => setAddOpen(true)}
                onDemoAction={props.onDemoAction}
                reducedMotion={prefersReducedMotion}
                xpPerStudy={xpForStudyAction(props.cursedSurge)}
                now={now}
              />
            ) : (
              <>
                <div className="app-shell__main-col">
                  <HeroCard
                    subjects={subjects}
                    streak={props.streak}
                    cursedSurge={props.cursedSurge}
                    level={props.level}
                    rankTitle={props.rankTitle}
                    xpIntoLevel={props.xpIntoLevel}
                    xpForLevel={props.xpForLevel}
                    dailyRiteClaimed={props.dailyRiteClaimed}
                    onClaimRite={props.onClaimRite}
                    ambientSoundOn={props.ambientSoundOn}
                    onToggleAmbientSound={props.onToggleAmbientSound}
                    ghostLightMode={ghostLightMode}
                    onToggleGhostLightMode={props.onToggleGhostLightMode}
                    pomodoro={props.pomodoro}
                    now={now}
                  />
                  <SubjectsOfTheCrypt
                    subjects={subjects}
                    onNewTombstone={() => setAddOpen(true)}
                    onDelete={props.onDeleteSubject}
                    onAddTopic={onAddTopic}
                    onRemoveTopic={props.onRemoveTopic}
                    onToggleTopic={onToggleTopic}
                    now={now}
                  />
                  <RitualChecklist
                    subjects={subjects}
                    onToggleTopic={onToggleTopic}
                    onAddTopic={onAddTopic}
                    onNewTombstone={() => setAddOpen(true)}
                    now={now}
                  />
                  <WispCard />
                </div>

                <div className="app-shell__side-col">
                  <HauntedCauldron ingredients={props.ingredients} onDrink={props.onDrinkCauldron} />
                  <ArcaneFeats feats={props.feats} />
                  <CovenPanel onWhisper={props.onWhisper} />
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      <AddSubjectDrawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={(draft) => {
          onAddSubject(draft);
          setAddOpen(false);
        }}
        returnFocusTo={mainRef.current}
      />

      <Toast toasts={toasts} onDismiss={onDismissToast} />

      {popup && (
        <div className="app-shell__xp" style={{ left: popup.left, top: popup.top }}>
          <XpPopup key={popup.id} amount={popup.amount} onDone={clearPopup} />
        </div>
      )}
    </div>
  );
}
