import { Chess, type Color, DEFAULT_POSITION, type Move, type PieceSymbol, type Square } from 'chess.js';
import { type Dispatch, type RefObject, type SetStateAction, useCallback } from 'react';
import { engineClient } from '../chess/engineClient';
import { isFriendMode } from '../chess/help';
import { identifyOpening } from '../chess/openings';
import { extractCompactMovetext } from '../chess/rivalry';
import { describeRisk, findMoveRisk } from '../chess/safety';
import { buildLastMoveVisual, getGameEndDelayMs, getPlayedSfxKind, readPlayedMove } from '../chess/specialMoves';
import { getCustomStart } from '../chess/startPositions';
import type { EvaluatedMove, GameMode, LastMoveVisual, PlayerProfile, SavedGameState } from '../chess/types';
import type { SafetyWarning } from '../components/SafetyPrompt';
import { audioEngine } from '../services/audio';
import { confirmRisk } from '../services/confirmRisk';
import { saveActiveGame } from '../services/storage';
import type { useGameClock } from './useGameClock';
import type { useLiveGame } from './useLiveGame';
import type { useTowerMode } from './useTowerMode';
import type { useWhatsAppRivalry } from './useWhatsAppRivalry';
import type { FinishGame, PlayMove } from './matchTypes';

interface PlayerMoveDeps {
  chessRef: RefObject<Chess>;
  safetyOnRef: RefObject<boolean>;
  gameSessionIdRef: RefObject<number>;
  movesRef: RefObject<EvaluatedMove[]>;
  setPendingPromotion: Dispatch<SetStateAction<{ from: Square; to: Square } | null>>;
  setSafetyWarning: Dispatch<SetStateAction<(SafetyWarning & { arrow: { from: Square; to: Square } | null }) | null>>;
  executePlayerMoveRef: RefObject<PlayMove>;
  mode: GameMode;
  confirmMovesRef: RefObject<boolean>;
  live: ReturnType<typeof useLiveGame>;
  tower: ReturnType<typeof useTowerMode>;
  botId: string;
  playerColor: Color;
  setSelectedSquare: Dispatch<SetStateAction<Square | null>>;
  setTouchMoveLockedSquare: Dispatch<SetStateAction<Square | null>>;
  clearPremoveState: () => void;
  setShowBestMoveArrow: Dispatch<SetStateAction<boolean>>;
  openingName: string;
  setOpeningName: Dispatch<SetStateAction<string>>;
  evalCp: number;
  mateIn: number | null;
  setMoves: Dispatch<SetStateAction<EvaluatedMove[]>>;
  setFen: Dispatch<SetStateAction<string>>;
  setLastMoveVisual: Dispatch<SetStateAction<LastMoveVisual | null>>;
  moveNonceRef: RefObject<number>;
  detectAndTriggerMotif: (fenBefore: string, moveUci: string, fenAfter: string, sessionId: number) => void;
  profile: PlayerProfile;
  setOrientation: Dispatch<SetStateAction<Color>>;
  rivalry: ReturnType<typeof useWhatsAppRivalry>;
  setIsEvaluating: Dispatch<SetStateAction<boolean>>;
  withBotGrades: (list: EvaluatedMove[]) => EvaluatedMove[];
  setEvalCp: Dispatch<SetStateAction<number>>;
  setMateIn: Dispatch<SetStateAction<number | null>>;
  ironmanEligibleRef: RefObject<boolean>;
  rewindUsedRef: RefObject<boolean>;
  activeGrandPrixRoundRef: RefObject<number | null>;
  clock: ReturnType<typeof useGameClock>;
  keepsOtherSave: (playing: GameMode) => boolean;
  setSavedGame: Dispatch<SetStateAction<SavedGameState | null>>;
  scheduleGameEnd: (run: () => void, delayMs: number) => void;
  finalizeGame: FinishGame;
  triggerBotTurn: (sessionId: number, currentMoves: EvaluatedMove[], overrides?: { mode?: GameMode; botId?: string; playerColor?: Color }) => Promise<void>;
}

/** Plays a move of the player or a friend, after a warning if it loses something, and has it graded. */
export function usePlayerMove({
  chessRef,
  safetyOnRef,
  gameSessionIdRef,
  movesRef,
  setPendingPromotion,
  setSafetyWarning,
  executePlayerMoveRef,
  mode,
  confirmMovesRef,
  live,
  tower,
  botId,
  playerColor,
  setSelectedSquare,
  setTouchMoveLockedSquare,
  clearPremoveState,
  setShowBestMoveArrow,
  openingName,
  setOpeningName,
  evalCp,
  mateIn,
  setMoves,
  setFen,
  setLastMoveVisual,
  moveNonceRef,
  detectAndTriggerMotif,
  profile,
  setOrientation,
  rivalry,
  setIsEvaluating,
  withBotGrades,
  setEvalCp,
  setMateIn,
  ironmanEligibleRef,
  rewindUsedRef,
  activeGrandPrixRoundRef,
  clock,
  keepsOtherSave,
  setSavedGame,
  scheduleGameEnd,
  finalizeGame,
  triggerBotTurn,
}: PlayerMoveDeps) {
  // Execute a player move + trigger asynchronous Web Worker Move Classification + Bot Reply
  const executePlayerMove = useCallback(
    async (
      from: Square,
      to: Square,
      promotion?: PieceSymbol,
      options?: {
        isPremove?: boolean;
        baseMoves?: EvaluatedMove[];
        modeOverride?: GameMode;
        botIdOverride?: string;
        playerColorOverride?: Color;
        /** The friend's move in a live game, already accepted */
        isRemote?: boolean;
        /** The player has seen the warning about this move. */
        isConfirmed?: boolean;
      },
    ) => {
      const chess = chessRef.current;
      const fenBefore = chess.fen();

      // A premove is asked about too: it was chosen before the bot's move that may have made it a mistake
      if (safetyOnRef.current && !options?.isConfirmed && !options?.isRemote) {
        const risk = findMoveRisk(fenBefore, from, to, promotion);
        if (risk) {
          const session = gameSessionIdRef.current;
          const isReal = await confirmRisk(fenBefore, from + to + (promotion ?? ''), movesRef.current);
          if (gameSessionIdRef.current !== session || chessRef.current.fen() !== fenBefore) return;
          if (isReal) {
            setPendingPromotion(null);
            setSafetyWarning({
              ...describeRisk(risk, chess.turn()),
              arrow: risk.kind === 'loss' ? { from: risk.from, to: risk.square } : null,
              onPlay: () => void executePlayerMoveRef.current(from, to, promotion, { ...options, isConfirmed: true }),
            });
            return;
          }
        }
      }

      if ((options?.modeOverride ?? mode) === 'live' && confirmMovesRef.current && !options?.isRemote && !options?.isConfirmed) {
        let san: string;
        try {
          san = new Chess(fenBefore).move({ from, to, promotion }).san;
        } catch {
          return;
        }
        setPendingPromotion(null);
        setSafetyWarning({
          title: `Play ${san}?`,
          arrow: { from, to },
          onPlay: () => void executePlayerMoveRef.current(from, to, promotion, { ...options, isConfirmed: true }),
        });
        return;
      }

      // The live game has the final say on whether it is my turn and I still have time
      if ((options?.modeOverride ?? mode) === 'live' && !options?.isRemote) {
        if (!live.gameRef.current?.play(from + to + (promotion ?? ''))) return;
      }

      let executed: Move | null = null;
      try {
        executed = chess.move({ from, to, promotion });
      } catch {
        return;
      }
      if (!executed) return;

      const sessionId = gameSessionIdRef.current;
      const effMode = options?.modeOverride ?? mode;
      const effBotId =
        options?.botIdOverride ?? (effMode === 'tower' ? tower.activeTowerSpec.botId : botId);
      const effPlayerColor = options?.playerColorOverride ?? playerColor;
      const baseMoves = options?.baseMoves ?? movesRef.current;

      const fenAfter = chess.fen();
      const moveUci = executed.from + executed.to + (executed.promotion ?? '');
      const ply = baseMoves.length + 1;

      setSelectedSquare(null);
      setTouchMoveLockedSquare(null);
      clearPremoveState();
      setPendingPromotion(null);
      setShowBestMoveArrow(false);

      const played = readPlayedMove(chess, executed);
      const { isCheckmate, isDraw } = played;

      // Immediate tactile procedural audio: crisp high-speed swoosh for Instant Premoves
      if (options?.isPremove) {
        audioEngine.playPremoveSwoosh();
        if (isCheckmate || isDraw || executed.captured || chess.isCheck() || executed.promotion) {
          audioEngine.playMoveKind(
            getPlayedSfxKind(played),
          );
        }
      } else {
        audioEngine.playMoveKind(
          getPlayedSfxKind(played),
          executed.piece,
        );
      }

      const custom = fenBefore !== DEFAULT_POSITION && (baseMoves.length === 0 || Boolean(getCustomStart(baseMoves)));
      const uciHistory = custom ? [] : [...baseMoves.map((m) => m.uci), moveUci];
      const detectedOpening = custom ? '' : identifyOpening(fenAfter, uciHistory) || openingName;
      if (detectedOpening) setOpeningName(detectedOpening);

      const provisionalMove: EvaluatedMove = {
        ply,
        ...played,
        uci: moveUci,
        fenBefore,
        fenAfter,
        classification: 'good',
        evalBeforeCp: evalCp,
        evalAfterCp: evalCp,
        mateIn,
        cpLoss: 0,
        accuracy: 85,
        bestMoveUci: null,
        bestMoveSan: null,
        explanation: 'Evaluating tactical accuracy…',
        pending: true,
        openingName: detectedOpening,
      };

      const provisionalList = [...baseMoves, provisionalMove];
      setMoves(provisionalList);
      setFen(fenAfter);
      setLastMoveVisual(buildLastMoveVisual(chess, executed, ++moveNonceRef.current));
      if (!isFriendMode(effMode)) detectAndTriggerMotif(fenBefore, moveUci, fenAfter, sessionId);

      // Auto-flip in Pass & Play mode
      if (effMode === 'pass_and_play' && profile.preferences.autoFlipPassAndPlay && !profile.preferences.facePlayers && !chess.isGameOver()) {
        setOrientation(chess.turn());
      }

      // Immediately update compact #match= URL hash for WhatsApp Rivalry turns
      if (effMode === 'whatsapp_rivalry') {
        const nowTs = Date.now();
        rivalry.setRivalryLastMoveTs(nowTs);
        rivalry.syncWhatsAppHash({
          v: 1,
          id: rivalry.rivalryMatchId,
          pgn: extractCompactMovetext(chess),
          w: rivalry.rivalryWhiteName,
          b: rivalry.rivalryBlackName,
          t: profile.preferences.theme,
          ts: nowTs,
        });
      }

      // Evaluate player move asynchronously inside Web Worker
      setIsEvaluating(true);
      let evaluatedList = provisionalList;
      try {
        const evalRes = await engineClient.evaluateMove(fenBefore, moveUci, fenAfter, uciHistory, true);
        if (gameSessionIdRef.current !== sessionId) return;

        const enriched: EvaluatedMove = {
          ...provisionalMove,
          classification: evalRes.classification,
          evalBeforeCp: evalRes.evalBeforeCp,
          evalAfterCp: evalRes.evalAfterCp,
          mateIn: evalRes.mateIn,
          cpLoss: evalRes.cpLoss,
          accuracy: evalRes.accuracy,
          bestMoveUci: evalRes.bestMoveUci,
          bestMoveSan: evalRes.bestMoveSan,
          explanation: evalRes.explanation,
          pending: false,
          openingName: evalRes.openingName || detectedOpening,
        };

        // In fast games the next move can land before this grade does, and must not be lost
        const withGrade = (list: EvaluatedMove[]) =>
          withBotGrades(list.map((m) => (m.ply === ply && m.fenAfter === fenAfter ? enriched : m)));
        const shown = movesRef.current.length >= ply ? movesRef.current : provisionalList;
        evaluatedList = withGrade(shown);
        setMoves(withGrade);
        if (shown.length > ply) return;

        if (evalRes.openingName) setOpeningName(evalRes.openingName);
        setEvalCp(evalRes.evalAfterCp);
        setMateIn(evalRes.mateIn);

        if (!isFriendMode(effMode)) {
          if (!isCheckmate) audioEngine.playGrade(evalRes.classification);
          setLastMoveVisual(
            buildLastMoveVisual(chess, executed, ++moveNonceRef.current, evalRes.classification),
          );
        }
      } catch {
        // Keep provisional move if worker errored
      } finally {
        if (gameSessionIdRef.current === sessionId) {
          setIsEvaluating(false);
        }
      }

      if (gameSessionIdRef.current !== sessionId) return;

      // Reset Floor 2 Blitz Torch 45s burning fuse after every player move
      if (mode === 'tower' && tower.activeTowerTrial?.perMoveSeconds) {
        tower.setTowerClockMs(tower.activeTowerTrial.perMoveSeconds * 1000);
      }

      // Persist active match offline
      const savePayload: SavedGameState = {
        fen: fenAfter,
        pgn: chess.pgn(),
        mode: effMode,
        botId: effBotId,
        playerColor: effPlayerColor,
        trainingMode: profile.preferences.trainingMode,
        moves: evaluatedList,
        openingName: detectedOpening,
        evalCp: evaluatedList[evaluatedList.length - 1]?.evalAfterCp ?? evalCp,
        mateIn: evaluatedList[evaluatedList.length - 1]?.mateIn ?? mateIn,
        updatedAt: Date.now(),
        towerFloor: effMode === 'tower' ? tower.towerFloor : undefined,
        towerTrialEnabled: effMode === 'tower' ? tower.towerTrialEnabled : undefined,
        towerClockRemainingMs:
          effMode === 'tower'
            ? tower.activeTowerTrial?.perMoveSeconds
              ? tower.activeTowerTrial.perMoveSeconds * 1000
              : tower.towerClockMsRef.current ?? undefined
            : undefined,
        whiteName:
          effMode === 'whatsapp_rivalry' || effMode === 'pass_and_play'
            ? rivalry.rivalryWhiteName
            : undefined,
        blackName:
          effMode === 'whatsapp_rivalry' || effMode === 'pass_and_play'
            ? rivalry.rivalryBlackName
            : undefined,
        rivalryMatchId: effMode === 'whatsapp_rivalry' ? rivalry.rivalryMatchId : undefined,
        rivalryLastMoveTs: effMode === 'whatsapp_rivalry' ? Date.now() : undefined,
        ironmanTouchMove: Boolean(
          ironmanEligibleRef.current && profile.preferences.touchMoveIronman,
        ),
        rewindUsed: rewindUsedRef.current,
        grandPrixRound: activeGrandPrixRoundRef.current,
        ...clock.forSave(evaluatedList.length),
      };
      if (effMode !== 'live' && !keepsOtherSave(effMode)) {
        saveActiveGame(savePayload).catch(() => {});
        setSavedGame(savePayload);
      }

      // Check game end (allow 1.4s slow-motion checkmate finisher or draw twilight to breathe)
      if (chess.isGameOver()) {
        const reducedMotion =
          typeof window !== 'undefined' &&
          Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
        const delayMs = getGameEndDelayMs(isCheckmate, isDraw, reducedMotion);
        scheduleGameEnd(() => {
          if (gameSessionIdRef.current === sessionId) finalizeGame(evaluatedList);
        }, delayMs);
        return;
      }

      // If vs Bot / Tower Guardian and it is now Bot's turn, request Bot move
      if ((effMode === 'bot' || effMode === 'tower') && chess.turn() !== effPlayerColor) {
        triggerBotTurn(sessionId, evaluatedList, {
          mode: effMode,
          botId: effBotId,
          playerColor: effPlayerColor,
        });
      }
    },
    [
      openingName,
      evalCp,
      mateIn,
      mode,
      botId,
      tower.activeTowerSpec.botId,
      tower.activeTowerTrial,
      tower.towerFloor,
      tower.towerTrialEnabled,
      tower.towerClockMsRef,
      tower.setTowerClockMs,
      playerColor,
      profile.preferences.autoFlipPassAndPlay,
      profile.preferences.facePlayers,
      profile.preferences.trainingMode,
      profile.preferences.touchMoveIronman,
      profile.preferences.theme,
      rivalry.rivalryMatchId,
      rivalry.rivalryWhiteName,
      rivalry.rivalryBlackName,
      rivalry.setRivalryLastMoveTs,
      rivalry.syncWhatsAppHash,
      clearPremoveState,
      clock.forSave,
      detectAndTriggerMotif,
      finalizeGame,
      live.gameRef,
      triggerBotTurn,
      withBotGrades,
      keepsOtherSave,
    ],
  );

  return { executePlayerMove };
}
