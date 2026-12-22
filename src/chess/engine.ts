import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js';
import { getBotById } from './bots';
import { evaluateBoard, getMaterialBalance, MATERIAL_SIMPLE } from './evaluation';
import { identifyOpening, isBookMoveInPosition, pickRandomBookMove } from './openings';
import { computeThreatRadar, getAttackersOfSquare } from './radar';
import type { BotTier, CriticalPositionHint, MoveClassification } from './types';

// ============================================================================
// ZOBRIST HASHING & TRANSPOSITION TABLE
// ============================================================================
const PIECE_INDEX: Record<string, number> = {
  wp: 0, wn: 1, wb: 2, wr: 3, wq: 4, wk: 5,
  bp: 6, bn: 7, bb: 8, br: 9, bq: 10, bk: 11,
};

// Deterministic xorshift64* PRNG for Zobrist keys (works identically in Worker & Node)
let prngState = 0x9e3779b97f4a7c15n;
function nextRand64(): bigint {
  let x = prngState;
  x ^= x >> 12n;
  x ^= (x << 25n) & 0xffffffffffffffffn;
  x ^= x >> 27n;
  prngState = x;
  return (x * 0x2545f4914f6cdd1dn) & 0xffffffffffffffffn;
}

const ZOBRIST_PIECE: bigint[][] = Array.from({ length: 12 }, () =>
  Array.from({ length: 64 }, () => nextRand64()),
);
const ZOBRIST_SIDE = nextRand64();
const ZOBRIST_CASTLING: bigint[] = Array.from({ length: 16 }, () => nextRand64());
const ZOBRIST_EP: bigint[] = Array.from({ length: 9 }, () => nextRand64());

export function computeZobristHash(chess: Chess): bigint {
  const board = chess.board();
  let h = 0n;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      const pIdx = PIECE_INDEX[sq.color + sq.type];
      h ^= ZOBRIST_PIECE[pIdx][r * 8 + c];
    }
  }
  const fenParts = chess.fen().split(' ');
  if (fenParts[1] === 'b') h ^= ZOBRIST_SIDE;

  const castlingStr = fenParts[2];
  let cMask = 0;
  if (castlingStr.includes('K')) cMask |= 1;
  if (castlingStr.includes('Q')) cMask |= 2;
  if (castlingStr.includes('k')) cMask |= 4;
  if (castlingStr.includes('q')) cMask |= 8;
  h ^= ZOBRIST_CASTLING[cMask];

  const epStr = fenParts[3];
  if (epStr && epStr !== '-') {
    const fileIdx = epStr.charCodeAt(0) - 97;
    if (fileIdx >= 0 && fileIdx < 8) h ^= ZOBRIST_EP[fileIdx];
  } else {
    h ^= ZOBRIST_EP[8];
  }
  return h;
}

const TT_EXACT = 0;
const TT_LOWER = 1;
const TT_UPPER = 2;

interface TTEntry {
  hash: bigint;
  depth: number;
  score: number;
  flag: number;
  bestUci: string | null;
}

const TT_SIZE = 65536; // 64K entries
const TT_MASK = BigInt(TT_SIZE - 1);
const transpositionTable: (TTEntry | undefined)[] = new Array(TT_SIZE);

export function clearTranspositionTable(): void {
  transpositionTable.fill(undefined);
}

// ============================================================================
// SEARCH CONSTANTS & HELPERS
// ============================================================================
export const MATE_SCORE = 100000;
const MATE_THRESHOLD = 90000;
const INF = 1000000;
const ROOT_SCORE_MARGIN = 400;

export function moveToUci(m: Move): string {
  return m.from + m.to + (m.promotion ? m.promotion : '');
}

const MVV_LVA_VICTIM: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

function scoreMove(
  m: Move,
  ttBestUci: string | null,
  killers: (string | null)[][],
  ply: number,
): number {
  const uci = moveToUci(m);
  if (ttBestUci && uci === ttBestUci) return 1_000_000;
  if (m.captured) {
    return 100_000 + MVV_LVA_VICTIM[m.captured] * 10 - MVV_LVA_VICTIM[m.piece];
  }
  if (m.promotion) {
    return 95_000 + MVV_LVA_VICTIM[m.promotion];
  }
  if (ply < killers.length) {
    if (killers[ply][0] === uci) return 80_000;
    if (killers[ply][1] === uci) return 70_000;
  }
  if (m.san.includes('+')) return 50_000;
  // Center control bonus for ordering
  if (m.to === 'd4' || m.to === 'e4' || m.to === 'd5' || m.to === 'e5') return 1_000;
  return 0;
}

interface SearchContext {
  startTime: number;
  timeBudgetMs: number;
  nodes: number;
  aborted: boolean;
  useQuiescence: boolean;
  aggression: number;
  killers: (string | null)[][];
}

function checkTimeout(ctx: SearchContext): boolean {
  if (ctx.aborted) return true;
  if ((ctx.nodes & 511) === 0 && ctx.timeBudgetMs > 0) {
    if (Date.now() - ctx.startTime >= ctx.timeBudgetMs) {
      ctx.aborted = true;
      return true;
    }
  }
  return false;
}

function quiescence(
  chess: Chess,
  alpha: number,
  beta: number,
  qDepth: number,
  ctx: SearchContext,
): number {
  ctx.nodes++;
  if (checkTimeout(ctx)) return 0;

  if (chess.isCheckmate()) return -MATE_SCORE + 50;
  if (chess.isDraw()) return 0;

  const standPat = evaluateBoard(chess, ctx.aggression);
  if (qDepth <= 0) return standPat;

  if (standPat >= beta) return beta;
  if (standPat > alpha) alpha = standPat;

  // Delta pruning safety margin
  if (standPat + 1050 < alpha) return alpha;

  const moves = chess.moves({ verbose: true }).filter((m) => Boolean(m.captured || m.promotion));
  moves.sort((a, b) => {
    const sa = (a.captured ? MVV_LVA_VICTIM[a.captured] * 10 - MVV_LVA_VICTIM[a.piece] : 0) + (a.promotion ? 9000 : 0);
    const sb = (b.captured ? MVV_LVA_VICTIM[b.captured] * 10 - MVV_LVA_VICTIM[b.piece] : 0) + (b.promotion ? 9000 : 0);
    return sb - sa;
  });

  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    chess.move(m);
    const score = -quiescence(chess, -beta, -alpha, qDepth - 1, ctx);
    chess.undo();

    if (ctx.aborted) return 0;
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }

  return alpha;
}

function negamax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  ply: number,
  ctx: SearchContext,
): number {
  ctx.nodes++;
  if (checkTimeout(ctx)) return 0;

  if (ply > 0 && chess.isDraw()) return 0;

  const alphaOrig = alpha;
  const hash = computeZobristHash(chess);
  const ttIdx = Number(hash & TT_MASK);
  const ttEntry = transpositionTable[ttIdx];
  let ttBestUci: string | null = null;

  if (ttEntry && ttEntry.hash === hash) {
    ttBestUci = ttEntry.bestUci;
    if (ttEntry.depth >= depth && ply > 0) {
      let ttScore = ttEntry.score;
      if (ttScore > MATE_THRESHOLD) ttScore -= ply;
      else if (ttScore < -MATE_THRESHOLD) ttScore += ply;

      if (ttEntry.flag === TT_EXACT) return ttScore;
      if (ttEntry.flag === TT_LOWER) alpha = Math.max(alpha, ttScore);
      else if (ttEntry.flag === TT_UPPER) beta = Math.min(beta, ttScore);
      if (alpha >= beta) return ttScore;
    }
  }

  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) {
    if (chess.isCheck()) return -MATE_SCORE + ply;
    return 0; // Stalemate
  }

  if (depth <= 0) {
    if (ctx.useQuiescence) {
      return quiescence(chess, alpha, beta, 4, ctx);
    }
    return evaluateBoard(chess, ctx.aggression);
  }

  moves.sort(
    (a, b) =>
      scoreMove(b, ttBestUci, ctx.killers, ply) -
      scoreMove(a, ttBestUci, ctx.killers, ply),
  );

  let bestScore = -INF;
  let bestUci: string | null = null;

  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    chess.move(m);
    const score = -negamax(chess, depth - 1, -beta, -alpha, ply + 1, ctx);
    chess.undo();

    if (ctx.aborted) return 0;

    if (score > bestScore) {
      bestScore = score;
      bestUci = moveToUci(m);
    }
    if (score > alpha) {
      alpha = score;
    }
    if (alpha >= beta) {
      // Store killer move for quiet moves
      if (!m.captured && !m.promotion && ply < ctx.killers.length) {
        const uci = moveToUci(m);
        if (ctx.killers[ply][0] !== uci) {
          ctx.killers[ply][1] = ctx.killers[ply][0];
          ctx.killers[ply][0] = uci;
        }
      }
      break;
    }
  }

  if (!ctx.aborted) {
    let storeScore = bestScore;
    if (storeScore > MATE_THRESHOLD) storeScore += ply;
    else if (storeScore < -MATE_THRESHOLD) storeScore -= ply;

    let flag = TT_EXACT;
    if (bestScore <= alphaOrig) flag = TT_UPPER;
    else if (bestScore >= beta) flag = TT_LOWER;

    transpositionTable[ttIdx] = {
      hash,
      depth,
      score: storeScore,
      flag,
      bestUci,
    };
  }

  return bestScore;
}

export interface SearchResult {
  bestMove: Move | null;
  bestUci: string | null;
  bestSan: string | null;
  scoreWhiteCp: number; // Always White perspective
  mateIn: number | null; // +N = White mates in N moves, -N = Black mates in N moves
  depthReached: number;
  scoredMoves: { move: Move; uci: string; scoreSideCp: number }[];
}

function decodeMateIn(scoreWhite: number): number | null {
  if (Math.abs(scoreWhite) < MATE_THRESHOLD) return null;
  const plies = MATE_SCORE - Math.abs(scoreWhite);
  const fullMoves = Math.max(1, Math.ceil(plies / 2));
  return scoreWhite > 0 ? fullMoves : -fullMoves;
}

/**
 * Iterative deepening Negamax search returning best move, evaluation, and top scored root moves.
 */
export function searchPosition(
  fen: string,
  maxDepth: number,
  timeBudgetMs: number,
  useQuiescence = true,
  aggression = 0.65,
): SearchResult {
  const chess = new Chess(fen);
  const legalMoves = chess.moves({ verbose: true });
  const sideMult = chess.turn() === 'w' ? 1 : -1;

  if (legalMoves.length === 0) {
    const terminal = chess.isCheckmate() ? -MATE_SCORE * sideMult : 0;
    return {
      bestMove: null,
      bestUci: null,
      bestSan: null,
      scoreWhiteCp: terminal,
      mateIn: decodeMateIn(terminal),
      depthReached: 0,
      scoredMoves: [],
    };
  }

  const ctx: SearchContext = {
    startTime: Date.now(),
    timeBudgetMs,
    nodes: 0,
    aborted: false,
    useQuiescence,
    aggression,
    killers: Array.from({ length: 32 }, () => [null, null]),
  };

  let bestMove = legalMoves[0];
  let bestScoreSide = -INF;
  let depthReached = 0;
  let lastScoredMoves: { move: Move; uci: string; scoreSideCp: number }[] = [];

  for (let d = 1; d <= maxDepth; d++) {
    const iterScored: { move: Move; uci: string; scoreSideCp: number }[] = [];
    let iterBestMove: Move | null = null;
    let iterBestScore = -INF;
    let alpha = -INF;
    const beta = INF;

    // Order root moves by previous iteration scores
    const ordered =
      lastScoredMoves.length === legalMoves.length
        ? [...lastScoredMoves].sort((a, b) => b.scoreSideCp - a.scoreSideCp).map((x) => x.move)
        : [...legalMoves].sort(
            (a, b) => scoreMove(b, null, ctx.killers, 0) - scoreMove(a, null, ctx.killers, 0),
          );

    for (let i = 0; i < ordered.length; i++) {
      const m = ordered[i];
      chess.move(m);
      const score = -negamax(chess, d - 1, -beta, -alpha, 1, ctx);
      chess.undo();

      if (ctx.aborted && d > 1) break;

      iterScored.push({ move: m, uci: moveToUci(m), scoreSideCp: score });
      if (score > iterBestScore) {
        iterBestScore = score;
        iterBestMove = m;
      }
      // Keep the window open below the best score so runner-up moves get a real score instead of
      // being reported as equal to the best one. Bot move choice depends on these values.
      if (score - ROOT_SCORE_MARGIN > alpha) {
        alpha = score - ROOT_SCORE_MARGIN;
      }
    }

    if (ctx.aborted && d > 1) {
      break;
    }

    if (iterBestMove) {
      bestMove = iterBestMove;
      bestScoreSide = iterBestScore;
      depthReached = d;
      lastScoredMoves = iterScored.sort((a, b) => b.scoreSideCp - a.scoreSideCp);
    }

    // Stop early if forced mate found
    if (Math.abs(bestScoreSide) > MATE_THRESHOLD) break;
    // Stop early if we've spent > 60% of budget so we don't overshoot on next ply
    if (timeBudgetMs > 0 && Date.now() - ctx.startTime > timeBudgetMs * 0.58) break;
  }

  const scoreWhiteCp = bestScoreSide * sideMult;

  return {
    bestMove,
    bestUci: moveToUci(bestMove),
    bestSan: bestMove.san,
    scoreWhiteCp,
    mateIn: decodeMateIn(scoreWhiteCp),
    depthReached,
    scoredMoves: lastScoredMoves,
  };
}

/**
 * Selects a move for one of the 6 Wizard Bot Tiers (with opening book, realistic blunder/noise modeling).
 */
export function findBotMove(fen: string, botId: string): {
  uci: string | null;
  san: string | null;
  evalCp: number;
  mateIn: number | null;
  depth: number;
  isBook: boolean;
  openingName: string | null;
} {
  const bot: BotTier = getBotById(botId);
  const chess = new Chess(fen);
  const legal = chess.moves({ verbose: true });
  if (legal.length === 0) {
    return {
      uci: null,
      san: null,
      evalCp: chess.isCheckmate() ? (chess.turn() === 'w' ? -MATE_SCORE : MATE_SCORE) : 0,
      mateIn: null,
      depth: 0,
      isBook: false,
      openingName: null,
    };
  }

  // Opening Book lookup for bots that know theory
  if (bot.useOpeningBook) {
    const bookPick = pickRandomBookMove(fen);
    if (bookPick) {
      const m = legal.find((x) => moveToUci(x) === bookPick.uci);
      if (m) {
        chess.move(m);
        const sideMult = chess.turn() === 'w' ? 1 : -1;
        const quickEval = evaluateBoard(chess, bot.aggression) * sideMult;
        return {
          uci: bookPick.uci,
          san: m.san,
          evalCp: quickEval,
          mateIn: null,
          depth: 0,
          isBook: true,
          openingName: bookPick.openingName,
        };
      }
    }
  }

  // Endgame depth boost for Grandmaster Archmage
  let effectiveDepth = bot.depth;
  if (bot.id === 'archmage') {
    const pieceCount = chess.board().flat().filter(Boolean).length;
    if (pieceCount <= 10) effectiveDepth = 7;
    else if (pieceCount <= 18) effectiveDepth = 6;
    else effectiveDepth = 5;
  }

  const result = searchPosition(
    fen,
    effectiveDepth,
    bot.timeBudgetMs,
    bot.useQuiescence,
    bot.aggression,
  );

  let chosen = result.bestMove ?? legal[0];
  let chosenScoreWhite = result.scoreWhiteCp;

  // Apply realistic human-like imperfection for lower tiers
  if (result.scoredMoves.length > 1 && (bot.blunderChance > 0 || bot.noiseCp > 0)) {
    const sideMult = chess.turn() === 'w' ? 1 : -1;
    const roll = Math.random();

    if (roll < bot.blunderChance) {
      // Pick a suboptimal move from the middle/lower half (not outright illegal)
      const startIdx = Math.min(result.scoredMoves.length - 1, 1);
      const endIdx = Math.min(result.scoredMoves.length - 1, Math.max(startIdx + 1, Math.floor(result.scoredMoves.length * 0.65)));
      const pickIdx = startIdx + Math.floor(Math.random() * (endIdx - startIdx + 1));
      chosen = result.scoredMoves[pickIdx].move;
      chosenScoreWhite = result.scoredMoves[pickIdx].scoreSideCp * sideMult;
    } else if (bot.noiseCp > 0) {
      // Perturb top candidates by noiseCp and select highest
      const topN = result.scoredMoves.slice(0, Math.min(6, result.scoredMoves.length));
      let bestNoisy = -INF;
      for (const item of topN) {
        const noisy = item.scoreSideCp + (Math.random() * 2 - 1) * bot.noiseCp;
        if (noisy > bestNoisy) {
          bestNoisy = noisy;
          chosen = item.move;
          chosenScoreWhite = item.scoreSideCp * sideMult;
        }
      }
    }
  }

  return {
    uci: moveToUci(chosen),
    san: chosen.san,
    evalCp: chosenScoreWhite,
    mateIn: decodeMateIn(chosenScoreWhite),
    depth: result.depthReached,
    isBook: false,
    openingName: null,
  };
}

// ============================================================================
// MOVE CLASSIFICATION & PLAIN-ENGLISH COACH EXPLAINER
// ============================================================================

const PIECE_NAMES: Record<PieceSymbol, string> = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};

function winProbability(cp: number): number {
  const clamped = Math.max(-1500, Math.min(1500, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

export function computeMoveAccuracy(evalBestMoverCp: number, evalPlayedMoverCp: number): number {
  const winBefore = winProbability(evalBestMoverCp);
  const winAfter = winProbability(evalPlayedMoverCp);
  const diff = Math.max(0, winBefore - winAfter);
  const acc = 103.1668 * Math.exp(-0.04354 * diff) - 3.1669;
  return Math.round(Math.max(0, Math.min(100, acc)));
}

function detectTacticalMotifs(
  chessBefore: Chess,
  chessAfter: Chess,
  playedMove: Move,
  classification: MoveClassification,
  bestMoveSan: string | null,
  cpLoss: number,
  evalAfterMoverCp: number,
  openingName: string | null,
): string {
  const mover = playedMove.color;
  const opp = mover === 'w' ? 'b' : 'w';
  const pieceName = PIECE_NAMES[playedMove.piece];

  if (chessAfter.isCheckmate()) {
    return `Checkmate with ${playedMove.san}! The ${opp === 'w' ? 'White' : 'Black'} king has no escape squares.`;
  }

  if (classification === 'book') {
    return openingName
      ? `Follows established theory in the ${openingName}, developing smoothly toward the centre.`
      : `Solid classical opening book move preparing rapid development.`;
  }

  // Check if the played piece creates a fork (attacks 2+ valuable enemy pieces)
  const boardAfter = chessAfter.board();
  const attackedValuable: string[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = boardAfter[r][c];
      if (!sq || sq.color !== opp) continue;
      if (sq.type === 'p') continue;
      const sqName = (String.fromCharCode(97 + c) + String(8 - r)) as Square;
      const attackers = getAttackersOfSquare(chessAfter, sqName, mover);
      if (attackers.includes(playedMove.to)) {
        attackedValuable.push(`${PIECE_NAMES[sq.type]} on ${sqName}`);
      }
    }
  }

  // Check if the moved piece or another friendly piece was left hanging
  const radarAfter = computeThreatRadar(chessAfter.fen());
  const movedPieceHanging = radarAfter.hangingSquares.includes(playedMove.to);
  const movedPieceAttackedByCheaper = radarAfter.attackedValuableSquares.includes(playedMove.to);
  const anyFriendlyHanging = radarAfter.hangingSquares.find((sq) => {
    const p = chessAfter.get(sq);
    return p && p.color === mover && p.type !== 'p';
  });

  // Brilliant explanation
  if (classification === 'brilliant') {
    if (evalAfterMoverCp > MATE_THRESHOLD) {
      return `Brilliant sacrifice! Offers the ${pieceName} on ${playedMove.to} to force an unstoppable checkmate.`;
    }
    return `Brilliant tactical sacrifice! Leaves the ${pieceName} on ${playedMove.to} en prise to seize a decisive attack.`;
  }

  // Great move explanation
  if (classification === 'great') {
    if (chessAfter.isCheck()) {
      return `Only move! Delivers a critical check with the ${pieceName} on ${playedMove.to} to keep full control.`;
    }
    return `Critical find — the only move that preserves or turns the evaluation in your favor.`;
  }

  // Blunder / Mistake / Inaccuracy explanations
  if (classification === 'blunder' || classification === 'mistake' || classification === 'inaccuracy') {
    if (evalAfterMoverCp < -MATE_THRESHOLD) {
      return `Allows a forced checkmate sequence! ${bestMoveSan ? `Playing ${bestMoveSan} kept the King safe.` : ''}`.trim();
    }
    if (movedPieceHanging) {
      return `Drops the ${pieceName} on ${playedMove.to} undefended! ${bestMoveSan ? `${bestMoveSan} was much safer.` : ''}`.trim();
    }
    if (movedPieceAttackedByCheaper) {
      return `Walks the ${pieceName} on ${playedMove.to} into an attack by a lesser piece. ${bestMoveSan ? `Consider ${bestMoveSan} instead.` : ''}`.trim();
    }
    if (anyFriendlyHanging) {
      const p = chessAfter.get(anyFriendlyHanging);
      const pName = p ? PIECE_NAMES[p.type] : 'piece';
      return `Leaves the ${pName} on ${anyFriendlyHanging} hanging. ${bestMoveSan ? `${bestMoveSan} defended the threat.` : ''}`.trim();
    }
    if (bestMoveSan && cpLoss >= 250) {
      return `Loses decisive material or tactical initiative (${(cpLoss / 100).toFixed(1)} pawns). ${bestMoveSan} was far stronger.`;
    }
    if (bestMoveSan) {
      return `Concedes roughly ${(cpLoss / 100).toFixed(1)} pawns of advantage. ${bestMoveSan} maintained better activity.`;
    }
    return `Weakens the position slightly and grants counterplay.`;
  }

  // Positive moves: Best / Excellent / Good
  if (playedMove.flags.includes('k') || playedMove.flags.includes('q')) {
    return `Castles the king to safety while activating the rook toward the centre files.`;
  }
  if (playedMove.promotion) {
    return `Promotes the pawn to a ${PIECE_NAMES[playedMove.promotion]} on ${playedMove.to}, transforming the endgame.`;
  }
  if (attackedValuable.length >= 2) {
    return `Sharp tactical fork! The ${pieceName} on ${playedMove.to} simultaneously targets the ${attackedValuable[0]} and ${attackedValuable[1]}.`;
  }
  if (chessAfter.isCheck()) {
    return `Forces the enemy king to react with a strong check from ${playedMove.to}.`;
  }
  if (playedMove.captured) {
    const capName = PIECE_NAMES[playedMove.captured];
    return `Captures the ${capName} on ${playedMove.to}, improving material balance and piece activity.`;
  }
  if (playedMove.piece === 'r') {
    const fileChar = playedMove.to[0];
    const fileIdx = fileChar.charCodeAt(0) - 97;
    let pawnsOnFile = 0;
    for (let r = 0; r < 8; r++) {
      const sq = boardAfter[r][fileIdx];
      if (sq && sq.type === 'p') pawnsOnFile++;
    }
    if (pawnsOnFile === 0) {
      return `Seizes control of the open ${fileChar}-file with the rook.`;
    }
  }
  if ((playedMove.piece === 'n' || playedMove.piece === 'b') && ['d4', 'e4', 'd5', 'e5', 'c4', 'f4', 'c5', 'f5'].includes(playedMove.to)) {
    return `Develops the ${pieceName} to an active central outpost on ${playedMove.to}.`;
  }
  if (playedMove.piece === 'p' && ['d4', 'e4', 'd5', 'e5'].includes(playedMove.to)) {
    return `Claims key central space with the ${playedMove.to} pawn advance.`;
  }

  // Check if before move our piece was hanging and we saved it
  const radarBefore = computeThreatRadar(chessBefore.fen());
  if (radarBefore.hangingSquares.includes(playedMove.from)) {
    return `Rescues the threatened ${pieceName} from ${playedMove.from} to a secure square on ${playedMove.to}.`;
  }

  if (classification === 'best') {
    return `Engine's top choice — maximizes piece coordination and keeps maximum pressure.`;
  }
  if (classification === 'excellent') {
    return `Strong, disciplined move that preserves your structural and tactical edge.`;
  }
  return `Solid developing move keeping the position balanced and flexible.`;
}

export interface MoveEvaluationOutput {
  classification: MoveClassification;
  evalBeforeCp: number;
  evalAfterCp: number;
  mateIn: number | null;
  cpLoss: number;
  accuracy: number;
  bestMoveUci: string | null;
  bestMoveSan: string | null;
  explanation: string;
  openingName: string | null;
}

/**
 * Evaluates a played move asynchronously inside the Web Worker by comparing
 * pre-move best score vs. played-move score in centipawns.
 */
export function evaluatePlayedMove(
  fenBefore: string,
  moveUci: string,
  fenAfter: string,
  moveHistoryUci: string[] = [],
): MoveEvaluationOutput {
  const chessBefore = new Chess(fenBefore);
  const chessAfter = new Chess(fenAfter);
  const mover = chessBefore.turn();
  const moverSign = mover === 'w' ? 1 : -1;

  const legalBefore = chessBefore.moves({ verbose: true });
  const playedMove = legalBefore.find((m) => moveToUci(m) === moveUci) ?? legalBefore[0];

  const isBook = isBookMoveInPosition(fenBefore, moveUci);
  const openingName = identifyOpening(fenAfter, moveHistoryUci);

  // Depth 3 fast evaluation of pre-move position (capped at 220ms so UI stays ultra snappy)
  const preSearch = searchPosition(fenBefore, 3, 220, true, 0.7);
  const bestMoveUci = preSearch.bestUci;
  const bestMoveSan = preSearch.bestSan;
  const evalBeforeWhiteCp = preSearch.scoreWhiteCp;

  // Evaluate resulting position (depth 3 from opponent's turn -> negate to get mover's perspective)
  let evalAfterWhiteCp: number;
  let mateIn: number | null = null;

  if (chessAfter.isCheckmate()) {
    evalAfterWhiteCp = mover === 'w' ? MATE_SCORE : -MATE_SCORE;
    mateIn = mover === 'w' ? 1 : -1;
  } else if (chessAfter.isDraw()) {
    evalAfterWhiteCp = 0;
  } else {
    const postSearch = searchPosition(fenAfter, 3, 200, true, 0.7);
    evalAfterWhiteCp = postSearch.scoreWhiteCp;
    mateIn = postSearch.mateIn;
  }

  const bestScoreMover = evalBeforeWhiteCp * moverSign;
  const playedScoreMover = evalAfterWhiteCp * moverSign;
  const isEngineBest = bestMoveUci === moveUci;

  // Centipawn loss (clamped for mate transitions)
  let cpLoss = Math.max(0, bestScoreMover - playedScoreMover);
  if (isEngineBest) cpLoss = 0;

  const missedForcedMate =
    bestScoreMover > MATE_THRESHOLD && playedScoreMover < MATE_THRESHOLD;
  const walkedIntoMate =
    bestScoreMover > -MATE_THRESHOLD && playedScoreMover < -MATE_THRESHOLD;

  // Determine classification
  let classification: MoveClassification;

  // Check Brilliant (!!) criteria:
  // Top-tier move (cpLoss <= 25 or engine best), NOT a simple book move,
  // sacrifices material or leaves a non-pawn piece en prise on destination while maintaining >= -40 cp eval
  const matBefore = getMaterialBalance(chessBefore) * moverSign;
  const matAfter = getMaterialBalance(chessAfter) * moverSign;
  const radarAfter = computeThreatRadar(fenAfter);
  const destAttacked =
    radarAfter.hangingSquares.includes(playedMove.to) ||
    radarAfter.attackedValuableSquares.includes(playedMove.to);
  const isPieceSacrifice =
    playedMove.piece !== 'p' &&
    playedMove.piece !== 'k' &&
    (destAttacked || matAfter < matBefore - 150) &&
    !playedMove.captured;

  // Check Great Move (!) criteria:
  // Engine's best move (or <= 15cp loss) AND second-best move is significantly worse (>= 140cp gap)
  const sortedRoot = preSearch.scoredMoves;
  const secondBestGap =
    sortedRoot.length >= 2
      ? sortedRoot[0].scoreSideCp - sortedRoot[1].scoreSideCp
      : 0;

  if (isBook && !missedForcedMate && cpLoss <= 55) {
    classification = 'book';
  } else if (missedForcedMate || walkedIntoMate || cpLoss >= 261) {
    classification = 'blunder';
  } else if (cpLoss >= 131) {
    classification = 'mistake';
  } else if (cpLoss >= 66) {
    classification = 'inaccuracy';
  } else if (
    (isEngineBest || cpLoss <= 20) &&
    isPieceSacrifice &&
    playedScoreMover >= -40 &&
    legalBefore.length > 3
  ) {
    classification = 'brilliant';
  } else if (
    (isEngineBest || cpLoss <= 15) &&
    secondBestGap >= 145 &&
    legalBefore.length > 2
  ) {
    classification = 'great';
  } else if (isEngineBest || cpLoss <= 10) {
    classification = 'best';
  } else if (cpLoss <= 30) {
    classification = 'excellent';
  } else {
    classification = 'good';
  }

  const accuracy =
    classification === 'book' || classification === 'brilliant' || classification === 'best'
      ? Math.max(96, computeMoveAccuracy(bestScoreMover, playedScoreMover))
      : computeMoveAccuracy(bestScoreMover, playedScoreMover);

  const explanation = detectTacticalMotifs(
    chessBefore,
    chessAfter,
    playedMove,
    classification,
    bestMoveSan,
    cpLoss,
    playedScoreMover,
    openingName,
  );

  return {
    classification,
    evalBeforeCp: evalBeforeWhiteCp,
    evalAfterCp: evalAfterWhiteCp,
    mateIn,
    cpLoss: Math.min(cpLoss, 9999),
    accuracy,
    bestMoveUci,
    bestMoveSan,
    explanation,
    openingName,
  };
}

/**
 * Fast lightweight "Sixth-Sense" Critical Turning Point detector for Guided Play Mode.
 * Returns isCritical = true when ONLY 1 or 2 legal moves hold the position/advantage
 * and every other legal move drops by >= 150 centipawns.
 */
/** `timeScale` stretches the time limits, for tests on a busy machine. */
export function detectCriticalPosition(fen: string, timeScale = 1): CriticalPositionHint {
  const empty: CriticalPositionHint = {
    isCritical: false,
    winningMoveCount: 0,
    dropCp: 0,
    keyPieceSquare: null,
  };

  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return empty;
  }

  if (chess.isGameOver()) return empty;
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length < 2) return empty;

  // Step 1: Fast root search to find best move and baseline evaluation
  const initial = searchPosition(fen, 3, 105 * timeScale, true, 0.72);
  if (!initial.bestMove || initial.depthReached < 1) {
    return empty;
  }

  const sideMult = chess.turn() === 'w' ? 1 : -1;
  const bestScoreSide = initial.scoreWhiteCp * sideMult;
  if (initial.depthReached < 2 && Math.abs(bestScoreSide) <= MATE_THRESHOLD) {
    return empty;
  }

  // Only flag critical positions where best play holds equality/advantage (not dead-lost positions)
  if (bestScoreSide < -80) {
    return empty;
  }

  const DROP_THRESHOLD_CP = 150;
  const holdingThreshold = bestScoreSide - DROP_THRESHOLD_CP;
  const bestUci = moveToUci(initial.bestMove);

  // Order remaining moves by previous root score / move heuristic so any extra holding moves are found immediately
  const rootScoreMap = new Map(initial.scoredMoves.map((m) => [m.uci, m.scoreSideCp]));
  const otherMoves = legalMoves
    .filter((m) => moveToUci(m) !== bestUci)
    .sort((a, b) => (rootScoreMap.get(moveToUci(b)) ?? -INF) - (rootScoreMap.get(moveToUci(a)) ?? -INF));

  const checkDepth = Math.max(1, Math.min(2, initial.depthReached - 1));
  const ctx: SearchContext = {
    nodes: 0,
    startTime: Date.now(),
    timeBudgetMs: 145 * timeScale,
    aborted: false,
    useQuiescence: true,
    aggression: 0.72,
    killers: Array.from({ length: 16 }, () => [null, null]),
  };

  let holdingCount = 1; // Best move always holds
  let nonHoldingCount = 0;
  let bestNonHoldingScore = -INF;

  // Narrow window around the 150cp cliff makes verifying remaining moves fast and exact
  const windowAlpha = holdingThreshold - 30;
  const windowBeta = bestScoreSide + 35;

  for (let i = 0; i < otherMoves.length; i++) {
    const m = otherMoves[i];
    chess.move(m);
    const score = -negamax(chess, checkDepth, -windowBeta, -windowAlpha, 1, ctx);
    chess.undo();

    if (ctx.aborted) {
      // Bail safely rather than emitting a false-positive critical alert
      return empty;
    }

    if (score >= holdingThreshold) {
      holdingCount += 1;
      // If 3 or more moves hold the position, it is NOT a critical 1-2 move cliff -> early exit!
      if (holdingCount >= 3) {
        return {
          isCritical: false,
          winningMoveCount: holdingCount,
          dropCp: 0,
          keyPieceSquare: null,
        };
      }
    } else {
      nonHoldingCount += 1;
      if (score > bestNonHoldingScore) {
        bestNonHoldingScore = score;
      }
    }
  }

  if ((holdingCount === 1 || holdingCount === 2) && nonHoldingCount >= 1) {
    const rawDrop = bestNonHoldingScore > -INF ? bestScoreSide - bestNonHoldingScore : DROP_THRESHOLD_CP;
    const dropCp = Math.max(DROP_THRESHOLD_CP, Math.min(9999, Math.round(rawDrop)));
    return {
      isCritical: true,
      winningMoveCount: holdingCount,
      dropCp,
      keyPieceSquare: initial.bestMove.from,
    };
  }

  return empty;
}
