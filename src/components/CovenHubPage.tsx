import { useCallback, useMemo, useRef, useState } from 'react';
import { useBreakTimer } from '../hooks/useBreakTimer';
import { useCovenState } from '../hooks/useCovenState';
import { useNow } from '../hooks/useNow';
import { useSoundscape } from '../hooks/useSoundscape';
import {
  BASE_TRANCE_GHOSTS,
  DEFAULT_TRANCE_TITLE,
  GHOSTS,
  LEADERBOARD_ENTRIES,
  ROOMS,
  TRANCE_SECONDS,
} from '../utils/covenData';
import type { GhostId, RoomId } from '../utils/covenData';
import { roomGhostCount } from '../utils/covenState';
import { pickBuddy } from '../utils/buddy';
import { formatTimer } from '../utils/formatTimer';
import { POMODORO_XP } from '../utils/gameStore';
import { rankLeaderboard } from '../utils/leaderboard';
import { focusXp, ringFraction, tagSeconds } from '../utils/roomTimer';
import { CasperHostCard } from './CasperHostCard';
import { CovenHero } from './CovenHero';
import { GhostList } from './GhostList';
import { Leaderboard } from './Leaderboard';
import { RoomGrid } from './RoomGrid';
import '../styles/covenPage.css';

export interface CovenHubPageProps {
  /** Real player XP from the game store. */
  xp: number;
  onAddXp(amount: number): void;
  onToast(message: string, kind?: 'info' | 'success' | 'error'): void;
  reducedMotion: boolean;
  /** Injectable clock for tests; defaults to useNow(1000). */
  now?: Date;
  /** Injectable random source for the buddy pick; defaults to Math.random. */
  random?: () => number;
}

/** Coven Study Hub page: owns state, hooks and the single live region. */
export function CovenHubPage({ xp, onAddXp, onToast, reducedMotion, now, random = Math.random }: CovenHubPageProps) {
  const [state, dispatch] = useCovenState();
  const [message, setMessage] = useState('');
  const [buddyMessage, setBuddyMessage] = useState('');

  const sound = useSoundscape({ onError: (m) => onToast(m, 'error') });

  const handleComplete = useCallback(() => {
    const amount = focusXp(POMODORO_XP);
    onAddXp(amount);
    onToast(`Trance complete! +${amount} XP`, 'success');
  }, [onAddXp, onToast]);
  const timer = useBreakTimer({ initialSeconds: TRANCE_SECONDS, onComplete: handleComplete });

  // Hook is always called; the optional prop replaces its value.
  const liveNow = useNow(1000);
  const clock = now ?? liveNow;
  // Room timers count whole seconds since mount.
  const mountedAt = useRef<number | null>(null);
  if (mountedAt.current === null) mountedAt.current = clock.getTime();
  const elapsed = Math.max(0, Math.floor((clock.getTime() - mountedAt.current) / 1000));

  const counts = useMemo(
    () => Object.fromEntries(ROOMS.map((r) => [r.id, roomGhostCount(r, state)])) as Record<RoomId, number>,
    [state],
  );
  const timers = Object.fromEntries(
    ROOMS.map((r) => [r.id, formatTimer(tagSeconds(r.timer.startSeconds, elapsed, r.timer.cycleSeconds))]),
  ) as Record<RoomId, string>;

  const rows = useMemo(() => rankLeaderboard(LEADERBOARD_ENTRIES, xp), [xp]);

  const joinedTitle = ROOMS.find((r) => r.id === state.joinedRoom)?.title;

  const handleEnter = (id: RoomId) => {
    const room = ROOMS.find((r) => r.id === id);
    dispatch({ type: 'enter', id });
    if (room) setMessage(`Entered ${room.title}`);
  };
  const handleLeave = () => {
    dispatch({ type: 'leave' });
    if (joinedTitle) setMessage(`Left ${joinedTitle}`);
  };
  const handleWhisper = (id: GhostId) => {
    if (state.whispered.includes(id)) return;
    const ghost = GHOSTS.find((g) => g.id === id);
    dispatch({ type: 'whisper', id });
    if (ghost) setMessage(`Whisper sent to ${ghost.name}. +5 Karma.`);
  };
  const handleSummon = () => {
    const ghost = pickBuddy(GHOSTS, state.buddy, random);
    dispatch({ type: 'buddy', id: ghost.id });
    const text = `Casper paired you with ${ghost.name}. Study together for ${ghost.minutesLeft} more minutes!`;
    setMessage(text);
    setBuddyMessage(text);
  };
  const handleToggleTrance = () => {
    if (timer.running) timer.reset();
    else timer.toggle();
  };

  return (
    <div className={`coven-page${reducedMotion ? ' coven--static' : ''}`}>
      <CovenHero
        karma={state.karma}
        soundOn={sound.enabled}
        onToggleSound={sound.toggle}
        trance={{
          roomTitle: joinedTitle ?? DEFAULT_TRANCE_TITLE,
          label: timer.label,
          fraction: ringFraction(timer.seconds, TRANCE_SECONDS),
          ghosts: BASE_TRANCE_GHOSTS + (timer.running ? 1 : 0),
          joined: timer.running,
          onToggle: handleToggleTrance,
        }}
      />
      <p role="status" aria-live="polite" className="coven__live">
        {message}
      </p>
      <RoomGrid
        rooms={ROOMS}
        joinedRoom={state.joinedRoom}
        counts={counts}
        timers={timers}
        onEnter={handleEnter}
        onLeave={handleLeave}
      />
      <div className="coven-presence">
        <GhostList ghosts={GHOSTS} whispered={state.whispered} onWhisper={handleWhisper} />
        <div className="coven-presence__side">
          <CasperHostCard onSummon={handleSummon} message={buddyMessage} />
          <Leaderboard rows={rows} />
        </div>
      </div>
    </div>
  );
}

export default CovenHubPage;
