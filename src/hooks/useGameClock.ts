import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import type { Chess, Color } from 'chess.js';
import {
  canWinOnTime,
  getTimeControl,
  isClockRunning,
  type ClockTimes,
  type TimeControlId,
} from '../chess/clock';

interface UseGameClockParams {
  chessRef: MutableRefObject<Chess>;
  plies: number;
  /** False on other screens and in modes that have no clock. */
  enabled: boolean;
  paused: boolean;
  onFlag: (loser: Color, winnerCanMate: boolean) => void;
}

/** Chess clock for games on this phone. It stops while the menu is open or the app is hidden. */
export function useGameClock({ chessRef, plies, enabled, paused, onFlag }: UseGameClockParams) {
  const [controlId, setControlId] = useState<TimeControlId>('none');
  const [running, setRunning] = useState<Color | null>(null);
  const [version, setVersion] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [game, setGame] = useState(0);
  const times = useRef<ClockTimes>({ w: 0, b: 0 });
  const turn = useRef<{ color: Color; startedAt: number } | null>(null);
  const lastPlies = useRef(0);
  const timesAtPly = useRef<ClockTimes[]>([]);
  const onFlagRef = useRef(onFlag);
  onFlagRef.current = onFlag;
  const control = getTimeControl(controlId);

  const getMs = useCallback((color: Color): number => {
    const spent = turn.current?.color === color ? performance.now() - turn.current.startedAt : 0;
    return Math.max(0, times.current[color] - spent);
  }, []);

  /** Charges the time used so far and stops counting. */
  const settle = useCallback(() => {
    if (!turn.current) return;
    const { color } = turn.current;
    times.current = { ...times.current, [color]: getMs(color) };
    turn.current = null;
  }, [getMs]);

  useEffect(() => {
    const onVisibility = () => {
      // Charged here because a hidden page may be frozen before React gets to run
      if (document.hidden) settle();
      setHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [settle]);

  useEffect(() => {
    if (!control) return;
    const chess = chessRef.current;
    const previous = lastPlies.current;
    if (plies === previous + 1 && plies > 2) {
      const mover: Color = chess.turn() === 'w' ? 'b' : 'w';
      times.current = { ...times.current, [mover]: times.current[mover] + control.incrementMs };
    } else if (plies < previous && timesAtPly.current[plies]) {
      times.current = timesAtPly.current[plies]; // a rewound move gives its time back
    }
    if (plies !== previous || !timesAtPly.current[plies]) timesAtPly.current[plies] = times.current;
    lastPlies.current = plies;
    setVersion((v) => v + 1);

    if (!enabled || paused || hidden || !isClockRunning(plies) || chess.isGameOver()) {
      setRunning(null);
      return;
    }
    const color = chess.turn();
    turn.current = { color, startedAt: performance.now() };
    setRunning(color);
    const timer = window.setInterval(() => {
      if (getMs(color) > 0) return;
      window.clearInterval(timer);
      settle();
      setRunning(null);
      onFlagRef.current(color, canWinOnTime(chess.fen(), color === 'w' ? 'b' : 'w'));
    }, 100);
    return () => {
      window.clearInterval(timer);
      settle();
    };
  }, [control, plies, enabled, paused, hidden, game, chessRef, getMs, settle]);

  /** Sets the clock for a new game, or puts back the times of a saved one. */
  const reset = useCallback((id: TimeControlId | undefined, saved?: { times?: ClockTimes; plies: number }) => {
    const base = getTimeControl(id)?.baseMs ?? 0;
    turn.current = null;
    times.current = saved?.times ?? { w: base, b: base };
    timesAtPly.current = [];
    lastPlies.current = saved?.plies ?? 0;
    setControlId(base ? (id as TimeControlId) : 'none');
    setGame((g) => g + 1);
  }, []);

  /** Clock times to store with a game of this many plies, which may be a move ahead of the screen. */
  const forSave = useCallback(
    (savedPlies: number) => {
      const current = getTimeControl(controlId);
      if (!current) return {};
      const saved = { w: getMs('w'), b: getMs('b') };
      if (savedPlies < lastPlies.current) Object.assign(saved, timesAtPly.current[savedPlies]);
      else if (savedPlies > lastPlies.current && savedPlies > 2) {
        saved[savedPlies % 2 === 1 ? 'w' : 'b'] += current.incrementMs;
      }
      return { timeControl: controlId, clock: saved };
    },
    [controlId, getMs],
  );

  return { controlId, hasClock: Boolean(control), running, version, getMs, reset, forSave };
}
