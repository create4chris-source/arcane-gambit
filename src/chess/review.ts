import type { Color } from 'chess.js';
import type { EvaluatedMove, MatchSummary, MoveClassification } from './types';

export interface TurningPoint {
  ply: number;
  moveNumber: number;
  color: Color;
  san: string;
  classification: MoveClassification;
  evalSwingCp: number;
  explanation: string;
}

export interface ReviewAnalytics {
  whiteAccuracy: number;
  blackAccuracy: number;
  /** Graded moves per side. With none, the accuracy means nothing. */
  whiteMoves: number;
  blackMoves: number;
  whiteCounts: Record<MoveClassification, number>;
  blackCounts: Record<MoveClassification, number>;
  turningPoints: TurningPoint[];
}

function emptyCounts(): Record<MoveClassification, number> {
  return {
    brilliant: 0,
    great: 0,
    best: 0,
    excellent: 0,
    good: 0,
    book: 0,
    inaccuracy: 0,
    mistake: 0,
    blunder: 0,
  };
}

/**
 * How strictly a game is scored. A plain average of the moves reads about 16 points too high, because
 * a long run of easy moves hides the blunders. This power was chosen on 60 real games so the result
 * matches the accuracy Chess.com gave the same players, then checked on 60 others in accuracy.test.ts.
 */
const GAME_ACCURACY_POWER = 2.4;

/** Turns the average of a player's move scores (0–100) into the accuracy of the game. */
export function gameAccuracy(averageMoveScore: number): number {
  return Math.round(100 * Math.pow(Math.max(0, Math.min(100, averageMoveScore)) / 100, GAME_ACCURACY_POWER));
}

/** The accuracy of the player's own moves, or null while most of them still wait for a grade. */
export function getOwnAccuracy(match: MatchSummary): number | null {
  const own = match.moves.filter((m) => m.color === match.playerColor);
  if (own.length > 0 && own.filter((m) => m.pending).length * 2 >= own.length) return null;
  return match.playerColor === 'w' ? match.whiteAccuracy : match.blackAccuracy;
}

/** Saved games keep the grade of every move, so their accuracy can follow the current scoring. */
export function withCurrentAccuracy(match: MatchSummary): MatchSummary {
  if (!Array.isArray(match.moves)) return match;
  const analytics = computeReviewAnalytics(match.moves);
  return {
    ...match,
    whiteAccuracy: analytics.whiteMoves > 0 ? analytics.whiteAccuracy : match.whiteAccuracy,
    blackAccuracy: analytics.blackMoves > 0 ? analytics.blackAccuracy : match.blackAccuracy,
  };
}

export function computeReviewAnalytics(moves: EvaluatedMove[]): ReviewAnalytics {
  const whiteCounts = emptyCounts();
  const blackCounts = emptyCounts();
  let wSum = 0;
  let wN = 0;
  let bSum = 0;
  let bN = 0;

  const candidates: TurningPoint[] = [];

  for (const m of moves) {
    if (m.pending) continue; // never let an ungraded move influence accuracy
    if (m.color === 'w') {
      whiteCounts[m.classification]++;
      wSum += m.accuracy;
      wN++;
    } else {
      blackCounts[m.classification]++;
      bSum += m.accuracy;
      bN++;
    }

    const swing = Math.abs(m.evalAfterCp - m.evalBeforeCp);
    const isNotable =
      m.classification === 'brilliant' ||
      m.classification === 'great' ||
      m.classification === 'blunder' ||
      m.classification === 'mistake' ||
      m.isCheckmate ||
      // A big change after a good move only means the other side had already gone wrong
      (swing >= 180 && m.classification === 'inaccuracy');

    if (isNotable) {
      candidates.push({
        ply: m.ply,
        moveNumber: Math.ceil(m.ply / 2),
        color: m.color,
        san: m.san,
        classification: m.classification,
        evalSwingCp: swing,
        explanation: m.explanation,
      });
    }
  }

  // Prioritize brilliancies, checkmate, and largest swings
  candidates.sort((a, b) => {
    const scoreA =
      (a.classification === 'brilliant' ? 2000 : 0) +
      (a.classification === 'great' ? 900 : 0) +
      (a.classification === 'blunder' ? 1200 : 0) +
      Math.min(a.evalSwingCp, 1500);
    const scoreB =
      (b.classification === 'brilliant' ? 2000 : 0) +
      (b.classification === 'great' ? 900 : 0) +
      (b.classification === 'blunder' ? 1200 : 0) +
      Math.min(b.evalSwingCp, 1500);
    return scoreB - scoreA;
  });

  return {
    whiteAccuracy: wN > 0 ? gameAccuracy(wSum / wN) : 100,
    blackAccuracy: bN > 0 ? gameAccuracy(bSum / bN) : 100,
    whiteMoves: wN,
    blackMoves: bN,
    whiteCounts,
    blackCounts,
    turningPoints: candidates.slice(0, 5).sort((a, b) => a.ply - b.ply),
  };
}

/** The rating is a guess at first, so it moves in big steps for this many games. */
export const SETTLING_GAMES = 10;

/**
 * Standard Elo update for player vs Bot match.
 */
export function calculateNewElo(
  playerElo: number,
  opponentElo: number,
  result: 'win' | 'loss' | 'draw',
  gamesPlayed = SETTLING_GAMES,
): { newElo: number; delta: number } {
  const k = gamesPlayed < SETTLING_GAMES ? 80 : 32;
  const expected = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
  const actual = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0;
  const delta = Math.round(k * (actual - expected));
  const newElo = Math.max(200, playerElo + delta);
  return { newElo, delta: newElo - playerElo };
}

/**
 * Format centipawn / mate evaluation cleanly for EvalBar & Coach Pill.
 */
export function formatEvalLabel(cp: number, mateIn: number | null): string {
  if (mateIn !== null && mateIn !== undefined) {
    return `${mateIn > 0 ? '+' : '-'}M${Math.abs(mateIn)}`;
  }
  const pawns = cp / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
}

/**
 * Convert centipawn/mate evaluation to White's bar fill percentage (4%..96% or 0%/100% on mate).
 */
export function evalToWhitePercent(cp: number, mateIn: number | null): number {
  if (mateIn !== null && mateIn !== undefined) {
    return mateIn > 0 ? 100 : 0;
  }
  // Logistic mapping clamped smoothly between 4% and 96%
  const sigmoid = 1 / (1 + Math.exp(-cp / 320));
  return Math.max(4, Math.min(96, sigmoid * 100));
}

/** How the game went for the player. An imported game keeps its result from White's side. */
export function getOwnResult(summary: Pick<MatchSummary, 'id' | 'playerColor' | 'result'>): MatchSummary['result'] {
  if (!summary.id.startsWith('import_') || summary.playerColor === 'w' || summary.result === 'draw') return summary.result;
  return summary.result === 'win' ? 'loss' : 'win';
}

/** The colour that won, or null for a draw. An imported game keeps its result from White's side. */
export function getWinner(summary: Pick<MatchSummary, 'id' | 'mode' | 'playerColor' | 'result'>): 'w' | 'b' | null {
  if (summary.result === 'draw') return null;
  const fromWhite = summary.id.startsWith('import_') || summary.mode === 'pass_and_play' || summary.mode === 'analysis';
  const side = fromWhite ? 'w' : summary.playerColor;
  return summary.result === 'win' ? side : side === 'w' ? 'b' : 'w';
}

/** Headline for a finished game. Two people on one phone get a winner, not a "Defeat". */
export function getResultTitle(summary: Pick<MatchSummary, 'mode' | 'result'>): string {
  if (summary.result === 'draw') return 'Draw';
  if (summary.mode === 'pass_and_play' || summary.mode === 'analysis') {
    return summary.result === 'win' ? 'White wins' : 'Black wins';
  }
  return summary.result === 'win' ? 'You won' : 'You lost';
}
