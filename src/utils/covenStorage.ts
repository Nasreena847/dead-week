import { BASE_KARMA, isGhostId, isRoomId } from './covenData';
import type { GhostId } from './covenData';
import { defaultCovenState } from './covenState';
import type { CovenState } from './covenState';

export const COVEN_STORAGE_KEY = 'dead-week:coven';

/** Parses a stored value safely. Never throws; invalid parts fall back to defaults. */
export function parseCovenState(raw: string | null): CovenState {
  if (raw === null) return defaultCovenState();
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return defaultCovenState();
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return defaultCovenState();
  const obj = data as Record<string, unknown>;

  const whispered: GhostId[] = [];
  if (Array.isArray(obj.whispered)) {
    for (const id of obj.whispered) {
      if (isGhostId(id) && !whispered.includes(id)) whispered.push(id);
    }
  }

  const karma =
    typeof obj.karma === 'number' && Number.isFinite(obj.karma)
      ? Math.max(0, Math.floor(obj.karma))
      : BASE_KARMA;

  return {
    joinedRoom: isRoomId(obj.joinedRoom) ? obj.joinedRoom : null,
    whispered,
    karma,
    buddy: isGhostId(obj.buddy) ? obj.buddy : null,
  };
}

export function serializeCovenState(state: CovenState): string {
  return JSON.stringify({
    joinedRoom: state.joinedRoom,
    whispered: state.whispered,
    karma: state.karma,
    buddy: state.buddy,
  });
}

export function loadCoven(): CovenState {
  try {
    return parseCovenState(localStorage.getItem(COVEN_STORAGE_KEY));
  } catch {
    return defaultCovenState();
  }
}

/** Writes state; a failing write is ignored so the page keeps its in-memory state. */
export function saveCoven(state: CovenState): void {
  try {
    localStorage.setItem(COVEN_STORAGE_KEY, serializeCovenState(state));
  } catch {
    // Storage unavailable or full: continue in memory.
  }
}
