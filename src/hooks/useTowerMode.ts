import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { Chess, type Color, type Square } from 'chess.js';
import { getTowerFloor } from '../chess/tower';
import type {
  EvaluatedMove,
  GameMode,
  LastMoveVisual,
  MatchSummary,
  PlayerProfile,
  SavedGameState,
} from '../chess/types';
import { audioEngine } from '../services/audio';
import { clearActiveGame } from '../services/storage';
import type { AppScreenState } from './usePuzzleSession';

export interface UseTowerModeParams {
  chessRef: MutableRefObject<Chess>;
  gameSessionIdRef: MutableRefObject<number>;
  movesRef: MutableRefObject<EvaluatedMove[]>;
  finalizeGameRef: MutableRefObject<
    (
      finalMoves: EvaluatedMove[],
      forcedReason?: string,
      forcedResult?: 'win' | 'loss' | 'draw',
    ) => Promise<void>
  >;
  profile: PlayerProfile;
  mode: GameMode;
  screen: AppScreenState;
  reviewSummary: MatchSummary | null;
  menuOpen: boolean;
  isBotThinking: boolean;
  playerColor: Color;
  fen: string;
  setMode: Dispatch<SetStateAction<GameMode>>;
  setBotId: Dispatch<SetStateAction<string>>;
  setPlayerColor: Dispatch<SetStateAction<Color>>;
  setOrientation: Dispatch<SetStateAction<Color>>;
  setFen: Dispatch<SetStateAction<string>>;
  setMoves: Dispatch<SetStateAction<EvaluatedMove[]>>;
  setOpeningName: Dispatch<SetStateAction<string>>;
  setEvalCp: Dispatch<SetStateAction<number>>;
  setMateIn: Dispatch<SetStateAction<number | null>>;
  setSelectedSquare: Dispatch<SetStateAction<Square | null>>;
  setLastMoveVisual: Dispatch<SetStateAction<LastMoveVisual | null>>;
  setPendingPromotion: Dispatch<SetStateAction<{ from: Square; to: Square } | null>>;
  setIsBotThinking: Dispatch<SetStateAction<boolean>>;
  setIsEvaluating: Dispatch<SetStateAction<boolean>>;
  setCoachExpanded: Dispatch<SetStateAction<boolean>>;
  setShowBestMoveArrow: Dispatch<SetStateAction<boolean>>;
  setReviewSummary: Dispatch<SetStateAction<MatchSummary | null>>;
  setScreen: Dispatch<SetStateAction<AppScreenState>>;
  setSavedGame: Dispatch<SetStateAction<SavedGameState | null>>;
}

export function useTowerMode({
  chessRef,
  gameSessionIdRef,
  movesRef,
  finalizeGameRef,
  profile,
  mode,
  screen,
  reviewSummary,
  menuOpen,
  isBotThinking,
  playerColor,
  fen,
  setMode,
  setBotId,
  setPlayerColor,
  setOrientation,
  setFen,
  setMoves,
  setOpeningName,
  setEvalCp,
  setMateIn,
  setSelectedSquare,
  setLastMoveVisual,
  setPendingPromotion,
  setIsBotThinking,
  setIsEvaluating,
  setCoachExpanded,
  setShowBestMoveArrow,
  setReviewSummary,
  setScreen,
  setSavedGame,
}: UseTowerModeParams) {
  const [towerFloor, setTowerFloor] = useState<number>(1);
  const [towerTrialEnabled, setTowerTrialEnabled] = useState<boolean>(false);
  const [towerClockMs, setTowerClockMs] = useState<number | null>(null);
  const towerClockMsRef = useRef<number | null>(null);
  towerClockMsRef.current = towerClockMs;

  const activeTowerSpec = useMemo(() => getTowerFloor(towerFloor), [towerFloor]);
  const activeTowerTrial = mode === 'tower' && towerTrialEnabled ? activeTowerSpec.trial : null;
  const trialDisablesRewind = Boolean(activeTowerTrial?.disablesRewind);
  const trialSealsRadarAndEval = Boolean(activeTowerTrial?.sealsRadarAndEval);
  const trialEnablesFogOfWar = Boolean(activeTowerTrial?.enablesFogOfWar);

  // Timed Wizard's Tower Trial Countdown (Floor 2 Blitz Torch 45s/move & Floor 6 Archmage's Crucible 3:00 rapid)
  useEffect(() => {
    const timedSeconds = activeTowerTrial?.perMoveSeconds ?? activeTowerTrial?.rapidTotalSeconds;
    if (
      mode !== 'tower' ||
      !timedSeconds ||
      screen !== 'playing' ||
      reviewSummary ||
      menuOpen ||
      isBotThinking
    ) {
      return;
    }
    if (chessRef.current.isGameOver() || chessRef.current.turn() !== playerColor) {
      return;
    }

    let lastTick = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastTick;
      lastTick = now;

      setTowerClockMs((prev) => {
        if (prev === null) return prev;
        const next = Math.max(0, prev - delta);
        if (next <= 0 && prev > 0) {
          window.clearInterval(timer);
          audioEngine.playBlunder();
          const reason = activeTowerTrial?.perMoveSeconds
            ? 'Blitz Torch Burned Out (45s)'
            : "Archmage's Crucible Clock Expired (3:00)";
          setTimeout(() => {
            finalizeGameRef.current(movesRef.current, reason, 'loss');
          }, 80);
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, [
    mode,
    activeTowerTrial,
    screen,
    reviewSummary,
    menuOpen,
    isBotThinking,
    playerColor,
    fen,
    chessRef,
    movesRef,
    finalizeGameRef,
  ]);

  // Launch a Wizard's Tower Floor Ascent (Floors 1-6 + optional Floors 2-6 Tower Trial)
  const handleStartTowerFloor = useCallback(
    (floorArg?: number, trialArg?: boolean) => {
      audioEngine.playUiClick();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      const clampedFloor = Math.min(
        profile.towerProgress.highestUnlockedFloor,
        Math.max(1, floorArg ?? towerFloor),
      );
      const spec = getTowerFloor(clampedFloor);
      const effTrialEnabled = Boolean(spec.trial && (trialArg ?? towerTrialEnabled));
      const trial = effTrialEnabled ? spec.trial : null;

      gameSessionIdRef.current++;
      const fresh = new Chess();
      chessRef.current = fresh;
      setMode('tower');
      setTowerFloor(spec.floor);
      setTowerTrialEnabled(effTrialEnabled);
      setBotId(spec.botId);
      setPlayerColor('w');
      setOrientation('w');
      setTowerClockMs(
        trial?.perMoveSeconds
          ? trial.perMoveSeconds * 1000
          : trial?.rapidTotalSeconds
            ? trial.rapidTotalSeconds * 1000
            : null,
      );
      setFen(fresh.fen());
      setMoves([]);
      setOpeningName('');
      setEvalCp(15);
      setMateIn(null);
      setSelectedSquare(null);
      setLastMoveVisual(null);
      setPendingPromotion(null);
      setIsBotThinking(false);
      setIsEvaluating(false);
      setCoachExpanded(false);
      setShowBestMoveArrow(false);
      setReviewSummary(null);
      setScreen('playing');
      clearActiveGame().catch(() => {});
      setSavedGame(null);
    },
    [
      chessRef,
      gameSessionIdRef,
      profile.towerProgress.highestUnlockedFloor,
      setBotId,
      setCoachExpanded,
      setEvalCp,
      setFen,
      setIsBotThinking,
      setIsEvaluating,
      setLastMoveVisual,
      setMateIn,
      setMode,
      setMoves,
      setOpeningName,
      setOrientation,
      setPendingPromotion,
      setPlayerColor,
      setReviewSummary,
      setSavedGame,
      setScreen,
      setSelectedSquare,
      setShowBestMoveArrow,
      towerFloor,
      towerTrialEnabled,
    ],
  );

  return {
    towerFloor,
    setTowerFloor,
    towerTrialEnabled,
    setTowerTrialEnabled,
    towerClockMs,
    setTowerClockMs,
    towerClockMsRef,
    activeTowerSpec,
    activeTowerTrial,
    trialDisablesRewind,
    trialSealsRadarAndEval,
    trialEnablesFogOfWar,
    handleStartTowerFloor,
  };
}
