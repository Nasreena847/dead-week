import { useEffect, useReducer } from 'react';
import type { GhostId, RoomId } from '../utils/covenData';
import { enterRoom, leaveRoom, sendWhisper, setBuddy } from '../utils/covenState';
import type { CovenState } from '../utils/covenState';
import { loadCoven, saveCoven } from '../utils/covenStorage';

export type CovenAction =
  | { type: 'enter'; id: RoomId }
  | { type: 'leave' }
  | { type: 'whisper'; id: GhostId }
  | { type: 'buddy'; id: GhostId };

function reducer(state: CovenState, action: CovenAction): CovenState {
  switch (action.type) {
    case 'enter':
      return enterRoom(state, action.id);
    case 'leave':
      return leaveRoom(state);
    case 'whisper':
      return sendWhisper(state, action.id);
    case 'buddy':
      return setBuddy(state, action.id);
    default:
      return state;
  }
}

/** Coven state loaded from localStorage on mount and saved after every change. */
export function useCovenState(): [CovenState, React.Dispatch<CovenAction>] {
  const [state, dispatch] = useReducer(reducer, undefined, loadCoven);
  useEffect(() => {
    saveCoven(state);
  }, [state]);
  return [state, dispatch];
}

export default useCovenState;
