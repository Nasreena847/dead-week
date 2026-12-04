import { BASE_KARMA, WHISPER_KARMA, isGhostId } from './covenData';
import type { GhostId, Room, RoomId } from './covenData';

export interface CovenState {
  joinedRoom: RoomId | null;
  /** Unique ids of ghosts that already received a whisper. */
  whispered: GhostId[];
  /** Non-negative whole number. */
  karma: number;
  buddy: GhostId | null;
}

export function defaultCovenState(): CovenState {
  return { joinedRoom: null, whispered: [], karma: BASE_KARMA, buddy: null };
}

/** Joins a room; any previously joined room is left implicitly (only one can be joined). */
export function enterRoom(state: CovenState, id: RoomId): CovenState {
  return { ...state, joinedRoom: id };
}

export function leaveRoom(state: CovenState): CovenState {
  return { ...state, joinedRoom: null };
}

/** Base count plus 1 only for the joined room. */
export function roomGhostCount(room: Room, state: CovenState): number {
  return room.baseGhosts + (state.joinedRoom === room.id ? 1 : 0);
}

/** Adds karma once per ghost; unknown ids and repeats leave the state unchanged. */
export function sendWhisper(state: CovenState, id: GhostId): CovenState {
  if (!isGhostId(id) || state.whispered.includes(id)) return state;
  return { ...state, whispered: [...state.whispered, id], karma: state.karma + WHISPER_KARMA };
}

export function setBuddy(state: CovenState, id: GhostId | null): CovenState {
  if (id !== null && !isGhostId(id)) return state;
  return { ...state, buddy: id };
}
