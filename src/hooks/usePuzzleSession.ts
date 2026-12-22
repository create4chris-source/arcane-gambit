import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import { detectSacrifice } from '../chess/classify';
import {
  createPuzzleStartPosition,
  getActiveStreak,
  getDailyPuzzleForDate,
  getLocalDateKey,
  recordPuzzleSolve,
  validatePuzzleMove,
} from '../chess/puzzles';
import { buildLastMoveVisual, getSpecialMoveSfxKind } from '../chess/specialMoves';
import type {
  LastMoveVisual,
  MatchSummary,
  PlayerProfile,
  TacticalPuzzle,
} from '../chess/types';
import type { PuzzleFeedbackStatus } from '../components/PuzzleBanner';
import { engineClient } from '../chess/engineClient';
import { audioEngine } from '../services/audio';
import { saveProfile } from '../services/storage';

export type AppScreenState = 'title' | 'playing' | 'gameover' | 'puzzle' | 'dojo' | 'grimoire';

export interface UsePuzzleSessionParams {
  chessRef: MutableRefObject<Chess>;
  gameSessionIdRef: MutableRefObject<number>;
  moveNonceRef: MutableRefObject<number>;
  profile: PlayerProfile;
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

export function usePuzzleSession({
  chessRef,
  gameSessionIdRef,
  moveNonceRef,
  profile,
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
}: UsePuzzleSessionParams) {
  const [todayKey, setTodayKey] = useState(() => getLocalDateKey());
  // An installed app can stay open for days, so the date is read again whenever it is looked at
  useEffect(() => {
    const refresh = () => setTodayKey(getLocalDateKey());
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  /** The day the open daily puzzle belongs to, which can be yesterday just after midnight. */
  const dailyKeyRef = useRef(todayKey);
  const dailyPuzzle = useMemo(() => getDailyPuzzleForDate(todayKey), [todayKey]);

  const [activePuzzle, setActivePuzzle] = useState<TacticalPuzzle | null>(null);
  const activePuzzleRef = useRef<TacticalPuzzle | null>(null);
  activePuzzleRef.current = activePuzzle;
  const attemptRef = useRef<(from: Square, to: Square, promotion?: PieceSymbol, isKnownGood?: boolean) => void>(
    () => {},
  );
  const [isDailySession, setIsDailySession] = useState<boolean>(false);
  const [puzzlePlayerColor, setPuzzlePlayerColor] = useState<Color>('w');
  const [puzzleStepIndex, setPuzzleStepIndex] = useState<number>(0);
  const [puzzleHintLevel, setPuzzleHintLevel] = useState<0 | 1 | 2>(0);
  const [puzzleWrongCount, setPuzzleWrongCount] = useState<number>(0);
  const [puzzleHintsUsed, setPuzzleHintsUsed] = useState<number>(0);
  const [puzzleFeedback, setPuzzleFeedback] = useState<PuzzleFeedbackStatus>('idle');
  const [puzzleFeedbackNote, setPuzzleFeedbackNote] = useState<string>('');
  const [isPuzzleReplying, setIsPuzzleReplying] = useState<boolean>(false);
  const [puzzleMovesSan, setPuzzleMovesSan] = useState<string[]>([]);
  const [puzzleLibraryOpen, setPuzzleLibraryOpen] = useState<boolean>(false);

  const dailySolvedToday = profile.puzzleStats.lastSolvedDailyDate === todayKey;
  const activeStreak = useMemo(
    () => getActiveStreak(profile.puzzleStats, todayKey),
    [profile.puzzleStats, todayKey],
  );

  // Launch Daily or Practice Puzzle
  const launchPuzzle = useCallback(
    (puzzle: TacticalPuzzle, isDaily: boolean) => {
      audioEngine.playUiClick();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      gameSessionIdRef.current++;
      const { chess, playerColor: pColor, setupFrom, setupTo } = createPuzzleStartPosition(puzzle);
      chessRef.current = chess;

      setActivePuzzle(puzzle);
      setIsDailySession(isDaily);
      dailyKeyRef.current = todayKey;
      setPuzzlePlayerColor(pColor);
      setPuzzleStepIndex(0);
      setPuzzleHintLevel(0);
      setPuzzleWrongCount(0);
      setPuzzleHintsUsed(0);
      setPuzzleFeedback('idle');
      setPuzzleFeedbackNote('');
      setIsPuzzleReplying(false);
      setPuzzleMovesSan([]);
      setPuzzleLibraryOpen(false);

      setFen(chess.fen());
      setOrientation(pColor);
      setSelectedSquare(null);
      setPendingPromotion(null);
      setIsBotThinking(false);
      setIsEvaluating(false);
      setReviewSummary(null);
      setMenuOpen(false);
      setShowBestMoveArrow(false);
      setLastMoveVisual(
        setupFrom && setupTo
          ? {
              from: setupFrom,
              to: setupTo,
              nonce: ++moveNonceRef.current,
            }
          : null,
      );
      setScreen('puzzle');
    },
    [
      chessRef,
      gameSessionIdRef,
      moveNonceRef,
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

  /** Any sound move solves one of the player's own positions, not only the engine's first choice. */
  const gradeOwnMistake = useCallback(
    async (from: Square, to: Square, promotion?: PieceSymbol) => {
      const fenBefore = chessRef.current.fen();
      const trial = new Chess(fenBefore);
      let san: string;
      let uci: string;
      try {
        const move = trial.move({ from, to, promotion });
        san = move.san;
        uci = move.lan;
      } catch {
        return;
      }
      const sid = gameSessionIdRef.current;
      const reject = (note: string) => {
        audioEngine.playBlunder();
        setPuzzleWrongCount((c) => c + 1);
        setPuzzleFeedback('wrong');
        setPuzzleFeedbackNote(note);
      };
      if (uci === activePuzzleRef.current?.mistake?.uci) {
        reject(`${san} is the move you played in the game. Look for something better.`);
        return;
      }
      setIsPuzzleReplying(true);
      const grade = await engineClient.evaluateMove(fenBefore, uci, trial.fen(), []).catch(() => null);
      if (gameSessionIdRef.current !== sid) return;
      setIsPuzzleReplying(false);
      if (grade && !['inaccuracy', 'mistake', 'blunder'].includes(grade.classification)) {
        attemptRef.current(from, to, promotion, true);
      } else {
        reject(grade ? `${san} is not good enough here. Try another move.` : 'Could not check that move. Try again.');
      }
    },
    [chessRef, gameSessionIdRef],
  );

  // Validate and execute a tactical puzzle move attempt
  const executePuzzleAttempt = useCallback(
    (from: Square, to: Square, promotion?: PieceSymbol, isKnownGood = false) => {
      if (!activePuzzle || (isPuzzleReplying && !isKnownGood) || puzzleFeedback === 'solved') return;
      const chess = chessRef.current;
      const check = validatePuzzleMove(
        chess.fen(),
        activePuzzle,
        puzzleStepIndex,
        from,
        to,
        promotion,
      );

      setSelectedSquare(null);
      setPendingPromotion(null);

      const { mistake } = activePuzzle;
      if (mistake && !check.accepted && !isKnownGood) {
        void gradeOwnMistake(from, to, promotion);
        return;
      }

      if (!check.accepted && !isKnownGood) {
        audioEngine.playBlunder();
        setPuzzleWrongCount((c) => c + 1);
        setPuzzleFeedback('wrong');
        setPuzzleFeedbackNote(
          check.san
            ? `${check.san} doesn’t keep the winning advantage — try another move.`
            : 'That move isn’t the winning continuation — try again.',
        );
        return;
      }

      const fenBeforePlayer = chess.fen();
      const executed = chess.move({ from, to, promotion });
      if (!executed) return;

      const sid = gameSessionIdRef.current;
      const fenAfterPlayer = chess.fen();
      setFen(fenAfterPlayer);
      onMoveCommitted?.(
        fenBeforePlayer,
        executed.from + executed.to + (executed.promotion ?? ''),
        fenAfterPlayer,
        sid,
      );
      setPuzzleHintLevel(0);
      setPuzzleFeedbackNote('');
      setPuzzleMovesSan((prev) => [...prev, executed.san]);

      // The puzzle line is known to win, so any genuine sacrifice in it is brilliant
      const badgeClass = detectSacrifice(new Chess(fenBeforePlayer), executed) ? 'brilliant' : 'best';

      const puzzleIsMate = chess.isCheckmate();
      const puzzleIsDraw = !puzzleIsMate && chess.isDraw();
      const puzzleIsCastle = executed.flags.includes('k') || executed.flags.includes('q');
      const puzzleIsEnPassant = executed.flags.includes('e');

      if (puzzleIsMate) audioEngine.playCheckmate();
      else if (check.isSolved && !executed.promotion && !puzzleIsEnPassant) audioEngine.playBrilliant();
      else {
        audioEngine.playMoveKind(
          getSpecialMoveSfxKind({
            isCheckmate: puzzleIsMate,
            isDraw: puzzleIsDraw,
            promotion: executed.promotion,
            isEnPassant: puzzleIsEnPassant,
            isCastle: puzzleIsCastle,
            isCheck: chess.isCheck(),
            captured: Boolean(executed.captured),
          }),
        );
      }

      setLastMoveVisual(buildLastMoveVisual(chess, executed, ++moveNonceRef.current, badgeClass));

      if (check.isSolved || isKnownGood) {
        setPuzzleStepIndex(activePuzzle.solutionUci.length);
        setPuzzleFeedback('solved');
        setIsPuzzleReplying(false);
        setProfile((prev) => {
          if (mistake) {
            // These are extra practice, so they stay out of the puzzle count and streak
            const practicedMistakes = [
              ...prev.practicedMistakes.filter((id) => id !== activePuzzle.id),
              activePuzzle.id,
            ].slice(-400);
            const fixed: PlayerProfile = { ...prev, practicedMistakes };
            saveProfile(fixed).catch(() => {});
            return fixed;
          }
          const nextStats = recordPuzzleSolve(
            prev.puzzleStats,
            activePuzzle.id,
            isDailySession,
            dailyKeyRef.current,
          );
          const next: PlayerProfile = { ...prev, puzzleStats: nextStats };
          saveProfile(next).catch(() => {});
          return next;
        });
        return;
      }

      // Opponent plays scripted defensive reply cleanly after a brief beat
      setPuzzleStepIndex(check.nextStepIndex);
      setPuzzleFeedback('correct');
      setIsPuzzleReplying(true);

      const replyUci = activePuzzle.solutionUci[check.nextStepIndex];
      setTimeout(() => {
        if (gameSessionIdRef.current !== sid) return;
        if (!replyUci || replyUci.length < 4) {
          setIsPuzzleReplying(false);
          setPuzzleFeedback('idle');
          return;
        }
        const fenBeforeReply = chessRef.current.fen();
        const replyMove = chessRef.current.move({
          from: replyUci.slice(0, 2) as Square,
          to: replyUci.slice(2, 4) as Square,
          promotion: (replyUci[4] as PieceSymbol | undefined) ?? undefined,
        });
        if (replyMove) {
          audioEngine.playMoveKind(
            getSpecialMoveSfxKind({
              isCheckmate: chessRef.current.isCheckmate(),
              isDraw: !chessRef.current.isCheckmate() && chessRef.current.isDraw(),
              promotion: replyMove.promotion,
              isEnPassant: replyMove.flags.includes('e'),
              isCastle: replyMove.flags.includes('k') || replyMove.flags.includes('q'),
              isCheck: chessRef.current.isCheck(),
              captured: Boolean(replyMove.captured),
            }),
          );

          const fenAfterReply = chessRef.current.fen();
          setFen(fenAfterReply);
          onMoveCommitted?.(
            fenBeforeReply,
            replyMove.from + replyMove.to + (replyMove.promotion ?? ''),
            fenAfterReply,
            sid,
          );
          setPuzzleMovesSan((prev) => [...prev, replyMove.san]);
          setLastMoveVisual(
            buildLastMoveVisual(chessRef.current, replyMove, ++moveNonceRef.current),
          );
          setPuzzleStepIndex(check.nextStepIndex + 1);
        }
        setIsPuzzleReplying(false);
        setPuzzleFeedback('idle');
      }, 460);
    },
    [
      activePuzzle,
      chessRef,
      gameSessionIdRef,
      gradeOwnMistake,
      isDailySession,
      isPuzzleReplying,
      moveNonceRef,
      onMoveCommitted,
      puzzleFeedback,
      puzzleStepIndex,
      setFen,
      setLastMoveVisual,
      setPendingPromotion,
      setProfile,
      setSelectedSquare,
    ],
  );

  attemptRef.current = executePuzzleAttempt;

  // Progressive 2-stage Puzzle Hint (Stage 1: highlight source piece, Stage 2: green arrow)
  const handlePuzzleHint = useCallback(() => {
    if (!activePuzzle || isPuzzleReplying || puzzleFeedback === 'solved') return;
    const expected = activePuzzle.solutionUci[puzzleStepIndex];
    if (!expected || expected.length < 4) return;
    const fromSq = expected.slice(0, 2) as Square;

    audioEngine.playUiClick();
    setSelectedSquare(fromSq);
    if (puzzleHintLevel === 0) {
      setPuzzleHintLevel(1);
      setPuzzleHintsUsed((h) => h + 1);
      if (puzzleFeedback === 'wrong') setPuzzleFeedback('idle');
    } else if (puzzleHintLevel === 1) {
      setPuzzleHintLevel(2);
      setPuzzleHintsUsed((h) => h + 1);
      if (puzzleFeedback === 'wrong') setPuzzleFeedback('idle');
    }
  }, [activePuzzle, isPuzzleReplying, puzzleFeedback, puzzleStepIndex, puzzleHintLevel, setSelectedSquare]);

  // Reveal current step's winning move if player is stuck
  const handlePuzzleRevealStep = useCallback(() => {
    if (!activePuzzle || isPuzzleReplying || puzzleFeedback === 'solved') return;
    const expected = activePuzzle.solutionUci[puzzleStepIndex];
    if (!expected || expected.length < 4) return;
    const from = expected.slice(0, 2) as Square;
    const to = expected.slice(2, 4) as Square;
    const promo = (expected[4] as PieceSymbol | undefined) ?? undefined;
    setPuzzleHintsUsed((h) => h + 1);
    executePuzzleAttempt(from, to, promo);
  }, [activePuzzle, isPuzzleReplying, puzzleFeedback, puzzleStepIndex, executePuzzleAttempt]);

  const clearWrongPuzzleFeedback = useCallback(() => {
    setPuzzleFeedback('idle');
    setPuzzleFeedbackNote('');
  }, []);

  return {
    todayKey,
    dailyPuzzle,
    dailySolvedToday,
    activeStreak,
    activePuzzle,
    isDailySession,
    puzzlePlayerColor,
    puzzleStepIndex,
    puzzleHintLevel,
    puzzleWrongCount,
    puzzleHintsUsed,
    puzzleFeedback,
    puzzleFeedbackNote,
    isPuzzleReplying,
    puzzleMovesSan,
    puzzleLibraryOpen,
    setPuzzleLibraryOpen,
    launchPuzzle,
    executePuzzleAttempt,
    handlePuzzleHint,
    handlePuzzleRevealStep,
    clearWrongPuzzleFeedback,
  };
}
