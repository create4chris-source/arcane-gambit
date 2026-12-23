import type { Chess, Color, PieceSymbol, Square } from 'chess.js';
import { type Dispatch, type RefObject, type SetStateAction, useEffect, useRef } from 'react';
import type { EvaluatedMove, GameMode, LastMoveVisual, MatchSummary } from '../chess/types';
import { describeLiveEnd, rebuildLiveBoard } from '../live/board';
import type { LiveSnapshot } from '../live/game';
import type { useGameClock } from './useGameClock';
import type { useLiveGame } from './useLiveGame';
import type { AppScreenState } from './usePuzzleSession';
import type { useTowerMode } from './useTowerMode';
import type { useWhatsAppRivalry } from './useWhatsAppRivalry';
import type { FinishGame, PlayMove } from './matchTypes';

interface LiveBoardDeps {
  liveSnapshot: LiveSnapshot | null;
  live: ReturnType<typeof useLiveGame>;
  chessRef: RefObject<Chess>;
  gameSessionIdRef: RefObject<number>;
  rivalry: ReturnType<typeof useWhatsAppRivalry>;
  setMode: Dispatch<SetStateAction<GameMode>>;
  setPlayerColor: Dispatch<SetStateAction<Color>>;
  setOrientation: Dispatch<SetStateAction<Color>>;
  tower: ReturnType<typeof useTowerMode>;
  clock: ReturnType<typeof useGameClock>;
  setFen: Dispatch<SetStateAction<string>>;
  setMoves: Dispatch<SetStateAction<EvaluatedMove[]>>;
  setOpeningName: Dispatch<SetStateAction<string>>;
  setEvalCp: Dispatch<SetStateAction<number>>;
  setMateIn: Dispatch<SetStateAction<number | null>>;
  setSelectedSquare: Dispatch<SetStateAction<Square | null>>;
  clearCompetitiveTurnState: () => void;
  setLastMoveVisual: Dispatch<SetStateAction<LastMoveVisual | null>>;
  setPendingPromotion: Dispatch<SetStateAction<{ from: Square; to: Square } | null>>;
  setIsBotThinking: Dispatch<SetStateAction<boolean>>;
  setIsEvaluating: Dispatch<SetStateAction<boolean>>;
  setCoachExpanded: Dispatch<SetStateAction<boolean>>;
  setShowBestMoveArrow: Dispatch<SetStateAction<boolean>>;
  setReviewSummary: Dispatch<SetStateAction<MatchSummary | null>>;
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
  setScreen: Dispatch<SetStateAction<AppScreenState>>;
  finalizeGameRef: RefObject<FinishGame>;
  executePlayerMoveRef: RefObject<PlayMove>;
  mode: GameMode;
  screen: AppScreenState;
  movesRef: RefObject<EvaluatedMove[]>;
}

/** Keeps the board in step with a live game against a friend. */
export function useLiveBoard({
  liveSnapshot,
  live,
  chessRef,
  gameSessionIdRef,
  rivalry,
  setMode,
  setPlayerColor,
  setOrientation,
  tower,
  clock,
  setFen,
  setMoves,
  setOpeningName,
  setEvalCp,
  setMateIn,
  setSelectedSquare,
  clearCompetitiveTurnState,
  setLastMoveVisual,
  setPendingPromotion,
  setIsBotThinking,
  setIsEvaluating,
  setCoachExpanded,
  setShowBestMoveArrow,
  setReviewSummary,
  setMenuOpen,
  setScreen,
  finalizeGameRef,
  executePlayerMoveRef,
  mode,
  screen,
  movesRef,
}: LiveBoardDeps) {
  // Puts a live game on the board, either fresh or as it stood before the app was closed
  const liveBoardKeyRef = useRef('');
  useEffect(() => {
    if (!liveSnapshot) {
      liveBoardKeyRef.current = '';
      return;
    }
    const key = `${live.secret}:${liveSnapshot.gameNumber}`;
    const played = chessRef.current.history({ verbose: true }).map((m) => m.lan);
    const isNewGame = liveBoardKeyRef.current !== key;
    const missing = liveSnapshot.moves.length - played.length;
    const continues = played.every((uci, i) => liveSnapshot.moves[i] === uci);
    const { myColor } = liveSnapshot;

    if (isNewGame || !continues || missing > 1) {
      liveBoardKeyRef.current = key;
      const { chess, moves: rebuilt } = rebuildLiveBoard(liveSnapshot.moves);
      const sessionId = ++gameSessionIdRef.current;
      chessRef.current = chess;
      const names = [liveSnapshot.myName, liveSnapshot.friendName];
      rivalry.setRivalryWhiteName(names[myColor === 'w' ? 0 : 1]);
      rivalry.setRivalryBlackName(names[myColor === 'b' ? 0 : 1]);
      setMode('live');
      setPlayerColor(myColor);
      setOrientation(myColor);
      tower.setTowerClockMs(null);
      clock.reset('none');
      setFen(chess.fen());
      setMoves(rebuilt);
      setOpeningName('');
      setEvalCp(15);
      setMateIn(null);
      setSelectedSquare(null);
      clearCompetitiveTurnState();
      setLastMoveVisual(null);
      setPendingPromotion(null);
      setIsBotThinking(false);
      setIsEvaluating(false);
      setCoachExpanded(false);
      setShowBestMoveArrow(false);
      setReviewSummary(null);
      setMenuOpen(false);
      setScreen('playing');
      if (chess.isGameOver()) {
        window.setTimeout(() => {
          if (gameSessionIdRef.current === sessionId) finalizeGameRef.current(rebuilt);
        }, 600);
      }
    } else if (missing === 1) {
      const uci = liveSnapshot.moves[liveSnapshot.moves.length - 1];
      void executePlayerMoveRef.current(
        uci.slice(0, 2) as Square,
        uci.slice(2, 4) as Square,
        uci[4] as PieceSymbol | undefined,
        { isRemote: true, modeOverride: 'live', playerColorOverride: myColor },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveSnapshot, live.secret]);

  // Endings that do not show on the board: time, resignation, an agreed draw, a friend who left
  const liveEnd = liveSnapshot?.end ?? null;
  useEffect(() => {
    if (!liveEnd || !liveSnapshot || mode !== 'live' || screen !== 'playing') return;
    if (chessRef.current.isGameOver()) return;
    const { myColor, myName, friendName } = liveSnapshot;
    const reason = describeLiveEnd(liveEnd, myColor, myName, friendName);
    setPendingPromotion(null);
    finalizeGameRef.current(
      movesRef.current,
      reason,
      liveEnd.winner === null ? 'draw' : liveEnd.winner === myColor ? 'win' : 'loss',
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveEnd, mode, screen]);

  // The friend's name can arrive or change after the game has begun
  useEffect(() => {
    if (!liveSnapshot) return;
    if (liveSnapshot.myColor === 'w') rivalry.setRivalryBlackName(liveSnapshot.friendName);
    else rivalry.setRivalryWhiteName(liveSnapshot.friendName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveSnapshot?.friendName, liveSnapshot?.myColor]);

  // Going anywhere else in the app disconnects the live game; an unfinished one can be rejoined
  const liveOnScreen = mode === 'live' && (screen === 'playing' || screen === 'gameover');
  const liveWasOnScreenRef = useRef(false);
  useEffect(() => {
    if (liveWasOnScreenRef.current && !liveOnScreen) {
      live.leave();
      if (mode === 'live') setMode('whatsapp_rivalry');
    }
    liveWasOnScreenRef.current = liveOnScreen;
  }, [liveOnScreen, live.leave, mode]);
}
