import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { Subject } from '../types';
import { highestCurse } from '../utils/highestCurse';
import { detectWispEvent, moodFor } from '../utils/wispEvents';
import type { WispMood } from '../utils/wispEvents';
import {
  CHECKED_LINE,
  CLICK_LINES,
  HAPPY_LINES,
  WORRIED_LINES,
  greetingFor,
  pickLine,
} from '../utils/wispMessages';

export const GREETING_MS = 4000;
const BUBBLE_MS = 3000;

export interface WispBubble {
  id: number;
  text: string;
  visible: boolean;
}

export interface WispView {
  mood: WispMood;
  docked: boolean; // resting near the header
  bubble: WispBubble | null;
  spinId: number; // changes to replay the spin animation
  onWispClick(): void;
}

interface WispState {
  docked: boolean;
  bubble: WispBubble | null;
  spinId: number;
  happy: boolean;
  hideMs: number; // how long the current bubble stays up
}

type Action =
  | { type: 'show'; text: string; spin?: boolean; happy?: boolean }
  | { type: 'hide' };

function reducer(state: WispState, action: Action): WispState {
  switch (action.type) {
    case 'show':
      return {
        ...state,
        bubble: { id: (state.bubble?.id ?? 0) + 1, text: action.text, visible: true },
        spinId: action.spin ? state.spinId + 1 : state.spinId,
        happy: action.happy ?? false,
        hideMs: BUBBLE_MS,
      };
    case 'hide':
      // Keep the last text so the bubble can fade out. Hiding also undocks Wisp.
      return {
        ...state,
        docked: false,
        happy: false,
        bubble: state.bubble ? { ...state.bubble, visible: false } : null,
      };
  }
}

export function useWisp(subjects: readonly Subject[]): WispView {
  const [state, dispatch] = useReducer(reducer, subjects.length, (count): WispState => ({
    docked: true,
    bubble: { id: 1, text: greetingFor(count), visible: true },
    spinId: 0,
    happy: false,
    hideMs: GREETING_MS,
  }));

  // Previous snapshot. Starts equal to the current value, so the first run
  // (and StrictMode's second run) finds no change and fires no event.
  const prevRef = useRef(subjects);
  useEffect(() => {
    const event = detectWispEvent(prevRef.current, subjects);
    prevRef.current = subjects;
    if (!event) return;
    if (event.type === 'fullyStudied') {
      dispatch({ type: 'show', text: pickLine(HAPPY_LINES), spin: true, happy: true });
    } else if (event.type === 'worried') {
      dispatch({ type: 'show', text: pickLine(WORRIED_LINES) });
    } else {
      dispatch({ type: 'show', text: CHECKED_LINE, spin: true });
    }
  }, [subjects]);

  // One hide timer per visible bubble. A new bubble changes the id, which
  // clears the old timer. Cleanup also covers unmount.
  const bubbleId = state.bubble?.id;
  const visible = state.bubble?.visible ?? false;
  const { hideMs } = state;
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => dispatch({ type: 'hide' }), hideMs);
    return () => clearTimeout(timer);
  }, [bubbleId, visible, hideMs]);

  const onWispClick = useCallback(() => {
    dispatch({ type: 'show', text: pickLine(CLICK_LINES), spin: true });
  }, []);

  const mood: WispMood = state.happy ? 'happy' : moodFor(highestCurse(subjects));

  return {
    mood,
    docked: state.docked,
    bubble: state.bubble,
    spinId: state.spinId,
    onWispClick,
  };
}
