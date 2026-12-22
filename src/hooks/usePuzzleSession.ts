import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import { detectSacrifice } from '../chess/classify';
import {
  createPuzzleStartPosition,
  getActiveStreak,
  getDailyPuzzleForDate,
  getLocalDateKey,
  isPuzzlePackReady,
  loadPuzzlePack,
  nextPuzzleRating,
  pickNextPracticePuzzle,
  recordPuzzleSolve,
  validatePuzzleMove,
} from '../chess/puzzles';
import { pickRushPuzzle, recordRushResult, startRush, type RushRun } from '../chess/rush';
import { buildLastMoveVisual, getSpecialMoveSfxKind } from '../chess/specialMoves';
import type {
  LastMoveVisual,
  MatchSummary,
  PlayerProfile,
  RushMode,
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
  // The day's puzzle is drawn from the full set, so everyone gets the same one. It loads just after
  // the app opens; without a connection the first time, the built-in puzzles fill in.
  const [packSettled, setPackSettled] = useState(isPuzzlePackReady);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadPuzzlePack()
        .catch(() => {})
        .finally(() => setPackSettled(true));
    }, 500);
    return () => window.clearTimeout(timer);
  }, []);
  const dailyPuzzle = useMemo(
    () => (packSettled ? getDailyPuzzleForDate(todayKey) : null),
    [packSettled, todayKey],
  );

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
  /** The kind of puzzle being practised, or null for a mix at the player's level. */
  const [practiceMotif, setPracticeMotif] = useState<string | null>(null);
  const [rush, setRush] = useState<RushRun | null>(null);
  const rushRef = useRef<RushRun | null>(null);
  rushRef.current = rush;
  /** 'open' until the first wrong move, hint or solve settles whether the rating goes up or down. */
  const ratingStateRef = useRef<'open' | 'settled'>('settled');
  const [ratingChange, setRatingChange] = useState<number>(0);
  const profileRef = useRef(profile);
  profileRef.current = profile;

  const dailySolvedToday = profile.puzzleStats.lastSolvedDailyDate === todayKey;
  const activeStreak = useMemo(
    () => getActiveStreak(profile.puzzleStats, todayKey),
    [profile.puzzleStats, todayKey],
  );

  const openPuzzle = useCallback(
    (puzzle: TacticalPuzzle, isDaily: boolean) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      gameSessionIdRef.current++;
      const counts = !puzzle.mistake && !rushRef.current && !profileRef.current.puzzleStats.solvedIds.includes(puzzle.id);
      ratingStateRef.current = counts ? 'open' : 'settled';
      setRatingChange(0);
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
      todayKey,
    ],
  );

  /** Opens one chosen puzzle. */
  const launchPuzzle = useCallback(
    (puzzle: TacticalPuzzle, isDaily: boolean) => {
      audioEngine.playUiClick();
      rushRef.current = null;
      setRush(null);
      openPuzzle(puzzle, isDaily);
    },
    [openPuzzle],
  );

  /** Opens the next unsolved puzzle near the player's rating, of one kind if a motif is given. */
  const launchPractice = useCallback(
    async (motif: string | null) => {
      audioEngine.playUiClick();
      const sid = gameSessionIdRef.current;
      await loadPuzzlePack().catch(() => {}); // offline: the built-in puzzles still work
      if (gameSessionIdRef.current !== sid) return;
      rushRef.current = null;
      setRush(null);
      setPracticeMotif(motif);
      const { solvedIds, rating } = profileRef.current.puzzleStats;
      openPuzzle(pickNextPracticePuzzle(solvedIds, activePuzzleRef.current?.id, { motif: motif ?? undefined, rating }), false);
    },
    [gameSessionIdRef, openPuzzle],
  );

  const settleRating = useCallback(
    (won: boolean) => {
      const puzzle = activePuzzleRef.current;
      if (ratingStateRef.current === 'settled' || !puzzle) return;
      ratingStateRef.current = 'settled';
      const { rating, rated } = profileRef.current.puzzleStats;
      const updated = nextPuzzleRating(rating, rated, puzzle.rating, won);
      setRatingChange(updated - rating);
      setProfile((prev) => {
        const next: PlayerProfile = {
          ...prev,
          puzzleStats: { ...prev.puzzleStats, rating: updated, rated: rated + 1 },
        };
        saveProfile(next).catch(() => {});
        return next;
      });
    },
    [setProfile],
  );

  const finishRush = useCallback(
    (run: RushRun) => {
      gameSessionIdRef.current++; // a reply or the next puzzle may still be on its way
      rushRef.current = { ...run, finished: true };
      setRush(rushRef.current);
      setIsPuzzleReplying(false);
      if (run.score > run.previousBest) {
        setProfile((prev) => {
          const rushBest = { ...prev.puzzleStats.rushBest, [run.mode]: run.score };
          const next: PlayerProfile = { ...prev, puzzleStats: { ...prev.puzzleStats, rushBest } };
          saveProfile(next).catch(() => {});
          return next;
        });
      }
    },
    [gameSessionIdRef, setProfile],
  );

  const openNextRushPuzzle = useCallback(
    (run: RushRun) => {
      openPuzzle(pickRushPuzzle(run.results.length, new Set(run.results.map((r) => r.puzzle.id))), false);
    },
    [openPuzzle],
  );

  const launchRush = useCallback(
    async (mode: RushMode) => {
      audioEngine.playUiClick();
      const sid = gameSessionIdRef.current;
      await loadPuzzlePack().catch(() => {});
      if (gameSessionIdRef.current !== sid) return;
      const run = startRush(mode, profileRef.current.puzzleStats.rushBest[mode]);
      rushRef.current = run;
      setRush(run);
      openNextRushPuzzle(run);
    },
    [gameSessionIdRef, openNextRushPuzzle],
  );

  const endRush = useCallback(() => {
    rushRef.current = null;
    setRush(null);
  }, []);

  /** Books the current rush puzzle as solved or missed and moves on after a short beat. */
  const advanceRush = useCallback(
    (solved: boolean) => {
      const run = rushRef.current;
      const puzzle = activePuzzleRef.current;
      if (!run || !puzzle) return;
      const next = recordRushResult(run, puzzle, solved);
      rushRef.current = next;
      setRush(next);
      setPuzzleFeedback(solved ? 'solved' : 'wrong');
      setIsPuzzleReplying(true);
      const sid = gameSessionIdRef.current;
      window.setTimeout(
        () => {
          if (gameSessionIdRef.current !== sid) return;
          if (next.finished) finishRush(next);
          else openNextRushPuzzle(next);
        },
        solved ? 420 : 650,
      );
    },
    [finishRush, gameSessionIdRef, openNextRushPuzzle],
  );

  // The bell
  const rushEndsAt = rush && !rush.finished ? rush.endsAt : null;
  useEffect(() => {
    if (rushEndsAt === null) return;
    const timer = window.setTimeout(
      () => rushRef.current && !rushRef.current.finished && finishRush(rushRef.current),
      Math.max(0, rushEndsAt - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [rushEndsAt, finishRush]);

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
      if (rushRef.current?.finished) return;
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
        if (rushRef.current) {
          advanceRush(false);
          return;
        }
        settleRating(false);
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

      const visual = buildLastMoveVisual(chess, executed, ++moveNonceRef.current, badgeClass);
      // The mate finale would eat the clock in a rush
      setLastMoveVisual(rushRef.current ? { ...visual, isCheckmate: false } : visual);

      if (check.isSolved || isKnownGood) {
        setPuzzleStepIndex(activePuzzle.solutionUci.length);
        setPuzzleFeedback('solved');
        setIsPuzzleReplying(false);
        if (rushRef.current) {
          advanceRush(true);
          return;
        }
        settleRating(true);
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
      }, rushRef.current ? 260 : 460);
    },
    [
      activePuzzle,
      advanceRush,
      settleRating,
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
    if (!activePuzzle || isPuzzleReplying || puzzleFeedback === 'solved' || rushRef.current) return;
    settleRating(false);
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
  }, [activePuzzle, isPuzzleReplying, puzzleFeedback, puzzleStepIndex, puzzleHintLevel, setSelectedSquare, settleRating]);

  // Reveal current step's winning move if player is stuck
  const handlePuzzleRevealStep = useCallback(() => {
    if (!activePuzzle || isPuzzleReplying || puzzleFeedback === 'solved' || rushRef.current) return;
    settleRating(false);
    const expected = activePuzzle.solutionUci[puzzleStepIndex];
    if (!expected || expected.length < 4) return;
    const from = expected.slice(0, 2) as Square;
    const to = expected.slice(2, 4) as Square;
    const promo = (expected[4] as PieceSymbol | undefined) ?? undefined;
    setPuzzleHintsUsed((h) => h + 1);
    executePuzzleAttempt(from, to, promo);
  }, [activePuzzle, isPuzzleReplying, puzzleFeedback, puzzleStepIndex, executePuzzleAttempt, settleRating]);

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
    practiceMotif,
    ratingChange,
    rush,
    launchPuzzle,
    launchPractice,
    launchRush,
    endRush,
    executePuzzleAttempt,
    handlePuzzleHint,
    handlePuzzleRevealStep,
    clearWrongPuzzleFeedback,
  };
}
