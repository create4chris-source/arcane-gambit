import type { Chess, Color, PieceSymbol, Square } from 'chess.js';
import type { GameMode, MatchResult, PremoveSpec } from './types';

function squareCoords(sq: Square): { file: number; rank: number } {
  return {
    file: sq.charCodeAt(0) - 97, // 0..7
    rank: Number(sq[1]) - 1, // 0..7
  };
}

/**
 * Returns true if Instant Premoves are supported in this game mode.
 * Enabled for Bot Academy and Wizard's Tower (including timed Tower Trials).
 */
export function isPremoveSupportedMode(mode: GameMode): boolean {
  return mode === 'bot' || mode === 'tower';
}

/**
 * Checks whether a piece belonging to `playerColor` on `from` could plausibly move
 * or recapture onto `to` once the opponent's reply lands.
 * Allows targeting squares currently occupied by friendly or enemy pieces so
 * players can premove recaptures and fleeing moves seamlessly.
 */
export function isPremoveGeometryValid(
  chess: Chess,
  playerColor: Color,
  from: Square,
  to: Square,
): boolean {
  if (from === to) return false;
  const piece = chess.get(from);
  if (!piece || piece.color !== playerColor) return false;

  const a = squareCoords(from);
  const b = squareCoords(to);
  const df = Math.abs(b.file - a.file);
  const dr = Math.abs(b.rank - a.rank);
  const signedRankDelta = b.rank - a.rank;

  switch (piece.type) {
    case 'p': {
      const dir = playerColor === 'w' ? 1 : -1;
      const startRank = playerColor === 'w' ? 1 : 6;
      // Forward 1 square
      if (df === 0 && signedRankDelta === dir) return true;
      // Forward 2 squares from starting rank
      if (df === 0 && a.rank === startRank && signedRankDelta === dir * 2) return true;
      // Diagonal capture / en passant premove
      if (df === 1 && signedRankDelta === dir) return true;
      return false;
    }
    case 'n':
      return (df === 1 && dr === 2) || (df === 2 && dr === 1);
    case 'b':
      return df === dr && df > 0;
    case 'r':
      return (df === 0 || dr === 0) && df + dr > 0;
    case 'q':
      return (df === dr || df === 0 || dr === 0) && df + dr > 0;
    case 'k': {
      if (Math.max(df, dr) === 1) return true;
      // Castling premove targets (standard king 2-square jump from home square)
      if (playerColor === 'w' && from === 'e1' && (to === 'g1' || to === 'c1')) return true;
      if (playerColor === 'b' && from === 'e8' && (to === 'g8' || to === 'c8')) return true;
      return false;
    }
    default:
      return false;
  }
}

export type PremoveTapOutcome =
  | { action: 'selected_origin'; origin: Square; queued: null }
  | { action: 'queued'; origin: null; queued: PremoveSpec }
  | { action: 'cancelled'; origin: null; queued: null }
  | { action: 'noop'; origin: null; queued: null };

/**
 * Pure state machine for tapping squares while the opponent bot is thinking.
 * - If a premove is already queued, tapping anywhere cancels it immediately.
 * - Tapping a friendly piece selects it as the premove origin.
 * - Tapping a plausible destination queues `{ from, to }`.
 * - Tapping the same square or an unrelated empty/enemy square cancels cleanly.
 */
export function resolvePremoveTap(
  chess: Chess,
  playerColor: Color,
  tappedSquare: Square,
  currentOrigin: Square | null,
  currentQueued: PremoveSpec | null,
): PremoveTapOutcome {
  // If a premove is already queued, tapping anywhere else cancels it immediately
  if (currentQueued) {
    return { action: 'cancelled', origin: null, queued: null };
  }

  const tappedPiece = chess.get(tappedSquare);

  if (!currentOrigin) {
    if (tappedPiece && tappedPiece.color === playerColor) {
      return { action: 'selected_origin', origin: tappedSquare, queued: null };
    }
    return { action: 'noop', origin: null, queued: null };
  }

  // Tapping the same origin square cancels selection
  if (tappedSquare === currentOrigin) {
    return { action: 'cancelled', origin: null, queued: null };
  }

  // Plausible move/recapture target -> commit queued premove
  if (isPremoveGeometryValid(chess, playerColor, currentOrigin, tappedSquare)) {
    return {
      action: 'queued',
      origin: null,
      queued: { from: currentOrigin, to: tappedSquare },
    };
  }

  // Tapping another friendly piece not on a valid recapture line switches premove origin
  if (tappedPiece && tappedPiece.color === playerColor) {
    return { action: 'selected_origin', origin: tappedSquare, queued: null };
  }

  // Tapping anywhere else cancels premove selection cleanly
  return { action: 'cancelled', origin: null, queued: null };
}

export type ValidatedPremoveResult =
  | { legal: true; from: Square; to: Square; promotion?: PieceSymbol }
  | { legal: false };

/**
 * Verifies whether a queued premove is strictly legal in the position immediately
 * after the bot's reply lands. Auto-selects Queen promotion if the premove promotes a pawn.
 */
export function validateQueuedPremove(
  chessAfterOpponentMove: Chess,
  premove: PremoveSpec,
): ValidatedPremoveResult {
  if (chessAfterOpponentMove.isGameOver()) {
    return { legal: false };
  }

  const legalMoves = chessAfterOpponentMove.moves({
    square: premove.from,
    verbose: true,
  });

  const matching = legalMoves.filter((m) => m.to === premove.to);
  if (matching.length === 0) {
    return { legal: false };
  }

  const queenPromo = matching.find((m) => m.promotion === 'q');
  if (queenPromo) {
    return { legal: true, from: premove.from, to: premove.to, promotion: 'q' };
  }

  return {
    legal: true,
    from: premove.from,
    to: premove.to,
    promotion: matching[0].promotion as PieceSymbol | undefined,
  };
}

/**
 * Touch-Move Ironman: returns true only if `square` contains a piece of the side to move
 * that has at least one legal move (matching FIDE touch-move rules so blocked pieces never trap).
 */
export function canEngageTouchMoveLock(
  chess: Chess,
  square: Square,
  enabled: boolean,
): boolean {
  if (!enabled || chess.isGameOver()) return false;
  const piece = chess.get(square);
  if (!piece || piece.color !== chess.turn()) return false;
  const moves = chess.moves({ square, verbose: true });
  return moves.length > 0;
}

export type TouchMoveTapOutcome =
  | { kind: 'standard' }
  | { kind: 'lock'; lockedSquare: Square }
  | { kind: 'move'; from: Square; to: Square; needsPromotion: boolean }
  | { kind: 'blocked'; lockedSquare: Square }
  | { kind: 'ignore' };

/**
 * Pure state transition for Touch-Move Ironman board clicks on the active player's turn.
 * Once a piece with >= 1 legal move is touched, the player cannot switch pieces or deselect
 * until they execute a legal move with that piece.
 */
export function resolveTouchMoveTap(
  chess: Chess,
  lockedSquare: Square | null,
  tappedSquare: Square,
  enabled: boolean,
): TouchMoveTapOutcome {
  if (!enabled) return { kind: 'standard' };

  if (lockedSquare) {
    const legalFromLocked = chess.moves({ square: lockedSquare, verbose: true });
    // Safety fallback if board changed underneath
    if (legalFromLocked.length === 0) {
      return { kind: 'standard' };
    }
    const matching = legalFromLocked.filter((m) => m.to === tappedSquare);
    if (matching.length > 0) {
      const needsPromotion = matching.some((m) => Boolean(m.promotion));
      return {
        kind: 'move',
        from: lockedSquare,
        to: tappedSquare,
        needsPromotion,
      };
    }
    // Locked piece cannot be deselected or switched
    return { kind: 'blocked', lockedSquare };
  }

  if (canEngageTouchMoveLock(chess, tappedSquare, true)) {
    return { kind: 'lock', lockedSquare: tappedSquare };
  }

  return { kind: 'ignore' };
}

/**
 * Awards the "Ironman" laurel badge when a match is won with Touch-Move Ironman enabled.
 */
export function shouldAwardIronmanLaurel(
  result: MatchResult,
  ironmanTouchMove?: boolean,
): boolean {
  return result === 'win' && Boolean(ironmanTouchMove);
}

/** Whether this move takes a pawn to the last row. */
export function isPromotion(chess: Chess, from: Square, to: Square): boolean {
  const piece = chess.get(from);
  return piece?.type === 'p' && to[1] === (piece.color === 'w' ? '8' : '1');
}
