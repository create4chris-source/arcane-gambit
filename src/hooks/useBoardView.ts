import { type Chess, type Color, DEFAULT_POSITION, type Square } from 'chess.js';
import { type Dispatch, type RefObject, type SetStateAction, useEffect, useMemo } from 'react';
import { computeMaterialState } from '../chess/material';
import { computeThreatRadar } from '../chess/radar';
import { showPlayedMove } from '../chess/specialMoves';
import { computeFogOfWarVisibility, concealMoveInFog } from '../chess/tower';
import type { EvaluatedMove, LastMoveVisual, MatchSummary, TacticalMotif } from '../chess/types';
import type { SafetyWarning } from '../components/SafetyPrompt';
import type { useDojoSession } from './useDojoSession';
import type { useGrimoireSession } from './useGrimoireSession';
import type { useHighlightReel } from './useHighlightReel';
import type { AppScreenState, usePuzzleSession } from './usePuzzleSession';
import type { useTowerMode } from './useTowerMode';

interface BoardViewDeps {
  peekPly: number | null;
  screen: AppScreenState;
  reviewSummary: MatchSummary | null;
  moves: EvaluatedMove[];
  setPeekPly: Dispatch<SetStateAction<number | null>>;
  highlightReel: ReturnType<typeof useHighlightReel>;
  replayPly: number;
  fen: string;
  tower: ReturnType<typeof useTowerMode>;
  playerColor: Color;
  puzzle: ReturnType<typeof usePuzzleSession>;
  activeTacticalMotif: TacticalMotif | null;
  isBotThinking: boolean;
  dojo: ReturnType<typeof useDojoSession>;
  grimoire: ReturnType<typeof useGrimoireSession>;
  selectedSquare: Square | null;
  chessRef: RefObject<Chess>;
  openingName: string;
  safetyWarning: (SafetyWarning & { arrow: { from: Square; to: Square } | null }) | null;
  suggestionsOn: boolean;
  suggestion: { fen: string; from: Square; to: Square } | null;
  showBestMoveArrow: boolean;
  engineHelpSealed: boolean;
  lastMoveVisual: LastMoveVisual | null;
}

/** What the boards show right now: the position, threats, fog, legal squares, arrow and last move. */
export function useBoardView({
  peekPly,
  screen,
  reviewSummary,
  moves,
  setPeekPly,
  highlightReel,
  replayPly,
  fen,
  tower,
  playerColor,
  puzzle,
  activeTacticalMotif,
  isBotThinking,
  dojo,
  grimoire,
  selectedSquare,
  chessRef,
  openingName,
  safetyWarning,
  suggestionsOn,
  suggestion,
  showBestMoveArrow,
  engineHelpSealed,
  lastMoveVisual,
}: BoardViewDeps) {
  const peekedMove = useMemo(() => {
    if (peekPly === null || screen !== 'playing' || reviewSummary || peekPly >= moves.length) return null;
    const move = peekPly > 0 ? moves[peekPly - 1] : null;
    return { fen: move ? move.fenAfter : moves[0].fenBefore, move };
  }, [peekPly, screen, reviewSummary, moves]);
  useEffect(() => setPeekPly(null), [moves.length, screen]);

  // Compute displayed FEN (Highlight Reel, Post-Game Review scrubber, or live match)
  const displayedFen = useMemo(() => {
    if (highlightReel.isPlaying && highlightReel.activeFen) {
      return highlightReel.activeFen;
    }
    if (reviewSummary) {
      if (replayPly === 0) return reviewSummary.moves[0]?.fenBefore ?? DEFAULT_POSITION;
      const target = reviewSummary.moves[replayPly - 1];
      return target ? target.fenAfter : fen;
    }
    if (peekedMove) return peekedMove.fen;
    return fen;
  }, [highlightReel.isPlaying, highlightReel.activeFen, reviewSummary, replayPly, peekedMove, fen]);

  // Tactical Threat Radar, Floor 5 Fog of War visibility, & live captured material derived purely from displayed FEN
  const allThreats = useMemo(() => computeThreatRadar(displayedFen), [displayedFen]);
  const startFen = moves.length > 0 ? moves[0].fenBefore : fen;
  const material = useMemo(() => computeMaterialState(displayedFen, startFen), [displayedFen, startFen]);
  const fogState = useMemo(() => {
    if (!tower.trialEnablesFogOfWar || screen !== 'playing' || reviewSummary) return null;
    return computeFogOfWarVisibility(displayedFen, playerColor);
  }, [tower.trialEnablesFogOfWar, screen, reviewSummary, displayedFen, playerColor]);
  // Nothing on screen may point at an enemy piece that is still hidden in the mist
  const isRushing = screen === 'puzzle' && Boolean(puzzle.rush);
  const threats = useMemo(() => {
    if (isRushing) return { ...allThreats, hangingSquares: [], attackedValuableSquares: [] };
    if (!fogState) return allThreats;
    const seen = (sq: Square) => fogState.visibleSquares.has(sq);
    return {
      ...allThreats,
      hangingSquares: allThreats.hangingSquares.filter(seen),
      attackedValuableSquares: allThreats.attackedValuableSquares.filter(seen),
      checkedKingSquare:
        allThreats.checkedKingSquare && seen(allThreats.checkedKingSquare)
          ? allThreats.checkedKingSquare
          : null,
    };
  }, [allThreats, fogState, isRushing]);
  const shownMotif =
    fogState &&
    activeTacticalMotif &&
    ![activeTacticalMotif.attackerSquare, ...activeTacticalMotif.targetSquares].every((sq) =>
      fogState.visibleSquares.has(sq),
    )
      ? null
      : activeTacticalMotif;

  // Legal targets for currently selected square
  const { legalTargetSquares, captureTargetSquares } = useMemo(() => {
    const canInteractPlaying = screen === 'playing' && !reviewSummary && !isBotThinking;
    const canInteractPuzzle =
      screen === 'puzzle' && !puzzle.isPuzzleReplying && puzzle.puzzleFeedback !== 'solved';
    const canInteractDojo =
      screen === 'dojo' && !dojo.isDojoThinking && dojo.dojoStatus === 'playing';
    const canInteractGrimoire =
      screen === 'grimoire' && !grimoire.isOpponentMoving && grimoire.status === 'playing';
    if (
      !selectedSquare ||
      (!canInteractPlaying && !canInteractPuzzle && !canInteractDojo && !canInteractGrimoire)
    ) {
      return { legalTargetSquares: [] as Square[], captureTargetSquares: [] as Square[] };
    }
    const legal = chessRef.current.moves({ square: selectedSquare, verbose: true });
    const targets: Square[] = [];
    const captures: Square[] = [];
    for (const m of legal) {
      targets.push(m.to);
      if (m.captured || m.flags.includes('e')) captures.push(m.to);
    }
    return { legalTargetSquares: targets, captureTargetSquares: captures };
  }, [
    selectedSquare,
    fen,
    reviewSummary,
    screen,
    isBotThinking,
    puzzle.isPuzzleReplying,
    puzzle.puzzleFeedback,
    dojo.isDojoThinking,
    dojo.dojoStatus,
    grimoire.isOpponentMoving,
    grimoire.status,
  ]);

  const latestMove = useMemo(() => {
    if (reviewSummary) {
      return replayPly > 0 ? reviewSummary.moves[replayPly - 1] ?? null : null;
    }
    return moves.length > 0 ? moves[moves.length - 1] : null;
  }, [reviewSummary, replayPly, moves]);
  const coachMove = useMemo(
    () => (fogState && latestMove ? concealMoveInFog(latestMove, playerColor) : latestMove),
    [fogState, latestMove, playerColor],
  );
  const shownOpeningName = fogState ? '' : openingName;

  // Best Move / Puzzle Hint Stage-2 / Trap Grimoire Learn Stage translucent arrow (from -> to)
  const bestMoveArrow = useMemo(() => {
    if (highlightReel.isPlaying || peekedMove) {
      return null;
    }
    if (screen === 'grimoire') {
      return grimoire.grimoireArrow;
    }
    if (screen === 'dojo') {
      return dojo.dojoHint;
    }
    if (screen === 'puzzle') {
      if (
        puzzle.puzzleHintLevel >= 2 &&
        puzzle.activePuzzle &&
        puzzle.puzzleFeedback !== 'solved' &&
        !puzzle.isPuzzleReplying
      ) {
        const expected = puzzle.activePuzzle.solutionUci[puzzle.puzzleStepIndex];
        if (expected && expected.length >= 4) {
          return {
            from: expected.slice(0, 2) as Square,
            to: expected.slice(2, 4) as Square,
          };
        }
      }
      return null;
    }

    if (safetyWarning) return safetyWarning.arrow;
    if (suggestionsOn && suggestion?.fen === fen) return suggestion;

    if (
      !showBestMoveArrow ||
      engineHelpSealed ||
      !coachMove?.bestMoveUci ||
      coachMove.bestMoveUci.length < 4
    ) {
      return null;
    }
    return {
      from: coachMove.bestMoveUci.slice(0, 2) as Square,
      to: coachMove.bestMoveUci.slice(2, 4) as Square,
    };
  }, [
    highlightReel.isPlaying,
    peekedMove,
    screen,
    grimoire.grimoireArrow,
    dojo.dojoHint,
    puzzle.puzzleHintLevel,
    puzzle.activePuzzle,
    puzzle.puzzleFeedback,
    puzzle.isPuzzleReplying,
    puzzle.puzzleStepIndex,
    showBestMoveArrow,
    safetyWarning,
    engineHelpSealed,
    coachMove,
    suggestionsOn,
    suggestion,
    fen,
  ]);

  // Displayed LastMoveVisual (supports Highlight Reel and review scrubber too)
  const displayedLastMove = useMemo<LastMoveVisual | null>(() => {
    if (highlightReel.isPlaying) {
      return highlightReel.activeLastMove;
    }
    if (reviewSummary) {
      if (!latestMove) return null;
      return showPlayedMove(latestMove, replayPly);
    }
    if (peekedMove) {
      const { move } = peekedMove;
      return move ? { from: move.from, to: move.to, color: move.color, piece: move.piece, nonce: -move.ply } : null;
    }
    return lastMoveVisual;
  }, [
    peekedMove,
    highlightReel.isPlaying,
    highlightReel.activeLastMove,
    reviewSummary,
    latestMove,
    replayPly,
    lastMoveVisual,
  ]);

  return { displayedFen, displayedLastMove, legalTargetSquares, peekedMove, latestMove, fogState, material, shownMotif, coachMove, shownOpeningName, captureTargetSquares, threats, bestMoveArrow };
}
