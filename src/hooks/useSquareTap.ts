import type { Chess, Color, Square } from 'chess.js';
import { type Dispatch, type RefObject, type SetStateAction, useCallback } from 'react';
import { isPremoveSupportedMode, isPromotion, resolveTouchMoveTap } from '../chess/competitiveRules';
import type { EvaluatedMove, GameMode, MatchSummary, PlayerProfile } from '../chess/types';
import { audioEngine } from '../services/audio';
import type { useDojoSession } from './useDojoSession';
import type { useGrimoireSession } from './useGrimoireSession';
import type { usePremove } from './usePremove';
import type { AppScreenState, usePuzzleSession } from './usePuzzleSession';
import type { PlayMove } from './matchTypes';

interface SquareTapDeps {
  chessRef: RefObject<Chess>;
  selectedSquare: Square | null;
  legalTargetSquares: Square[];
  setPendingPromotion: Dispatch<SetStateAction<{ from: Square; to: Square } | null>>;
  setSelectedSquare: Dispatch<SetStateAction<Square | null>>;
  peekedMove: { fen: string; move: EvaluatedMove | null } | null;
  setPeekPly: Dispatch<SetStateAction<number | null>>;
  screen: AppScreenState;
  puzzle: ReturnType<typeof usePuzzleSession>;
  dojo: ReturnType<typeof useDojoSession>;
  grimoire: ReturnType<typeof useGrimoireSession>;
  reviewSummary: MatchSummary | null;
  mode: GameMode;
  isBotThinking: boolean;
  playerColor: Color;
  profile: PlayerProfile;
  premove: ReturnType<typeof usePremove>;
  touchMoveLockedSquare: Square | null;
  setTouchMoveLockedSquare: Dispatch<SetStateAction<Square | null>>;
  executePlayerMove: PlayMove;
  clearPremoveState: () => void;
}

/** What a tap on a square does on every screen with a board. */
export function useSquareTap({
  chessRef,
  selectedSquare,
  legalTargetSquares,
  setPendingPromotion,
  setSelectedSquare,
  peekedMove,
  setPeekPly,
  screen,
  puzzle,
  dojo,
  grimoire,
  reviewSummary,
  mode,
  isBotThinking,
  playerColor,
  profile,
  premove,
  touchMoveLockedSquare,
  setTouchMoveLockedSquare,
  executePlayerMove,
  clearPremoveState,
}: SquareTapDeps) {
  /** The first tap picks a piece, the second one moves it. The same for puzzles, endings and lessons. */
  const tapToMove = useCallback(
    (sq: Square, play: (from: Square, to: Square) => void, onPick?: () => void) => {
      const chess = chessRef.current;
      if (selectedSquare && legalTargetSquares.includes(sq)) {
        if (isPromotion(chess, selectedSquare, sq)) setPendingPromotion({ from: selectedSquare, to: sq });
        else play(selectedSquare, sq);
        return;
      }
      if (chess.get(sq)?.color !== chess.turn()) {
        setSelectedSquare(null);
        return;
      }
      onPick?.();
      if (selectedSquare === sq) {
        setSelectedSquare(null);
      } else {
        audioEngine.playUiClick();
        setSelectedSquare(sq);
      }
    },
    [selectedSquare, legalTargetSquares],
  );

  // Handle square tap/click on either 3D or 2D board
  const handleSquareClick = useCallback(
    (sq: Square) => {
      if (peekedMove) {
        setPeekPly(null); // back to the game first
        return;
      }
      if (screen === 'puzzle') {
        if (!puzzle.activePuzzle || puzzle.isPuzzleReplying || puzzle.puzzleFeedback === 'solved') {
          return;
        }
        tapToMove(sq, puzzle.executePuzzleAttempt, () => puzzle.puzzleFeedback === 'wrong' && puzzle.clearWrongPuzzleFeedback());
        return;
      }

      if (screen === 'dojo') {
        if (!dojo.activeDrill || dojo.isDojoThinking || dojo.dojoStatus !== 'playing') {
          return;
        }
        if (chessRef.current.turn() !== dojo.activeDrill.playerColor) return;
        tapToMove(sq, dojo.executeDojoPlayerMove);
        return;
      }

      if (screen === 'grimoire') {
        if (!grimoire.activeTrap || grimoire.isOpponentMoving || grimoire.status !== 'playing') {
          return;
        }
        if (chessRef.current.turn() !== grimoire.activeTrap.playsAs) return;
        tapToMove(sq, grimoire.executeGrimoireMove, () => grimoire.lastFeedback === 'wrong' && grimoire.clearWrongFeedback());
        return;
      }

      if (screen !== 'playing' || reviewSummary) return;
      const chess = chessRef.current;
      if (chess.isGameOver()) return;

      // Instant Premoves: queue or cancel 1 premove while the bot is thinking in Bot Academy & Tower
      const waitingForBot =
        isPremoveSupportedMode(mode) && (isBotThinking || chess.turn() !== playerColor);
      if (waitingForBot) {
        if (!profile.preferences.instantPremoves) return;
        if (premove.tap(chess, playerColor, sq)) audioEngine.playUiClick();
        return;
      }

      if ((mode === 'whatsapp_rivalry' || mode === 'live') && chess.turn() !== playerColor) {
        return;
      }

      // Touch-Move Ironman: touching any movable piece locks it for the turn (no switching pieces)
      if (profile.preferences.touchMoveIronman) {
        const tm = resolveTouchMoveTap(chess, touchMoveLockedSquare, sq, true);
        if (tm.kind === 'lock') {
          audioEngine.playTouchMoveLock(false);
          setTouchMoveLockedSquare(tm.lockedSquare);
          setSelectedSquare(tm.lockedSquare);
          return;
        }
        if (tm.kind === 'move') {
          if (tm.needsPromotion) {
            if (profile.preferences.autoQueen) executePlayerMove(tm.from, tm.to, 'q');
            else setPendingPromotion({ from: tm.from, to: tm.to });
            return;
          }
          executePlayerMove(tm.from, tm.to);
          return;
        }
        if (tm.kind === 'blocked') {
          audioEngine.playTouchMoveLock(true);
          setSelectedSquare(tm.lockedSquare);
          return;
        }
        return;
      }

      // If clicking a legal target for the already-selected piece, make the move
      if (selectedSquare && legalTargetSquares.includes(sq)) {
        if (isPromotion(chess, selectedSquare, sq)) {
          if (profile.preferences.autoQueen) executePlayerMove(selectedSquare, sq, 'q');
          else setPendingPromotion({ from: selectedSquare, to: sq });
          return;
        }
        executePlayerMove(selectedSquare, sq);
        return;
      }

      // Select piece of the side to move
      const clickedPiece = chess.get(sq);
      if (clickedPiece && clickedPiece.color === chess.turn()) {
        if (selectedSquare === sq) {
          setSelectedSquare(null);
        } else {
          audioEngine.playUiClick();
          setSelectedSquare(sq);
        }
      } else {
        setSelectedSquare(null);
      }
    },
    [
      screen,
      puzzle.activePuzzle,
      puzzle.isPuzzleReplying,
      puzzle.puzzleFeedback,
      puzzle.executePuzzleAttempt,
      puzzle.clearWrongPuzzleFeedback,
      dojo.activeDrill,
      dojo.isDojoThinking,
      dojo.dojoStatus,
      dojo.executeDojoPlayerMove,
      grimoire.activeTrap,
      grimoire.isOpponentMoving,
      grimoire.status,
      grimoire.lastFeedback,
      grimoire.executeGrimoireMove,
      grimoire.clearWrongFeedback,
      reviewSummary,
      isBotThinking,
      mode,
      playerColor,
      profile.preferences.instantPremoves,
      profile.preferences.touchMoveIronman,
      profile.preferences.autoQueen,
      touchMoveLockedSquare,
      tapToMove,
      selectedSquare,
      legalTargetSquares,
      clearPremoveState,
      executePlayerMove,
    ],
  );

  return { handleSquareClick };
}
