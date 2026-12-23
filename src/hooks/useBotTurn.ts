import type { Chess, Color, PieceSymbol, Square } from 'chess.js';
import { type Dispatch, type RefObject, type SetStateAction, useCallback } from 'react';
import { botThinkMs } from '../chess/botPolicy';
import { getBotById } from '../chess/bots';
import { validateQueuedPremove } from '../chess/competitiveRules';
import { engineClient } from '../chess/engineClient';
import { identifyOpening } from '../chess/openings';
import {
  buildLastMoveVisual,
  getGameEndDelayMs,
  getGradeHoldMs,
  getPlayedSfxKind,
  readPlayedMove,
} from '../chess/specialMoves';
import { getCustomStart } from '../chess/startPositions';
import type {
  EvaluatedMove,
  GameMode,
  LastMoveVisual,
  PlayerProfile,
  PremoveSpec,
  SavedGameState,
} from '../chess/types';
import { audioEngine } from '../services/audio';
import { saveActiveGame } from '../services/storage';
import type { useGameClock } from './useGameClock';
import type { usePremove } from './usePremove';
import type { useTowerMode } from './useTowerMode';
import type { FinishGame, PlayMove } from './matchTypes';

interface BotTurnDeps {
  mode: GameMode;
  tower: ReturnType<typeof useTowerMode>;
  botId: string;
  playerColor: Color;
  chessRef: RefObject<Chess>;
  setIsBotThinking: Dispatch<SetStateAction<boolean>>;
  gameSessionIdRef: RefObject<number>;
  clock: ReturnType<typeof useGameClock>;
  queuedPremoveRef: RefObject<PremoveSpec | null>;
  openingName: string;
  setOpeningName: Dispatch<SetStateAction<string>>;
  evalCp: number;
  setMoves: Dispatch<SetStateAction<EvaluatedMove[]>>;
  setFen: Dispatch<SetStateAction<string>>;
  setEvalCp: Dispatch<SetStateAction<number>>;
  setMateIn: Dispatch<SetStateAction<number | null>>;
  moveNonceRef: RefObject<number>;
  setLastMoveVisual: Dispatch<SetStateAction<LastMoveVisual | null>>;
  pendingBotGradeRef: RefObject<Promise<void> | null>;
  botGradesRef: RefObject<Map<string, Partial<EvaluatedMove>>>;
  detectAndTriggerMotif: (fenBefore: string, moveUci: string, fenAfter: string, sessionId: number) => void;
  profile: PlayerProfile;
  ironmanEligibleRef: RefObject<boolean>;
  rewindUsedRef: RefObject<boolean>;
  activeGrandPrixRoundRef: RefObject<number | null>;
  setSavedGame: Dispatch<SetStateAction<SavedGameState | null>>;
  clearPremoveState: () => void;
  scheduleGameEnd: (run: () => void, delayMs: number) => void;
  finalizeGame: FinishGame;
  instantPremovesRef: RefObject<boolean>;
  executePlayerMoveRef: RefObject<PlayMove>;
  premove: ReturnType<typeof usePremove>;
}

/** Asks the engine for the bot's move, plays it, and then a premove if there is one. */
export function useBotTurn({
  mode,
  tower,
  botId,
  playerColor,
  chessRef,
  setIsBotThinking,
  gameSessionIdRef,
  clock,
  queuedPremoveRef,
  openingName,
  setOpeningName,
  evalCp,
  setMoves,
  setFen,
  setEvalCp,
  setMateIn,
  moveNonceRef,
  setLastMoveVisual,
  pendingBotGradeRef,
  botGradesRef,
  detectAndTriggerMotif,
  profile,
  ironmanEligibleRef,
  rewindUsedRef,
  activeGrandPrixRoundRef,
  setSavedGame,
  clearPremoveState,
  scheduleGameEnd,
  finalizeGame,
  instantPremovesRef,
  executePlayerMoveRef,
  premove,
}: BotTurnDeps) {
  // Trigger Bot Move inside Web Worker
  const triggerBotTurn = useCallback(
    async (
      sessionId: number,
      currentMoves: EvaluatedMove[],
      overrides?: { mode?: GameMode; botId?: string; playerColor?: Color },
    ) => {
      const effMode = overrides?.mode ?? mode;
      const effBotId =
        overrides?.botId ?? (effMode === 'tower' ? tower.activeTowerSpec.botId : botId);
      const effPlayerColor = overrides?.playerColor ?? playerColor;
      const effBot = getBotById(effBotId);

      const chess = chessRef.current;
      if (chess.isGameOver()) return;
      if ((effMode !== 'bot' && effMode !== 'tower') || chess.turn() === effPlayerColor) return;

      setIsBotThinking(true);
      const thinkStart = performance.now();

      try {
        const fenBefore = chess.fen();
        const res = await engineClient.getBotMove(
          fenBefore,
          effBotId,
          currentMoves.map((m) => m.uci),
        );
        if (gameSessionIdRef.current !== sessionId) return;
        if (!res.uci) {
          setIsBotThinking(false);
          return;
        }

        // Leave the player's grade on screen long enough to enjoy (or regret) before replying.
        // A queued premove means they want speed, so the wait is skipped.
        const holdMs = getGradeHoldMs(currentMoves[currentMoves.length - 1]?.classification);
        const clockMs = effMode === 'bot' && clock.hasClock ? botThinkMs(clock.getMs(chess.turn()), currentMoves.length) : 0;
        while (
          performance.now() - thinkStart < (queuedPremoveRef.current ? 380 : Math.max(holdMs, clockMs)) &&
          gameSessionIdRef.current === sessionId
        ) {
          await new Promise((r) => setTimeout(r, 40));
        }
        if (gameSessionIdRef.current !== sessionId) return;

        const from = res.uci.slice(0, 2) as Square;
        const to = res.uci.slice(2, 4) as Square;
        const promotion = res.uci.length > 4 ? (res.uci[4] as PieceSymbol) : undefined;
        const executed = chess.move({ from, to, promotion });
        if (!executed) {
          setIsBotThinking(false);
          return;
        }

        const fenAfter = chess.fen();
        const ply = currentMoves.length + 1;
        const custom = Boolean(getCustomStart(currentMoves));
        const uciList = custom ? [] : [...currentMoves.map((m) => m.uci), res.uci];
        const detectedOpening = custom
          ? ''
          : res.openingName || identifyOpening(fenAfter, uciList) || openingName;
        if (detectedOpening) setOpeningName(detectedOpening);

        const played = readPlayedMove(chess, executed);
        const { isCheckmate, isDraw } = played;

        // Play signature procedural audio for bot move
        audioEngine.playMoveKind(
          getPlayedSfxKind(played),
          executed.piece,
        );

        const botEvalMove: EvaluatedMove = {
          ply,
          ...played,
          uci: res.uci,
          fenBefore,
          fenAfter,
          classification: res.isBook ? 'book' : 'best',
          evalBeforeCp: evalCp,
          evalAfterCp: res.evalCp,
          mateIn: res.mateIn,
          cpLoss: 0,
          accuracy: 100,
          bestMoveUci: res.uci,
          bestMoveSan: executed.san,
          explanation: res.isBook
            ? detectedOpening
              ? `${effBot.name} plays a known opening move (${detectedOpening}).`
              : `${effBot.name} plays a known opening move.`
            : `${effBot.name} plays ${executed.san}.`,
          pending: !res.isBook,
          openingName: detectedOpening,
        };

        const nextMoves = [...currentMoves, botEvalMove];
        setMoves(nextMoves);
        setFen(fenAfter);
        setEvalCp(res.evalCp);
        setMateIn(res.mateIn);
        const botVisualNonce = ++moveNonceRef.current;
        setLastMoveVisual(
          buildLastMoveVisual(chess, executed, botVisualNonce, res.isBook ? 'book' : undefined),
        );
        if (!res.isBook) {
          pendingBotGradeRef.current = engineClient
            .evaluateMove(fenBefore, res.uci, fenAfter, uciList)
            .then((graded) => {
              if (gameSessionIdRef.current !== sessionId) return;
              const patch: Partial<EvaluatedMove> = { ...graded, pending: false };
              botGradesRef.current.set(`${ply}|${fenAfter}`, patch);
              setMoves((prev) =>
                prev.map((m) => (m.ply === ply && m.fenAfter === fenAfter ? { ...m, ...patch } : m)),
              );
              const gradedNonce = ++moveNonceRef.current;
              setLastMoveVisual((prev) =>
                prev?.nonce === botVisualNonce
                  ? { ...prev, classification: graded.classification, nonce: gradedNonce }
                  : prev,
              );
            })
            .catch(() => {});
        }
        detectAndTriggerMotif(fenBefore, res.uci, fenAfter, sessionId);
        setIsBotThinking(false);

        // Save unfinished game offline
        const savePayload: SavedGameState = {
          fen: fenAfter,
          pgn: chess.pgn(),
          mode: effMode,
          botId: effBotId,
          playerColor: effPlayerColor,
          trainingMode: profile.preferences.trainingMode,
          moves: nextMoves,
          openingName: detectedOpening,
          evalCp: res.evalCp,
          mateIn: res.mateIn,
          updatedAt: Date.now(),
          towerFloor: effMode === 'tower' ? tower.towerFloor : undefined,
          towerTrialEnabled: effMode === 'tower' ? tower.towerTrialEnabled : undefined,
          towerClockRemainingMs:
            effMode === 'tower' ? tower.towerClockMsRef.current ?? undefined : undefined,
          ironmanTouchMove: Boolean(
            ironmanEligibleRef.current && profile.preferences.touchMoveIronman,
          ),
          rewindUsed: rewindUsedRef.current,
          grandPrixRound: activeGrandPrixRoundRef.current,
          ...clock.forSave(nextMoves.length),
        };
        saveActiveGame(savePayload).catch(() => {});
        setSavedGame(savePayload);

        if (chess.isGameOver()) {
          clearPremoveState();
          const reducedMotion =
            typeof window !== 'undefined' &&
            Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
          const delayMs = getGameEndDelayMs(isCheckmate, isDraw, reducedMotion);
          scheduleGameEnd(() => {
            if (gameSessionIdRef.current === sessionId) finalizeGame(nextMoves);
          }, delayMs);
          return;
        }

        // Instant Premove: the instant the bot's move lands, fire queued premove if legal or cancel cleanly
        const pendingPm = queuedPremoveRef.current;
        if (pendingPm && instantPremovesRef.current) {
          const validated = validateQueuedPremove(chess, pendingPm);
          clearPremoveState();
          if (validated.legal) {
            setTimeout(() => {
              if (gameSessionIdRef.current !== sessionId) return;
              const stillValid = validateQueuedPremove(chessRef.current, pendingPm);
              if (!stillValid.legal) return;
              executePlayerMoveRef.current(
                stillValid.from,
                stillValid.to,
                stillValid.promotion,
                {
                  isPremove: true,
                  baseMoves: nextMoves,
                  modeOverride: effMode,
                  botIdOverride: effBotId,
                  playerColorOverride: effPlayerColor,
                },
              );
            }, 80);
          }
        } else if (premove.originRef.current || pendingPm) {
          clearPremoveState();
        }
      } catch {
        setIsBotThinking(false);
      }
    },
    [
      mode,
      playerColor,
      botId,
      tower.activeTowerSpec.botId,
      tower.towerFloor,
      tower.towerTrialEnabled,
      tower.towerClockMsRef,
      openingName,
      evalCp,
      profile.preferences.trainingMode,
      profile.preferences.touchMoveIronman,
      clearPremoveState,
      clock.forSave,
      clock.hasClock,
      clock.getMs,
      detectAndTriggerMotif,
      finalizeGame,
    ],
  );

  return { triggerBotTurn };
}
