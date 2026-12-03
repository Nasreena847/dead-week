import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Subject } from '../types';
import * as game from '../utils/gameStore';
import {
  loadGameStore,
  saveGameStore,
  type BrewRequest,
  type BrewResult,
  type GameState,
} from '../utils/gameStore';
import { computeFeats, newlyUnlocked, type Feat } from '../utils/feats';
import { levelProgressFor, type LevelProgress } from '../utils/levelCurve';

export interface UseGameStoreOptions {
  subjects: Subject[];
  onSaveError?: (message: string) => void;
  onXpGain?: (amount: number) => void;
  onFeatUnlocked?: (names: string[]) => void;
}

export interface UseGameStoreResult {
  state: GameState;
  level: LevelProgress;
  feats: Feat[];
  markTopicStudied(wasStudied: boolean, nowStudied: boolean, now?: Date): void;
  claimDailyRite(now?: Date): void;
  toggleCursedSurge(): void;
  drinkCauldron(): boolean;
  addPomodoroXp(): void;
  consumeTranceBonus(): number;
  toggleGhostLightMode(): void;
  toggleAmbientSound(): void;
  setAmbientSound(on: boolean): void;
  addXp(amount: number): void;
  brewPotion(request: BrewRequest): BrewResult;
}

/**
 * Gamification store. The latest state lives in a ref so every intent reads the
 * current value (no stale closures) and side effects (save, callbacks) run once
 * per call, outside any state updater, which keeps StrictMode from doubling them.
 * Never touches "dead-week:subjects".
 */
export function useGameStore(options: UseGameStoreOptions): UseGameStoreResult {
  const { subjects } = options;
  const [state, setState] = useState<GameState>(loadGameStore);
  const stateRef = useRef<GameState>(state);

  // Always call the latest callbacks without re-creating intents.
  const optsRef = useRef(options);
  optsRef.current = options;

  /** Apply a pure transition, persist, and report XP gained. Returns true if state changed. */
  const commit = useCallback((transition: (s: GameState) => GameState): boolean => {
    const prev = stateRef.current;
    const next = transition(prev);
    if (next === prev) return false;
    stateRef.current = next;
    setState(next);
    const err = saveGameStore(next);
    if (err !== null) optsRef.current.onSaveError?.(err);
    const gained = next.xp - prev.xp;
    if (gained > 0) optsRef.current.onXpGain?.(gained);
    return true;
  }, []);

  const markTopicStudied = useCallback(
    (wasStudied: boolean, nowStudied: boolean, now: Date = new Date()): void => {
      // Only an unstudied -> studied change earns anything; unstudying is a no-op.
      if (!wasStudied && nowStudied) commit((s) => game.applyStudied(s, now));
      else if (wasStudied && !nowStudied) commit(game.applyUnstudied);
    },
    [commit],
  );

  const claimDailyRite = useCallback(
    (now: Date = new Date()): void => {
      commit((s) => game.claimDailyRite(s, now));
    },
    [commit],
  );

  const toggleCursedSurge = useCallback((): void => {
    commit(game.toggleCursedSurge);
  }, [commit]);

  const drinkCauldron = useCallback((): boolean => commit(game.drinkCauldron), [commit]);

  const addPomodoroXp = useCallback((): void => {
    commit(game.addPomodoroXp);
  }, [commit]);

  const consumeTranceBonus = useCallback((): number => {
    const minutes = stateRef.current.tranceBonusMinutes;
    commit(game.consumeTranceBonus);
    return minutes;
  }, [commit]);

  const toggleGhostLightMode = useCallback((): void => {
    commit(game.toggleGhostLight);
  }, [commit]);

  const toggleAmbientSound = useCallback((): void => {
    commit(game.toggleAmbientSound);
  }, [commit]);

  const setAmbientSound = useCallback(
    (on: boolean): void => {
      commit((s) => (s.ambientSoundOn === on ? s : { ...s, ambientSoundOn: on }));
    },
    [commit],
  );

  const addXp = useCallback((amount: number): void => {
    commit((s) => game.addXp(s, amount));
  }, [commit]);

  const brewPotion = useCallback(
    (request: BrewRequest): BrewResult => {
      let result!: BrewResult;
      // commit saves and fires onXpGain (with the awarded amount) only if state changed.
      commit((s) => {
        result = game.brewPotion(s, request);
        return result.state;
      });
      return result;
    },
    [commit],
  );

  const level = useMemo(() => levelProgressFor(state.xp), [state.xp]);
  const feats = useMemo(() => computeFeats(subjects, state), [subjects, state]);

  // Detect newly unlocked feats. The first run only records the baseline.
  const prevFeatsRef = useRef<Feat[] | null>(null);
  useEffect(() => {
    const prev = prevFeatsRef.current;
    prevFeatsRef.current = feats;
    if (prev === null) return;
    const unlocked = newlyUnlocked(prev, feats);
    if (unlocked.length > 0) optsRef.current.onFeatUnlocked?.(unlocked.map((f) => f.name));
  }, [feats]);

  return {
    state,
    level,
    feats,
    markTopicStudied,
    claimDailyRite,
    toggleCursedSurge,
    drinkCauldron,
    addPomodoroXp,
    consumeTranceBonus,
    toggleGhostLightMode,
    toggleAmbientSound,
    setAmbientSound,
    addXp,
    brewPotion,
  };
}
