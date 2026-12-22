import {
  useCallback,
  useMemo,
  useState,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from 'react';
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import {
  computeGrimoireCoachGuide,
  getTrapPlayerProgress,
  recordGrimoireLearned,
  recordGrimoireMastered,
} from '../chess/grimoire';
import { recordLine } from '../chess/repertoire';
import { noteToday } from '../chess/todayRecord';
import { buildLastMoveVisual, getSpecialMoveSfxKind } from '../chess/specialMoves';
import type {
  GrimoireStage,
  LastMoveVisual,
  MatchSummary,
  PlayerProfile,
  TrapSpell,
} from '../chess/types';
import { audioEngine } from '../services/audio';
import { saveProfile } from '../services/storage';
import type { AppScreenState } from './usePuzzleSession';

export type GrimoireSessionStatus = 'playing' | 'learn_complete' | 'mastered';
export type GrimoireFeedback = 'idle' | 'wrong' | 'correct';

export interface GrimoireOpponentNote {
  san: string;
  headline: string;
  explanation: string;
}

export interface UseGrimoireSessionParams {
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
  onMoveCommitted?: (fenBefore: string, moveUci: string, fenAfter: string, sessionId: number) => void;
}

export function useGrimoireSession({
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
  onMoveCommitted,
}: UseGrimoireSessionParams) {
  const [activeTrap, setActiveTrap] = useState<TrapSpell | null>(null);
  const [stage, setStage] = useState<GrimoireStage>('learn');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [status, setStatus] = useState<GrimoireSessionStatus>('playing');
  const [isOpponentMoving, setIsOpponentMoving] = useState<boolean>(false);
  const [wrongAttemptCount, setWrongAttemptCount] = useState<number>(0);
  const [lastFeedback, setLastFeedback] = useState<GrimoireFeedback>('idle');
  const [lastOpponentNote, setLastOpponentNote] = useState<GrimoireOpponentNote | null>(null);
  const [movesSan, setMovesSan] = useState<string[]>([]);
  /** Wrong tries at the current move. After two the move is shown, so nobody gets stuck. */
  const [stepWrongs, setStepWrongs] = useState(0);

  const autoPlayOpponentIfNeeded = useCallback(
    (trap: TrapSpell, nextIdx: number, sessionId: number, delayMs = 460) => {
      const oppStep = trap.steps[nextIdx];
      if (!oppStep || oppStep.color === trap.playsAs) {
        setIsOpponentMoving(false);
        return;
      }

      setIsOpponentMoving(true);
      window.setTimeout(() => {
        if (gameSessionIdRef.current !== sessionId) return;

        const chess = chessRef.current;
        const fenBefore = chess.fen();
        const from = oppStep.uci.slice(0, 2) as Square;
        const to = oppStep.uci.slice(2, 4) as Square;
        const promotion = oppStep.uci.length > 4 ? (oppStep.uci[4] as PieceSymbol) : undefined;

        let executed: Move | null = null;
        try {
          executed = chess.move({ from, to, promotion });
        } catch {
          executed = null;
        }

        if (!executed) {
          setIsOpponentMoving(false);
          return;
        }

        const fenAfter = chess.fen();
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

        setFen(fenAfter);
        setMovesSan((prev) => [...prev, executed.san]);
        setLastOpponentNote({
          san: executed.san,
          headline: oppStep.headline,
          explanation: oppStep.explanation,
        });
        setLastMoveVisual(buildLastMoveVisual(chess, executed, ++moveNonceRef.current));
        setStepIndex(nextIdx + 1);
        setIsOpponentMoving(false);

        onMoveCommitted?.(
          fenBefore,
          executed.from + executed.to + (executed.promotion ?? ''),
          fenAfter,
          sessionId,
        );
      }, delayMs);
    },
    [chessRef, gameSessionIdRef, moveNonceRef, onMoveCommitted, setFen, setLastMoveVisual],
  );

  const launchTrap = useCallback(
    (trap: TrapSpell, initialStage: GrimoireStage = 'learn') => {
      audioEngine.playUiClick();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      const sid = ++gameSessionIdRef.current;

      const chess = new Chess(trap.startFen);
      chessRef.current = chess;

      setActiveTrap(trap);
      setStage(initialStage);
      setStepIndex(0);
      setStatus('playing');
      setWrongAttemptCount(0);
      setStepWrongs(0);
      setLastFeedback('idle');
      setLastOpponentNote(null);
      setMovesSan([]);

      setFen(chess.fen());
      setOrientation(trap.playsAs);
      setSelectedSquare(null);
      setPendingPromotion(null);
      setIsBotThinking(false);
      setIsEvaluating(false);
      setReviewSummary(null);
      setMenuOpen(false);
      setShowBestMoveArrow(false);
      setLastMoveVisual(null);
      setScreen('grimoire');

      // If player plays Black, auto-play White's opening move 1 after a crisp beat
      autoPlayOpponentIfNeeded(trap, 0, sid, 420);
    },
    [
      autoPlayOpponentIfNeeded,
      chessRef,
      gameSessionIdRef,
      setFen,
      setIsBotThinking,
      setIsEvaluating,
      setLastMoveVisual,
      setMenuOpen,
      setOrientation,
      setPendingPromotion,
      setReviewSummary,
      setScreen,
      setSelectedSquare,
      setShowBestMoveArrow,
    ],
  );

  const switchStage = useCallback(
    (nextStage: GrimoireStage) => {
      if (!activeTrap) return;
      launchTrap(activeTrap, nextStage);
    },
    [activeTrap, launchTrap],
  );

  const resetTrap = useCallback(() => {
    if (!activeTrap) return;
    launchTrap(activeTrap, stage);
  }, [activeTrap, launchTrap, stage]);

  const clearWrongFeedback = useCallback(() => {
    setLastFeedback((prev) => (prev === 'wrong' ? 'idle' : prev));
  }, []);

  const executeGrimoireMove = useCallback(
    (from: Square, to: Square, promotion?: PieceSymbol) => {
      if (!activeTrap || isOpponentMoving || status !== 'playing') return;
      const expectedStep = activeTrap.steps[stepIndex];
      if (!expectedStep || expectedStep.color !== activeTrap.playsAs) return;

      const playedUci = `${from}${to}${promotion ?? ''}`;
      const expectedUci = expectedStep.uci;
      const matches =
        expectedUci.length === 4 ? playedUci.slice(0, 4) === expectedUci : playedUci === expectedUci;

      setSelectedSquare(null);
      setPendingPromotion(null);

      if (!matches) {
        audioEngine.playBlunder();
        setWrongAttemptCount((c) => c + 1);
        setStepWrongs((c) => c + 1);
        setLastFeedback('wrong');
        return;
      }

      const chess = chessRef.current;
      const fenBefore = chess.fen();
      let executed: Move | null = null;
      try {
        executed = chess.move({ from, to, promotion });
      } catch {
        return;
      }
      if (!executed) return;

      const sid = gameSessionIdRef.current;
      const fenAfter = chess.fen();
      const nextStepIdx = stepIndex + 1;
      const isFinalStep = nextStepIdx >= activeTrap.steps.length;
      const isMate = chess.isCheckmate();
      const isDraw = !isMate && chess.isDraw();

      setFen(fenAfter);
      setMovesSan((prev) => [...prev, executed.san]);
      setStepIndex(nextStepIdx);
      setStepWrongs(0);
      setLastFeedback('correct');
      setLastMoveVisual(
        buildLastMoveVisual(
          chess,
          executed,
          ++moveNonceRef.current,
          isFinalStep ? 'brilliant' : undefined,
        ),
      );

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

      onMoveCommitted?.(
        fenBefore,
        executed.from + executed.to + (executed.promotion ?? ''),
        fenAfter,
        sid,
      );

      if (isFinalStep) {
        audioEngine.playBrilliant();
        if (stage === 'learn') {
          setStatus('learn_complete');
          if (activeTrap.line) return;
          setProfile((prev) => {
            const nextProgress = recordGrimoireLearned(prev.grimoireProgress, activeTrap.id);
            const next: PlayerProfile = { ...noteToday(prev, 'lessons'), grimoireProgress: nextProgress };
            saveProfile(next).catch(() => {});
            return next;
          });
        } else {
          setStatus('mastered');
          const flawless = wrongAttemptCount === 0;
          setProfile((prev) => {
            const next: PlayerProfile = activeTrap.line
              ? recordLine(prev, activeTrap.id, flawless)
              : { ...noteToday(prev, 'lessons'), grimoireProgress: recordGrimoireMastered(prev.grimoireProgress, activeTrap.id, flawless) };
            saveProfile(next).catch(() => {});
            return next;
          });
        }
        return;
      }

      autoPlayOpponentIfNeeded(activeTrap, nextStepIdx, sid, 460);
    },
    [
      activeTrap,
      autoPlayOpponentIfNeeded,
      chessRef,
      gameSessionIdRef,
      isOpponentMoving,
      moveNonceRef,
      onMoveCommitted,
      setFen,
      setLastMoveVisual,
      setPendingPromotion,
      setProfile,
      setSelectedSquare,
      stage,
      status,
      stepIndex,
      wrongAttemptCount,
    ],
  );

  const currentStep = useMemo(() => {
    if (!activeTrap || status !== 'playing') return null;
    return activeTrap.steps[stepIndex] ?? null;
  }, [activeTrap, status, stepIndex]);

  const playerProgress = useMemo(() => {
    if (!activeTrap) return { completedPlayerMoves: 0, totalPlayerMoves: 0 };
    return getTrapPlayerProgress(activeTrap, stepIndex);
  }, [activeTrap, stepIndex]);

  // Glowing target squares + arrow ONLY in Stage 1 ("learn"). Strictly null in Stage 2 ("cast").
  const { guide: grimoireGuide, arrow: grimoireArrow } = useMemo(() => {
    if (!activeTrap || status !== 'playing' || isOpponentMoving) {
      return { guide: null, arrow: null };
    }
    return computeGrimoireCoachGuide(activeTrap, stepWrongs >= 2 ? 'learn' : stage, stepIndex);
  }, [activeTrap, status, isOpponentMoving, stage, stepIndex, stepWrongs]);

  return {
    activeTrap,
    stage,
    stepIndex,
    status,
    isOpponentMoving,
    wrongAttemptCount,
    lastFeedback,
    isMoveShown: stage === 'cast' && stepWrongs >= 2,
    lastOpponentNote,
    movesSan,
    currentStep,
    playerProgress,
    grimoireGuide,
    grimoireArrow,
    launchTrap,
    switchStage,
    resetTrap,
    clearWrongFeedback,
    executeGrimoireMove,
  };
}
