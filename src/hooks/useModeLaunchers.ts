import { useCallback, useRef, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { Chess, type Color, type Square } from 'chess.js';
import { getCustomStart } from '../chess/startPositions';
import type { ClockTimes, TimeControlId } from '../chess/clock';
import type { DnaTargetAction } from '../chess/dna';
import { CURATED_PUZZLES, pickNextPracticePuzzle } from '../chess/puzzles';
import { extractCompactMovetext, isRealName, sanitizePlayerName, upsertRivalProfile } from '../chess/rivalry';
import { getTowerFloor } from '../chess/tower';
import type {
  EvaluatedMove,
  GameMode,
  LastMoveVisual,
  MatchSummary,
  PlayerProfile,
  SavedGameState,
  TacticalPuzzle,
  WhatsAppMatchPayload,
} from '../chess/types';
import { audioEngine } from '../services/audio';
import { clearActiveGame, saveActiveGame, saveProfile } from '../services/storage';
import type { AppScreenState } from './usePuzzleSession';

export interface UseModeLaunchersParams {
  chessRef: MutableRefObject<Chess>;
  gameSessionIdRef: MutableRefObject<number>;
  moveNonceRef: MutableRefObject<number>;
  rewindUsedRef: MutableRefObject<boolean>;
  towerClockMsRef: MutableRefObject<number | null>;
  mode: GameMode;
  botId: string;
  playerColor: Color;
  playerName: string;
  friendName: string;
  rivalryWhiteName: string;
  rivalryBlackName: string;
  rivalryMatchId: string;
  rivalryLastMoveTs: number;
  rivalryMinPlyForUndo: number;
  towerFloor: number;
  towerTrialEnabled: boolean;
  activeTowerBotId: string;
  trialDisablesRewind: boolean;
  profile: PlayerProfile;
  savedGame: SavedGameState | null;
  moves: EvaluatedMove[];
  reviewSummary: MatchSummary | null;
  dailyPuzzleId: string | null;
  setProfile: Dispatch<SetStateAction<PlayerProfile>>;
  setMode: Dispatch<SetStateAction<GameMode>>;
  setBotId: Dispatch<SetStateAction<string>>;
  setPlayerColor: Dispatch<SetStateAction<Color>>;
  setOrientation: Dispatch<SetStateAction<Color>>;
  setTowerFloor: Dispatch<SetStateAction<number>>;
  setTowerTrialEnabled: Dispatch<SetStateAction<boolean>>;
  setTowerClockMs: Dispatch<SetStateAction<number | null>>;
  setRivalryWhiteName: Dispatch<SetStateAction<string>>;
  setRivalryBlackName: Dispatch<SetStateAction<string>>;
  setRivalryMatchId: Dispatch<SetStateAction<string>>;
  setRivalryLastMoveTs: Dispatch<SetStateAction<number>>;
  setRivalryMinPlyForUndo: Dispatch<SetStateAction<number>>;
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
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
  setDnaDrawerOpen: Dispatch<SetStateAction<boolean>>;
  setScreen: Dispatch<SetStateAction<AppScreenState>>;
  setSavedGame: Dispatch<SetStateAction<SavedGameState | null>>;
  updatePrefs: (patch: Partial<PlayerProfile['preferences']>) => void;
  syncWhatsAppHash: (payload: WhatsAppMatchPayload) => string;
  handleStartTowerFloor: (floorArg?: number, trialArg?: boolean) => void;
  handleStartWhatsAppRivalry: (sideOverride?: Color) => void;
  launchPuzzle: (puzzle: TacticalPuzzle, isDaily: boolean) => void;
  onClearCompetitiveState: () => void;
  onRestoreIronman: (eligible: boolean) => void;
  triggerBotTurn: (
    sessionId: number,
    currentMoves: EvaluatedMove[],
    overrides?: { mode?: GameMode; botId?: string; playerColor?: Color },
  ) => Promise<void>;
  resetClock: (id: TimeControlId | undefined, saved?: { times?: ClockTimes; plies: number }) => void;
  clockForSave: (plies: number) => Pick<SavedGameState, 'timeControl' | 'clock'>;
  finishGame: (moves: EvaluatedMove[]) => void;
  keepsOtherSave: (mode: GameMode) => boolean;
}

export function useModeLaunchers({
  chessRef,
  gameSessionIdRef,
  moveNonceRef,
  rewindUsedRef,
  towerClockMsRef,
  mode,
  botId,
  playerColor,
  playerName,
  friendName,
  rivalryWhiteName,
  rivalryBlackName,
  rivalryMatchId,
  rivalryLastMoveTs,
  rivalryMinPlyForUndo,
  towerFloor,
  towerTrialEnabled,
  activeTowerBotId,
  trialDisablesRewind,
  profile,
  savedGame,
  moves,
  reviewSummary,
  dailyPuzzleId,
  setProfile,
  setMode,
  setBotId,
  setPlayerColor,
  setOrientation,
  setTowerFloor,
  setTowerTrialEnabled,
  setTowerClockMs,
  setRivalryWhiteName,
  setRivalryBlackName,
  setRivalryMatchId,
  setRivalryLastMoveTs,
  setRivalryMinPlyForUndo,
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
  setMenuOpen,
  setDnaDrawerOpen,
  setScreen,
  setSavedGame,
  updatePrefs,
  syncWhatsAppHash,
  handleStartTowerFloor,
  handleStartWhatsAppRivalry,
  launchPuzzle,
  onClearCompetitiveState,
  onRestoreIronman,
  triggerBotTurn,
  resetClock,
  clockForSave,
  finishGame,
  keepsOtherSave,
}: UseModeLaunchersParams) {
  const launchGameRef = useRef<(mode: GameMode, botId: string, color: Color, startFen?: string | null) => void>(() => {});

  // Start a fresh match
  const handleStartNewMatch = useCallback(() => {
    if (mode === 'tower') {
      onClearCompetitiveState();
      rewindUsedRef.current = false;
      handleStartTowerFloor(towerFloor, towerTrialEnabled);
      return;
    }
    if (mode === 'whatsapp_rivalry') {
      handleStartWhatsAppRivalry(playerColor);
      return;
    }
    audioEngine.playUiClick();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    launchGameRef.current(mode, botId, playerColor, getCustomStart(moves));
  }, [
    moves,
    botId,
    friendName,
    handleStartTowerFloor,
    handleStartWhatsAppRivalry,
    mode,
    playerColor,
    playerName,
    profile.displayName,
    setProfile,
    setRivalryBlackName,
    setRivalryWhiteName,
    towerFloor,
    towerTrialEnabled,
    onClearCompetitiveState,
    rewindUsedRef,
  ]);

  // Start a game in any mode, optionally from another position than the usual one
  const namePassAndPlay = useCallback(() => {
    const cleanMe = sanitizePlayerName(playerName, profile.displayName || 'You');
    const cleanFriend = sanitizePlayerName(friendName, 'Black');
    // Both players look at the same screen, so "You" would mean either of them
    setRivalryWhiteName(isRealName(cleanMe) ? cleanMe : 'White');
    setRivalryBlackName(cleanFriend);
    if (friendName.trim()) {
      setProfile((prev) => {
        const { rivals } = upsertRivalProfile(prev.rivals, cleanFriend);
        const next: PlayerProfile = { ...prev, displayName: cleanMe, rivals };
        saveProfile(next).catch(() => {});
        return next;
      });
    }
  }, [friendName, playerName, profile.displayName, setProfile, setRivalryBlackName, setRivalryWhiteName]);

  const handleSwitchGameMode = useCallback(
    (nextMode: GameMode, nextBotId: string, nextColor: Color, startFen: string | null = null) => {
      audioEngine.playGameStart();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      if (nextMode === 'pass_and_play') namePassAndPlay();
      gameSessionIdRef.current++;
      const fresh = startFen ? new Chess(startFen) : new Chess();
      chessRef.current = fresh;
      rewindUsedRef.current = Boolean(startFen); // only normal games are rated
      setMode(nextMode);
      setBotId(nextBotId);
      setPlayerColor(nextColor);
      setTowerClockMs(null);
      resetClock(nextMode === 'analysis' ? 'none' : profile.preferences.timeControl);
      setFen(fresh.fen());
      setMoves([]);
      setOpeningName('');
      setEvalCp(15);
      setMateIn(null);
      setSelectedSquare(null);
      onClearCompetitiveState();
      onRestoreIronman(profile.preferences.touchMoveIronman);
      setLastMoveVisual(null);
      setPendingPromotion(null);
      setIsBotThinking(false);
      setIsEvaluating(false);
      setCoachExpanded(false);
      setShowBestMoveArrow(false);
      setReviewSummary(null);
      setOrientation(nextMode === 'bot' ? nextColor : fresh.turn());
      setScreen('playing');
      clearActiveGame().catch(() => {});
      setSavedGame(null);

      if (nextMode === 'bot' && fresh.turn() !== nextColor) {
        const sid = gameSessionIdRef.current;
        setTimeout(
          () =>
            triggerBotTurn(sid, [], {
              mode: nextMode,
              botId: nextBotId,
              playerColor: nextColor,
            }),
          320,
        );
      }
    },
    [
      namePassAndPlay,
      chessRef,
      gameSessionIdRef,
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
      setTowerClockMs,
      profile.preferences.touchMoveIronman,
      onClearCompetitiveState,
      onRestoreIronman,
      triggerBotTurn,
      resetClock,
      profile.preferences.timeControl,
    ],
  );

  launchGameRef.current = handleSwitchGameMode;

  // Jump directly into a targeted practice match or curated tactical puzzle from Wizard's DNA
  const handleLaunchDnaTarget = useCallback(
    (action: DnaTargetAction) => {
      setDnaDrawerOpen(false);
      setMenuOpen(false);
      if (action.type === 'puzzle') {
        const target =
          CURATED_PUZZLES.find((p) => p.id === action.puzzleId) ??
          pickNextPracticePuzzle(profile.puzzleStats.solvedIds);
        launchPuzzle(target, target.id === dailyPuzzleId);
        return;
      }
      if (action.trainingMode && !profile.preferences.trainingMode) {
        updatePrefs({ trainingMode: true });
      }
      handleSwitchGameMode('bot', action.botId, 'w');
    },
    [
      dailyPuzzleId,
      handleSwitchGameMode,
      launchPuzzle,
      profile.preferences.trainingMode,
      profile.puzzleStats.solvedIds,
      setDnaDrawerOpen,
      setMenuOpen,
      updatePrefs,
    ],
  );

  // Resume saved unfinished match from IndexedDB/localStorage
  const handleResumeSavedMatch = useCallback(() => {
    if (!savedGame) return;
    audioEngine.playUiClick();
    gameSessionIdRef.current++;
    const restored = new Chess();
    if (savedGame.pgn) {
      try {
        restored.loadPgn(savedGame.pgn);
      } catch {
        restored.load(savedGame.fen);
      }
    } else {
      restored.load(savedGame.fen);
    }
    chessRef.current = restored;
    rewindUsedRef.current = Boolean(savedGame.rewindUsed);
    const isSavedVsBot = savedGame.mode === 'bot' || savedGame.mode === 'tower';
    setMode(savedGame.mode);
    setBotId(savedGame.botId);
    setPlayerColor(savedGame.playerColor);
    if (savedGame.mode === 'tower') {
      const fl = savedGame.towerFloor ?? 1;
      const spec = getTowerFloor(fl);
      const trialOn = Boolean(savedGame.towerTrialEnabled && spec.trial);
      setTowerFloor(fl);
      setTowerTrialEnabled(trialOn);
      const fallbackMs =
        trialOn && spec.trial?.perMoveSeconds
          ? spec.trial.perMoveSeconds * 1000
          : trialOn && spec.trial?.rapidTotalSeconds
            ? spec.trial.rapidTotalSeconds * 1000
            : null;
      setTowerClockMs(savedGame.towerClockRemainingMs ?? fallbackMs);
    } else {
      setTowerClockMs(null);
    }
    if (savedGame.mode === 'whatsapp_rivalry' || savedGame.mode === 'pass_and_play') {
      if (savedGame.whiteName) setRivalryWhiteName(savedGame.whiteName);
      if (savedGame.blackName) setRivalryBlackName(savedGame.blackName);
      if (savedGame.rivalryMatchId) setRivalryMatchId(savedGame.rivalryMatchId);
      if (savedGame.rivalryLastMoveTs) setRivalryLastMoveTs(savedGame.rivalryLastMoveTs);
      setRivalryMinPlyForUndo(Math.max(0, savedGame.moves.length - 1));
    }
    setOrientation(
      isSavedVsBot || savedGame.mode === 'whatsapp_rivalry'
        ? savedGame.playerColor
        : restored.turn(),
    );
    resetClock(savedGame.timeControl, { times: savedGame.clock, plies: savedGame.moves.length });
    setFen(restored.fen());
    setMoves(savedGame.moves);
    setOpeningName(savedGame.openingName);
    setEvalCp(savedGame.evalCp);
    setMateIn(savedGame.mateIn);
    const last = savedGame.moves[savedGame.moves.length - 1];
    setLastMoveVisual(
      last
        ? {
            from: last.from,
            to: last.to,
            piece: last.piece,
            classification: last.pending ? undefined : last.classification,
            nonce: ++moveNonceRef.current,
          }
        : null,
    );
    setReviewSummary(null);
    onClearCompetitiveState();
    onRestoreIronman(Boolean(savedGame.ironmanTouchMove && profile.preferences.touchMoveIronman));
    setScreen('playing');

    if (restored.isGameOver()) {
      // The app was closed between the last move and the result
      const sid = gameSessionIdRef.current;
      setTimeout(() => {
        if (gameSessionIdRef.current === sid) finishGame(savedGame.moves);
      }, 600);
      return;
    }

    if (isSavedVsBot && restored.turn() !== savedGame.playerColor && !restored.isGameOver()) {
      const sid = gameSessionIdRef.current;
      setTimeout(
        () =>
          triggerBotTurn(sid, savedGame.moves, {
            mode: savedGame.mode,
            botId: savedGame.botId,
            playerColor: savedGame.playerColor,
          }),
        320,
      );
    }
  }, [
    chessRef,
    gameSessionIdRef,
    moveNonceRef,
    savedGame,
    setBotId,
    setEvalCp,
    setFen,
    setLastMoveVisual,
    setMateIn,
    setMode,
    setMoves,
    setOpeningName,
    setOrientation,
    setPlayerColor,
    setReviewSummary,
    setRivalryBlackName,
    setRivalryLastMoveTs,
    setRivalryMatchId,
    setRivalryMinPlyForUndo,
    setRivalryWhiteName,
    setScreen,
    setTowerClockMs,
    setTowerFloor,
    setTowerTrialEnabled,
    profile.preferences.touchMoveIronman,
    onClearCompetitiveState,
    onRestoreIronman,
    triggerBotTurn,
    resetClock,
    profile.preferences.timeControl,
    finishGame,
  ]);

  // Undo / Time-Turner Rewind
  const handleUndo = useCallback(() => {
    if (moves.length === 0 || reviewSummary || trialDisablesRewind) return;
    if (mode === 'whatsapp_rivalry' && moves.length <= rivalryMinPlyForUndo) return;
    // The bot opened and there is no move of the player's to take back
    if ((mode === 'bot' || mode === 'tower') && !moves.some((m) => m.color === playerColor)) return;
    audioEngine.playUiClick();
    gameSessionIdRef.current++; // cancel any in-flight bot calculation
    if (mode === 'bot' || mode === 'tower') rewindUsedRef.current = true;
    setIsBotThinking(false);
    setIsEvaluating(false);
    setSelectedSquare(null);
    onClearCompetitiveState();
    setShowBestMoveArrow(false);

    const chess = chessRef.current;
    // In vs Bot / Tower mode, rewind back to player's turn (usually 2 plies if bot already replied, or 1 ply if bot hasn't moved yet)
    let pliesToUndo = 1;
    if ((mode === 'bot' || mode === 'tower') && chess.turn() === playerColor && moves.length >= 2) {
      pliesToUndo = 2;
    }

    const remaining = moves.slice(0, Math.max(0, moves.length - pliesToUndo));
    const rebuilt = new Chess(getCustomStart(moves) ?? undefined);
    for (const m of remaining) {
      try {
        rebuilt.move({ from: m.from, to: m.to, promotion: m.promotion });
      } catch {
        break;
      }
    }
    chessRef.current = rebuilt;
    setMoves(remaining);
    setFen(rebuilt.fen());
    const last = remaining[remaining.length - 1];
    setEvalCp(last ? last.evalAfterCp : 15);
    setMateIn(last ? last.mateIn ?? null : null);
    setOpeningName(last?.openingName ?? '');
    setLastMoveVisual(
      last
        ? {
            from: last.from,
            to: last.to,
            piece: last.piece,
            classification: last.pending ? undefined : last.classification,
            nonce: ++moveNonceRef.current,
          }
        : null,
    );

    if (mode === 'whatsapp_rivalry') {
      syncWhatsAppHash({
        v: 1,
        id: rivalryMatchId,
        pgn: extractCompactMovetext(rebuilt),
        w: rivalryWhiteName,
        b: rivalryBlackName,
        t: profile.preferences.theme,
        ts: Date.now(),
      });
    }

    if (keepsOtherSave(mode)) return;
    if (remaining.length === 0) {
      clearActiveGame().catch(() => {});
      setSavedGame(null);
    } else {
      const payload: SavedGameState = {
        fen: rebuilt.fen(),
        pgn: rebuilt.pgn(),
        mode,
        botId: mode === 'tower' ? activeTowerBotId : botId,
        playerColor,
        trainingMode: profile.preferences.trainingMode,
        rewindUsed: rewindUsedRef.current,
        moves: remaining,
        openingName: last?.openingName ?? '',
        evalCp: last ? last.evalAfterCp : 15,
        mateIn: last ? last.mateIn ?? null : null,
        updatedAt: Date.now(),
        towerFloor: mode === 'tower' ? towerFloor : undefined,
        towerTrialEnabled: mode === 'tower' ? towerTrialEnabled : undefined,
        towerClockRemainingMs: mode === 'tower' ? towerClockMsRef.current ?? undefined : undefined,
        whiteName:
          mode === 'whatsapp_rivalry' || mode === 'pass_and_play' ? rivalryWhiteName : undefined,
        blackName:
          mode === 'whatsapp_rivalry' || mode === 'pass_and_play' ? rivalryBlackName : undefined,
        rivalryMatchId: mode === 'whatsapp_rivalry' ? rivalryMatchId : undefined,
        rivalryLastMoveTs: mode === 'whatsapp_rivalry' ? rivalryLastMoveTs : undefined,
        ironmanTouchMove: savedGame?.ironmanTouchMove,
        grandPrixRound: savedGame?.grandPrixRound,
        ...clockForSave(remaining.length),
      };
      saveActiveGame(payload).catch(() => {});
      setSavedGame(payload);
    }
  }, [
    activeTowerBotId,
    botId,
    chessRef,
    gameSessionIdRef,
    mode,
    moveNonceRef,
    moves,
    playerColor,
    profile.preferences.theme,
    profile.preferences.trainingMode,
    reviewSummary,
    rivalryBlackName,
    rivalryLastMoveTs,
    rivalryMatchId,
    rivalryMinPlyForUndo,
    rivalryWhiteName,
    setEvalCp,
    setFen,
    setIsBotThinking,
    setIsEvaluating,
    setLastMoveVisual,
    setMateIn,
    setMoves,
    setOpeningName,
    setSavedGame,
    setSelectedSquare,
    setShowBestMoveArrow,
    syncWhatsAppHash,
    towerClockMsRef,
    towerFloor,
    towerTrialEnabled,
    trialDisablesRewind,
    onClearCompetitiveState,
    clockForSave,
    keepsOtherSave,
    savedGame,
  ]);

  return {
    handleStartNewMatch,
    handleSwitchGameMode,
    handleLaunchDnaTarget,
    handleResumeSavedMatch,
    handleUndo,
  };
}
