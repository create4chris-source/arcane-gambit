import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from 'react';
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import {
  computeDojoCoachGuide,
  evaluateDojoState,
  findDojoSlip,
  recordDojoCompletion,
} from '../chess/dojo';
import { engineClient } from '../chess/engineClient';
import { buildLastMoveVisual, getSpecialMoveSfxKind } from '../chess/specialMoves';
import type {
  DojoCoachGuide,
  EndgameDrill,
  LastMoveVisual,
  MatchSummary,
  PlayerProfile,
} from '../chess/types';
import { audioEngine } from '../services/audio';
import { saveProfile } from '../services/storage';
import type { AppScreenState } from './usePuzzleSession';

export type DojoSessionStatus = 'playing' | 'won' | 'failed';

interface DojoSnapshot {
  fen: string;
  playerMoves: number;
  movesSan: string[];
}

export interface UseDojoSessionParams {
  chessRef: MutableRefObject<Chess>;
  gameSessionIdRef: MutableRefObject<number>;
  moveNonceRef: MutableRefObject<number>;
  setProfile: Dispatch<SetStateAction<PlayerProfile>>;
  setFen: Dispatch<SetStateAction<string>>;
  setOrientation: Dispatch<SetStateAction<Color>>;
  setSelectedSquare: Dispatch<SetStateAction<Square | null>>;
  setPendingPromotion: Dispatch<SetStateAction<{ from: Square; to: Square } | null>>;
  setIsBotThinking: Dispatch<SetStateAction<boolean>>;
  setIsEvaluating: Dispatch<SetStateAction<boolean>>;
  setReviewSummary: Dispatch<SetStateAction<MatchSummary | null>>;
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
  setShowBestMoveArrow: Dispatch<SetStateAction<boolean>>;
  setLastMoveVisual: Dispatch<SetStateAction<LastMoveVisual | null>>;
  setScreen: Dispatch<SetStateAction<AppScreenState>>;
  setPuzzleLibraryOpen: Dispatch<SetStateAction<boolean>>;
  onMoveCommitted?: (fenBefore: string, moveUci: string, fenAfter: string, sessionId: number) => void;
}

export function useDojoSession({
  chessRef,
  gameSessionIdRef,
  moveNonceRef,
  setProfile,
  setFen,
  setOrientation,
  setSelectedSquare,
  setPendingPromotion,
  setIsBotThinking,
  setIsEvaluating,
  setReviewSummary,
  setMenuOpen,
  setShowBestMoveArrow,
  setLastMoveVisual,
  setScreen,
  setPuzzleLibraryOpen,
  onMoveCommitted,
}: UseDojoSessionParams) {
  const [activeDrill, setActiveDrill] = useState<EndgameDrill | null>(null);
  const [coachOverlayEnabled, setCoachOverlayEnabled] = useState<boolean>(true);
  const [dojoFen, setDojoFen] = useState<string>('');
  const [dojoPlayerMoves, setDojoPlayerMoves] = useState<number>(0);
  const [dojoMovesSan, setDojoMovesSan] = useState<string[]>([]);
  const [dojoStatus, setDojoStatus] = useState<DojoSessionStatus>('playing');
  const [dojoResultReason, setDojoResultReason] = useState<string>('');
  const [dojoEarnedStars, setDojoEarnedStars] = useState<1 | 2 | 3 | null>(null);
  const [isDojoThinking, setIsDojoThinking] = useState<boolean>(false);

  const [dojoSlip, setDojoSlip] = useState<string | null>(null);
  const [dojoHint, setDojoHint] = useState<{ from: Square; to: Square } | null>(null);
  const [isHintLoading, setIsHintLoading] = useState<boolean>(false);
  const hintUsedRef = useRef(false);

  const historyStackRef = useRef<DojoSnapshot[]>([]);

  // Live dynamic Coach Overlay guide (illuminated squares + Rule of the Square + 1-sentence tip)
  const dojoGuide: DojoCoachGuide | null = useMemo(() => {
    if (!activeDrill || !dojoFen) return null;
    return computeDojoCoachGuide(activeDrill, dojoFen, dojoPlayerMoves);
  }, [activeDrill, dojoFen, dojoPlayerMoves]);

  const recordVictory = useCallback(
    (drill: EndgameDrill, earned: 1 | 2 | 3, movesUsed: number, reason: string) => {
      const stars: 1 | 2 | 3 = hintUsedRef.current && earned === 3 ? 2 : earned;
      setDojoStatus('won');
      setDojoEarnedStars(stars);
      setDojoResultReason(stars < earned ? `${reason} Solve it without a hint for the third star.` : reason);
      setDojoSlip(null);
      setDojoHint(null);
      setIsDojoThinking(false);
      audioEngine.playBrilliant();

      setProfile((prev) => {
        const nextDojo = recordDojoCompletion(prev.dojoProgress, drill.id, stars, movesUsed);
        const next: PlayerProfile = { ...prev, dojoProgress: nextDojo };
        saveProfile(next).catch(() => {});
        return next;
      });
    },
    [setProfile],
  );

  const launchDojoDrill = useCallback(
    (drill: EndgameDrill) => {
      audioEngine.playUiClick();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      gameSessionIdRef.current++;

      const chess = new Chess(drill.fen);
      chessRef.current = chess;
      historyStackRef.current = [];

      setActiveDrill(drill);
      setDojoFen(chess.fen());
      setDojoPlayerMoves(0);
      setDojoMovesSan([]);
      setDojoStatus('playing');
      setDojoResultReason('');
      setDojoEarnedStars(null);
      setIsDojoThinking(false);
      setDojoSlip(null);
      setDojoHint(null);
      setIsHintLoading(false);
      hintUsedRef.current = false;

      setFen(chess.fen());
      setOrientation(drill.playerColor);
      setSelectedSquare(null);
      setPendingPromotion(null);
      setIsBotThinking(false);
      setIsEvaluating(false);
      setReviewSummary(null);
      setMenuOpen(false);
      setPuzzleLibraryOpen(false);
      setShowBestMoveArrow(false);
      setLastMoveVisual(null);
      setScreen('dojo');
    },
    [
      chessRef,
      gameSessionIdRef,
      setFen,
      setIsBotThinking,
      setIsEvaluating,
      setLastMoveVisual,
      setMenuOpen,
      setOrientation,
      setPendingPromotion,
      setPuzzleLibraryOpen,
      setReviewSummary,
      setScreen,
      setSelectedSquare,
      setShowBestMoveArrow,
    ],
  );

  const resetDojoDrill = useCallback(() => {
    if (!activeDrill) return;
    launchDojoDrill(activeDrill);
  }, [activeDrill, launchDojoDrill]);

  const toggleCoachOverlay = useCallback(() => {
    audioEngine.playUiClick();
    setCoachOverlayEnabled((prev) => !prev);
  }, []);

  const undoDojoTurn = useCallback(() => {
    if (!activeDrill || isDojoThinking || historyStackRef.current.length === 0) return;
    audioEngine.playUiClick();
    gameSessionIdRef.current++;

    const prevSnap = historyStackRef.current.pop()!;
    const chess = new Chess(prevSnap.fen);
    chessRef.current = chess;

    setDojoFen(prevSnap.fen);
    setFen(prevSnap.fen);
    setDojoPlayerMoves(prevSnap.playerMoves);
    setDojoMovesSan(prevSnap.movesSan);
    setDojoStatus('playing');
    setDojoResultReason('');
    setDojoEarnedStars(null);
    setDojoSlip(null);
    setDojoHint(null);
    setIsHintLoading(false);
    setSelectedSquare(null);
    setPendingPromotion(null);
    setLastMoveVisual(null);
  }, [
    activeDrill,
    chessRef,
    gameSessionIdRef,
    isDojoThinking,
    setFen,
    setLastMoveVisual,
    setPendingPromotion,
    setSelectedSquare,
  ]);

  /** Shows the engine's move as an arrow. A drill solved with a hint earns two stars at most. */
  const requestDojoHint = useCallback(async () => {
    if (!activeDrill || isDojoThinking || isHintLoading || dojoStatus !== 'playing') return;
    audioEngine.playUiClick();
    const sid = gameSessionIdRef.current;
    const fen = chessRef.current.fen();
    setIsHintLoading(true);
    try {
      const { bestMoveUci } = await engineClient.evaluatePosition(fen);
      if (gameSessionIdRef.current !== sid || chessRef.current.fen() !== fen || !bestMoveUci) return;
      hintUsedRef.current = true;
      setDojoHint({ from: bestMoveUci.slice(0, 2) as Square, to: bestMoveUci.slice(2, 4) as Square });
    } catch {
      // No engine, no hint. The drill itself still works.
    } finally {
      if (gameSessionIdRef.current === sid) setIsHintLoading(false);
    }
  }, [activeDrill, chessRef, dojoStatus, gameSessionIdRef, isDojoThinking, isHintLoading]);

  const executeDojoPlayerMove = useCallback(
    async (from: Square, to: Square, promotion?: PieceSymbol) => {
      if (!activeDrill || isDojoThinking || dojoStatus !== 'playing') return;
      const chess = chessRef.current;
      if (chess.turn() !== activeDrill.playerColor) return;

      const snapBefore: DojoSnapshot = {
        fen: chess.fen(),
        playerMoves: dojoPlayerMoves,
        movesSan: [...dojoMovesSan],
      };

      let executed: Move | null = null;
      try {
        executed = chess.move({ from, to, promotion });
      } catch {
        return;
      }
      if (!executed) return;

      historyStackRef.current.push(snapBefore);

      setDojoSlip(null);
      setDojoHint(null);

      const sid = gameSessionIdRef.current;
      const nextPlayerMoves = dojoPlayerMoves + 1;
      const nextSanList = [...dojoMovesSan, executed.san];
      const fenAfterPlayer = chess.fen();

      setSelectedSquare(null);
      setPendingPromotion(null);
      setDojoPlayerMoves(nextPlayerMoves);
      setDojoMovesSan(nextSanList);
      setDojoFen(fenAfterPlayer);
      setFen(fenAfterPlayer);
      onMoveCommitted?.(
        snapBefore.fen,
        executed.from + executed.to + (executed.promotion ?? ''),
        fenAfterPlayer,
        sid,
      );

      const isMate = chess.isCheckmate();
      const isDraw = !isMate && chess.isDraw();
      audioEngine.playMoveKind(
        getSpecialMoveSfxKind({
          isCheckmate: isMate,
          isDraw,
          promotion: executed.promotion,
          isEnPassant: executed.flags.includes('e'),
          isCastle: executed.flags.includes('k') || executed.flags.includes('q'),
          isCheck: chess.isCheck(),
          captured: Boolean(executed.captured),
        }),
      );

      setLastMoveVisual(
        buildLastMoveVisual(
          chess,
          executed,
          ++moveNonceRef.current,
          isMate ? 'brilliant' : undefined,
        ),
      );

      // Evaluate right after player's move (e.g. checkmate, stalemate, draw)
      const evalAfterPlayer = evaluateDojoState(activeDrill, chess, nextPlayerMoves);
      if (evalAfterPlayer.status === 'won') {
        recordVictory(
          activeDrill,
          evalAfterPlayer.stars ?? 3,
          nextPlayerMoves,
          evalAfterPlayer.reason ?? 'Drill mastered!',
        );
        return;
      }
      if (evalAfterPlayer.status === 'failed') {
        audioEngine.playBlunder();
        setDojoStatus('failed');
        setDojoResultReason(evalAfterPlayer.reason ?? 'Try again!');
        return;
      }

      if (chess.isGameOver()) return;

      // Request live Grandmaster ('archmage') defensive reply from the offline Web Worker
      setIsDojoThinking(true);
      const thinkStart = performance.now();
      try {
        const res = await engineClient.getBotMove(fenAfterPlayer, 'archmage');
        if (gameSessionIdRef.current !== sid) return;

        const elapsed = performance.now() - thinkStart;
        if (elapsed < 320) {
          await new Promise((r) => setTimeout(r, 320 - elapsed));
        }
        if (gameSessionIdRef.current !== sid) return;

        if (!res.uci) {
          setIsDojoThinking(false);
          return;
        }

        const replyFrom = res.uci.slice(0, 2) as Square;
        const replyTo = res.uci.slice(2, 4) as Square;
        const replyPromo = res.uci.length > 4 ? (res.uci[4] as PieceSymbol) : undefined;
        const replyMove = chessRef.current.move({
          from: replyFrom,
          to: replyTo,
          promotion: replyPromo,
        });

        if (replyMove) {
          const fenAfterReply = chessRef.current.fen();
          const replyMate = chessRef.current.isCheckmate();
          const replyDraw = !replyMate && chessRef.current.isDraw();

          audioEngine.playMoveKind(
            getSpecialMoveSfxKind({
              isCheckmate: replyMate,
              isDraw: replyDraw,
              promotion: replyMove.promotion,
              isEnPassant: replyMove.flags.includes('e'),
              isCastle: replyMove.flags.includes('k') || replyMove.flags.includes('q'),
              isCheck: chessRef.current.isCheck(),
              captured: Boolean(replyMove.captured),
            }),
          );

          setDojoFen(fenAfterReply);
          setFen(fenAfterReply);
          onMoveCommitted?.(
            fenAfterPlayer,
            replyMove.from + replyMove.to + (replyMove.promotion ?? ''),
            fenAfterReply,
            sid,
          );
          setDojoMovesSan((prev) => [...prev, replyMove.san]);
          setLastMoveVisual(
            buildLastMoveVisual(chessRef.current, replyMove, ++moveNonceRef.current),
          );
        }

        setIsDojoThinking(false);

        const evalAfterReply = evaluateDojoState(activeDrill, chessRef.current, nextPlayerMoves);
        if (evalAfterReply.status === 'won') {
          recordVictory(
            activeDrill,
            evalAfterReply.stars ?? 3,
            nextPlayerMoves,
            evalAfterReply.reason ?? 'Drill mastered!',
          );
        } else if (evalAfterReply.status === 'failed') {
          audioEngine.playBlunder();
          setDojoStatus('failed');
          setDojoResultReason(evalAfterReply.reason ?? 'Try again!');
        } else {
          const fenNow = chessRef.current.fen();
          const verdict = await engineClient.evaluatePosition(fenNow);
          if (gameSessionIdRef.current === sid && chessRef.current.fen() === fenNow) {
            setDojoSlip(verdict.depth >= 10 ? findDojoSlip(activeDrill, verdict.evalCp) : null);
          }
        }
      } catch {
        if (gameSessionIdRef.current === sid) {
          setIsDojoThinking(false);
        }
      }
    },
    [
      activeDrill,
      chessRef,
      dojoMovesSan,
      dojoPlayerMoves,
      dojoStatus,
      gameSessionIdRef,
      isDojoThinking,
      moveNonceRef,
      onMoveCommitted,
      recordVictory,
      setFen,
      setLastMoveVisual,
      setPendingPromotion,
      setSelectedSquare,
    ],
  );

  return {
    activeDrill,
    coachOverlayEnabled,
    dojoGuide,
    dojoPlayerMoves,
    dojoMovesSan,
    dojoStatus,
    dojoResultReason,
    dojoEarnedStars,
    isDojoThinking,
    dojoSlip,
    dojoHint,
    isHintLoading,
    requestDojoHint,
    canUndoDojo: historyStackRef.current.length > 0 && !isDojoThinking,
    launchDojoDrill,
    resetDojoDrill,
    toggleCoachOverlay,
    undoDojoTurn,
    executeDojoPlayerMove,
  };
}
