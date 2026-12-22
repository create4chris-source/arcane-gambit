import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { PlayerProfile } from '../chess/types';
import { playerIdOf, tidyNickname, weekOf, type WeeklyBoards } from '../services/boardRules';
import {
  createBoardSecret,
  describeSent,
  fetchBoards,
  leaveBoards,
  readCachedBoards,
  readSent,
  scoresOf,
  sendScores,
  withOwnScores,
  writeSent,
} from '../services/leaderboard';
import { saveProfile } from '../services/storage';

const FRESH_FOR_MS = 60_000;
const SETTLE_MS = 1200;

export type BoardStatus = 'idle' | 'loading' | 'failed';

/** The weekly boards. Nothing is asked of the network until the player opens them or joins. */
export function useLeaderboard(
  profile: PlayerProfile,
  setProfile: Dispatch<SetStateAction<PlayerProfile>>,
  /** False during a game or puzzle, when nothing should run in the background. */
  idle: boolean,
) {
  const [boards, setBoards] = useState<WeeklyBoards | null>(readCachedBoards);
  const [status, setStatus] = useState<BoardStatus>('idle');
  const [myId, setMyId] = useState<string | null>(null);
  const loadedAtRef = useRef(0);
  const { board } = profile;
  const joined = board.name !== null && board.secret !== null;

  useEffect(() => {
    let current = true;
    if (!joined) setMyId(null);
    else void playerIdOf(board.secret!).then((id) => current && setMyId(id));
    return () => {
      current = false;
    };
  }, [joined, board.secret]);

  const run = useCallback(async (request: () => Promise<WeeklyBoards>): Promise<boolean> => {
    setStatus('loading');
    try {
      setBoards(await request());
      loadedAtRef.current = Date.now();
      setStatus('idle');
      return true;
    } catch {
      setStatus('failed');
      return false;
    }
  }, []);

  const refresh = useCallback(
    async (force = false) => {
      if (!force && Date.now() - loadedAtRef.current < FRESH_FOR_MS) return;
      await run(fetchBoards);
    },
    [run],
  );

  const scores = scoresOf(profile);
  const due = joined ? describeSent(board, scores) : null;
  const latest = useRef({ board, scores });
  latest.current = { board, scores };
  const send = useCallback(async () => {
    const { board: standing, scores: mine } = latest.current;
    const sent = describeSent(standing, mine);
    if (await run(() => sendScores(standing, mine))) {
      writeSent(sent);
      return true;
    }
    return false;
  }, [run]);

  // Scores made offline go out the next time there is a connection
  useEffect(() => {
    if (!idle || !due || Object.keys(latest.current.scores).length === 0 || due === readSent()) return;
    const timer = window.setTimeout(() => navigator.onLine && void send(), SETTLE_MS);
    const onOnline = () => due !== readSent() && void send();
    window.addEventListener('online', onOnline);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('online', onOnline);
    };
  }, [idle, due, send]);

  const change = useCallback(
    (name: string | null) =>
      setProfile((prev) => {
        const secret = prev.board.secret ?? createBoardSecret();
        const next: PlayerProfile = { ...prev, board: { ...prev.board, name, secret, changedAt: Date.now() } };
        saveProfile(next).catch(() => {});
        return next;
      }),
    [setProfile],
  );

  const join = useCallback((name: string) => change(tidyNickname(name)), [change]);

  /** Takes the player's scores off the boards. Fails when offline, so nobody is left listed by surprise. */
  const leave = useCallback(async () => {
    const { secret } = latest.current.board;
    if (!secret || !(await run(() => leaveBoards(secret)))) return false;
    writeSent('');
    change(null);
    return true;
  }, [change, run]);

  const current = boards && boards.week === weekOf(Date.now()) ? boards : null;
  const shown = current && myId && due && due === readSent() ? withOwnScores(current, myId, board.name!, scores) : current;
  return useMemo(
    () => ({ boards: shown, status, joined, name: board.name, myId, scores, refresh, join, leave }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [current, status, joined, board.name, myId, JSON.stringify(scores), refresh, join, leave],
  );
}

export type Leaderboard = ReturnType<typeof useLeaderboard>;
