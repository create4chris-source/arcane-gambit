import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import type { MoveClassification } from './types';
import { MATE_CP, type EngineLine } from './uciEngine';

/**
 * Move grading.
 *
 * Grades are based on how much winning chance a move gives away, not raw centipawns: dropping a
 * pawn in an equal game matters, dropping one when a queen up does not.
 *
 *   best        the engine's first choice (or an exact tie with it)
 *   excellent   gives away under 2% winning chance
 *   good        2–5%
 *   inaccuracy  5–10%
 *   mistake     10–20%
 *   blunder     20% or more
 *
 * Two grades sit above "best" and must be earned:
 *   great       the only move that holds the position together, and not an obvious recapture
 *   brilliant   a genuine piece sacrifice that the engine confirms is sound
 */

const VALUE: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

const PIECE_NAME: Record<PieceSymbol, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

/** Material (in centipawns) that must really be given up for a move to count as a sacrifice. */
const SACRIFICE_MIN_CP = 150;

export const isMateScore = (cp: number): boolean => Math.abs(cp) > MATE_CP - 1000;

/** Winning chance (0–100) for the side the score belongs to. */
export function winChance(cp: number): number {
  if (isMateScore(cp)) return cp > 0 ? 100 : 0;
  const clamped = Math.max(-1500, Math.min(1500, cp));
  return 100 / (1 + Math.exp(-0.00368208 * clamped));
}

export function accuracyFromLoss(winLoss: number): number {
  const acc = 103.1668 * Math.exp(-0.04354 * Math.max(0, winLoss)) - 3.1669;
  return Math.round(Math.max(0, Math.min(100, acc)));
}

/** Net material the side to move wins by starting a capture sequence on `square` (0 if none pays). */
export function exchangeGain(chess: Chess, square: Square): number {
  const target = chess.get(square);
  if (!target || target.color === chess.turn()) return 0;
  const captures = chess
    .moves({ verbose: true })
    .filter((m) => m.to === square && m.captured && !m.flags.includes('e'));
  if (captures.length === 0) return 0;
  captures.sort((a, b) => VALUE[a.piece] - VALUE[b.piece]);
  const attacker = captures.find((m) => !m.promotion || m.promotion === 'q') ?? captures[0];
  chess.move(attacker);
  const gain = VALUE[target.type] - exchangeGain(chess, square);
  chess.undo();
  return Math.max(0, gain);
}

function bestExchange(chess: Chess): number {
  const targets = new Set(
    chess.moves({ verbose: true }).filter((m) => m.captured && !m.flags.includes('e')).map((m) => m.to),
  );
  let best = 0;
  for (const sq of targets) best = Math.max(best, exchangeGain(chess, sq));
  return best;
}

export interface Sacrifice {
  square: Square;
  piece: PieceSymbol;
  /** The opponent's capture that accepts the offer. */
  acceptSan: string;
  netCp: number;
}

/**
 * Detects a real piece sacrifice: the opponent can take a knight, bishop, rook or queen and still
 * be ahead on the trade after our best recapture anywhere on the board. Even swaps, recaptures and
 * pieces that are "hanging" only because we are about to win something bigger do not count.
 */
export function detectSacrifice(chessAfter: Chess, played: Move): Sacrifice | null {
  const mover = played.color;
  const alreadyWon = played.captured ? VALUE[played.captured] : 0;
  let best: Sacrifice | null = null;

  for (const capture of chessAfter.moves({ verbose: true })) {
    if (!capture.captured || capture.captured === 'p' || capture.flags.includes('e')) continue;
    const offered = chessAfter.get(capture.to);
    if (!offered || offered.color !== mover) continue;

    chessAfter.move(capture);
    const recoup = bestExchange(chessAfter);
    chessAfter.undo();

    const net = VALUE[capture.captured] - recoup - alreadyWon;
    if (net >= SACRIFICE_MIN_CP && (!best || net > best.netCp)) {
      best = {
        square: capture.to,
        piece: capture.captured,
        acceptSan: capture.san,
        netCp: net,
      };
    }
  }
  return best;
}

export interface GradeInput {
  fenBefore: string;
  playedUci: string;
  /** Top lines for the position before the move, best first (mover's perspective). */
  linesBefore: EngineLine[];
  /** Score of the played move from the mover's perspective. */
  playedCp: number;
  isBook: boolean;
  previousUci?: string | null;
}

export interface Grade {
  classification: MoveClassification;
  /** Percentage points of winning chance given away. */
  winLoss: number;
  cpLoss: number;
  accuracy: number;
  sacrifice: Sacrifice | null;
}

export function gradeMove(input: GradeInput): Grade {
  const { fenBefore, playedUci, linesBefore, playedCp, isBook, previousUci } = input;
  const chess = new Chess(fenBefore);
  const legalCount = chess.moves().length;
  const played = chess.move({
    from: playedUci.slice(0, 2),
    to: playedUci.slice(2, 4),
    promotion: playedUci[4],
  });
  const top = linesBefore[0];
  const bestCp = Math.max(top?.cp ?? playedCp, playedCp);
  const winBest = winChance(bestCp);
  const winPlayed = winChance(playedCp);
  const isTop = top?.uci === playedUci;
  const winLoss = isTop || chess.isCheckmate() ? 0 : Math.max(0, winBest - winPlayed);
  const cpLoss = isTop || chess.isCheckmate() ? 0 : Math.min(9999, Math.max(0, bestCp - playedCp));
  const accuracy = accuracyFromLoss(winLoss);

  const result = (classification: MoveClassification, sacrifice: Sacrifice | null = null): Grade => ({
    classification,
    winLoss,
    cpLoss,
    accuracy,
    sacrifice,
  });

  // Dropping a rook or queen is a blunder even when the position was already poor.
  if (winLoss >= 20 || (winLoss >= 8 && cpLoss >= 500)) return result('blunder');
  if (winLoss >= 10) return result('mistake');
  if (winLoss >= 5) return result('inaccuracy');
  if (isBook) return result('book');

  const alternative = linesBefore.find((l) => l.uci !== playedUci);
  const winAlternative = alternative ? winChance(alternative.cp) : null;

  // Brilliant: sound sacrifice, chosen freely, in a game that was not already won without it.
  if (
    winLoss < 2 &&
    winPlayed >= 50 &&
    legalCount > 1 &&
    winAlternative !== null &&
    winAlternative < 92 &&
    !(chess.isCheckmate() && legalCount < 3)
  ) {
    const sacrifice = chess.isGameOver() ? null : detectSacrifice(chess, played);
    // Leaving something behind while getting out of check is not an offer
    const wasInCheck = new Chess(fenBefore).isCheck();
    if (sacrifice && !(wasInCheck && sacrifice.square !== played.to)) return result('brilliant', sacrifice);
  }

  if (isTop || cpLoss <= 5) {
    const isRecapture = Boolean(played.captured) && previousUci?.slice(2, 4) === played.to;
    const winsMaterialOutright =
      Boolean(played.captured) &&
      VALUE[played.captured!] - exchangeGain(chess, played.to) >= SACRIFICE_MIN_CP;
    const onlyMove = winAlternative !== null && winPlayed - winAlternative >= 10;
    if (onlyMove && !isRecapture && !winsMaterialOutright && !chess.isCheckmate() && winPlayed >= 40) {
      return result('great');
    }
    return result('best');
  }
  return result(winLoss < 2 ? 'excellent' : 'good');
}

// ---------------------------------------------------------------------------------------------
// Plain-English "why"
// ---------------------------------------------------------------------------------------------

function sanAt(fen: string, uci: string | undefined): Move | null {
  if (!uci) return null;
  try {
    return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  } catch {
    return null;
  }
}

function forkTargets(chess: Chess, from: Square, mover: Color): string[] {
  const targets: { name: string; value: number }[] = [];
  for (const row of chess.board()) {
    for (const sq of row) {
      if (!sq || sq.color === mover || sq.type === 'p') continue;
      if (chess.attackers(sq.square, mover).includes(from)) {
        targets.push({ name: PIECE_NAME[sq.type], value: VALUE[sq.type] });
      }
    }
  }
  return targets.sort((a, b) => b.value - a.value).map((t) => t.name);
}

export interface ExplainInput {
  grade: Grade;
  fenBefore: string;
  fenAfter: string;
  playedUci: string;
  bestSan: string | null;
  /** Mate distance after the move from the mover's perspective (positive = mover mates). */
  mateForMover: number | null;
  mateMissed: number | null;
  /** The opponent's strongest reply. */
  replyUci: string | undefined;
  openingName: string | null;
}

export function explainMove(input: ExplainInput): string {
  const { grade, fenBefore, fenAfter, playedUci, bestSan, mateForMover, mateMissed, replyUci } = input;
  const played = sanAt(fenBefore, playedUci);
  if (!played) return 'Move played.';
  const after = new Chess(fenAfter);
  const piece = PIECE_NAME[played.piece];
  const { classification, sacrifice } = grade;

  if (after.isCheckmate()) return `${played.san} is checkmate. The king has nowhere to go.`;
  if (after.isStalemate()) return `${played.san} leaves no legal moves, so the game is a draw by stalemate.`;

  if (classification === 'brilliant' && sacrifice) {
    const offer =
      sacrifice.square === played.to
        ? `Gives up the ${PIECE_NAME[sacrifice.piece]}`
        : `Leaves the ${PIECE_NAME[sacrifice.piece]} on ${sacrifice.square} to be taken`;
    return mateForMover && mateForMover > 0
      ? `${offer}, and ${sacrifice.acceptSan} runs into forced mate.`
      : `${offer}, and it works: after ${sacrifice.acceptSan} the attack is worth more than the material.`;
  }

  if (classification === 'great') {
    return after.isCheck()
      ? `The only strong move here. The check from ${played.to} keeps everything together.`
      : `The only strong move here. Anything else lets the position slip.`;
  }

  if (classification === 'book') {
    return input.openingName ? `Standard theory in the ${input.openingName}.` : 'A standard opening move.';
  }

  if (classification === 'blunder' || classification === 'mistake' || classification === 'inaccuracy') {
    const better = bestSan ? `${bestSan} was better. ` : '';
    if (mateForMover !== null && mateForMover < 0) {
      return `Allows checkmate in ${Math.abs(mateForMover)}.${better && ` ${better.trim()}`}`;
    }
    if (mateMissed !== null && mateMissed > 0) {
      return `There was a forced mate in ${mateMissed}, starting with ${bestSan}.`;
    }
    const reply = sanAt(fenAfter, replyUci);
    if (reply?.captured && !reply.flags.includes('e')) {
      const net = exchangeGain(after, reply.to) - (played.captured ? VALUE[played.captured] : 0);
      if (net >= SACRIFICE_MIN_CP) {
        return `${reply.san} wins the ${PIECE_NAME[reply.captured]} on ${reply.to}.${better && ` ${better.trim()}`}`;
      }
      if (net >= 80) return `${reply.san} wins material.${better && ` ${better.trim()}`}`;
    }
    const lost = Math.round(grade.winLoss);
    return reply
      ? `${better}${reply.san} is a strong reply.`
      : `${better}About ${lost}% of the winning chances lost.`;
  }

  // Best / excellent / good: say what the move actually does.
  if (mateForMover !== null && mateForMover > 0) return `Forces checkmate in ${mateForMover}.`;
  if (played.isKingsideCastle() || played.isQueensideCastle()) {
    return 'Tucks the king away and brings the rook into play.';
  }
  if (played.promotion) return `Promotes to a ${PIECE_NAME[played.promotion]}.`;
  const forked = forkTargets(after, played.to, played.color);
  if (forked.length >= 2 && exchangeGain(after, played.to) === 0) {
    return `Fork! The ${piece} hits the ${forked[0]} and the ${forked[1]} at once.`;
  }
  if (played.captured) {
    const kept = VALUE[played.captured] - exchangeGain(after, played.to);
    if (kept >= SACRIFICE_MIN_CP) return `Wins the ${PIECE_NAME[played.captured]} on ${played.to}.`;
    if (kept >= 80) return `Wins a pawn on ${played.to}.`;
    return `Trades on ${played.to}.`;
  }
  if (after.isCheck()) return `Gives check from ${played.to} and keeps the initiative.`;
  const tail =
    classification === 'best'
      ? 'The strongest move in the position.'
      : classification === 'excellent'
        ? 'Practically as strong as the best move.'
        : bestSan
          ? `Solid, though ${bestSan} was a little stronger.`
          : 'A solid move.';
  if (['d4', 'e4', 'd5', 'e5'].includes(played.to)) return classification === 'good' && bestSan ? tail : `Takes a central square with the ${piece}.`;
  return tail;
}
