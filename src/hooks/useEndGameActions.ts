import type { Color } from 'chess.js';
import { type Dispatch, type RefObject, type SetStateAction, useCallback, useRef } from 'react';
import { botAcceptsDraw } from '../chess/botPolicy';
import type { BotTier, EvaluatedMove, GameMode } from '../chess/types';
import type { ConfirmRequest } from '../components/ConfirmDialog';
import type { useLiveGame } from './useLiveGame';
import type { useTowerMode } from './useTowerMode';
import type { FinishGame } from './matchTypes';

interface EndGameActionsDeps {
  movesRef: RefObject<EvaluatedMove[]>;
  gameSessionIdRef: RefObject<number>;
  latestMove: EvaluatedMove | null;
  evalCp: number;
  mateIn: number | null;
  playerColor: Color;
  finalizeGameRef: RefObject<FinishGame>;
  setHelpNote: Dispatch<SetStateAction<string | null>>;
  activeBot: BotTier;
  mode: GameMode;
  live: ReturnType<typeof useLiveGame>;
  setConfirmRequest: Dispatch<SetStateAction<ConfirmRequest | null>>;
  rewindUsedRef: RefObject<boolean>;
  tower: ReturnType<typeof useTowerMode>;
}

/** Offering a draw and resigning. */
export function useEndGameActions({
  movesRef,
  gameSessionIdRef,
  latestMove,
  evalCp,
  mateIn,
  playerColor,
  finalizeGameRef,
  setHelpNote,
  activeBot,
  mode,
  live,
  setConfirmRequest,
  rewindUsedRef,
  tower,
}: EndGameActionsDeps) {
  /** The bot looks at the position before it answers, and is not asked again for ten moves. */
  const drawAskedAtRef = useRef<{ session: number; ply: number } | null>(null);
  const handleOfferDraw = () => {
    const ply = movesRef.current.length;
    const last = drawAskedAtRef.current;
    const isTooSoon = last?.session === gameSessionIdRef.current && ply - last.ply < 20;
    const cp = latestMove?.evalAfterCp ?? evalCp;
    const mate = latestMove ? latestMove.mateIn : mateIn;
    const forWhite = mate ? Math.sign(mate) * 9999 : cp;
    if (!isTooSoon && botAcceptsDraw(playerColor === 'w' ? -forWhite : forWhite, ply)) {
      void finalizeGameRef.current(movesRef.current, 'Draw agreed', 'draw');
      return;
    }
    if (!isTooSoon) drawAskedAtRef.current = { session: gameSessionIdRef.current, ply };
    setHelpNote(`${activeBot.name} wants to play on`);
  };

  const handleResignAndReview = useCallback(() => {
    if (mode === 'live') {
      setConfirmRequest({
        title: 'Resign this game?',
        body: 'It counts as a loss. You can then review the moves.',
        confirmLabel: 'Resign',
        cancelLabel: 'Keep playing',
        onConfirm: () => live.gameRef.current?.resign(),
      });
      return;
    }
    if (mode === 'analysis') {
      void finalizeGameRef.current(movesRef.current, 'Match Ended for Review', 'draw');
      return;
    }
    const isVsBot = mode === 'bot' || mode === 'tower';
    setConfirmRequest({
      title: isVsBot ? 'Resign this game?' : 'End this game now?',
      body: !isVsBot
        ? 'It counts as a draw on your scoreboard, and you can review the moves.'
        : rewindUsedRef.current
          ? 'It counts as a loss, but your rating stays the same because you used Rewind or suggestions.'
          : 'It counts as a loss and lowers your rating. You can then review the moves.',
      confirmLabel: isVsBot ? 'Resign' : 'End game',
      cancelLabel: 'Keep playing',
      onConfirm: () => {
        const reason =
          isVsBot ? 'You resigned' : 'Ended early';
        void finalizeGameRef.current(movesRef.current, reason, isVsBot ? 'loss' : 'draw');
      },
    });
  }, [live.gameRef, mode, tower.towerFloor]);

  return { handleResignAndReview, handleOfferDraw };
}
