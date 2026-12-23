import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import type { EvaluatedMove, LastMoveVisual, MoveClassification } from './types';

const BOARD_FILES = 'abcdefgh';

/** Length of the full checkmate sequence: slow final approach, strike, falling army. */
export const CHECKMATE_CINEMATIC_MS = 5600;
/** When the mating piece arrives, on both boards. The CSS uses the same moment. */
export const CHECKMATE_IMPACT_MS = 1800;

/** How long a bot waits before replying so the grade of the player's move can be seen. */
export function getGradeHoldMs(classification: MoveClassification | undefined): number {
  switch (classification) {
    case 'brilliant':
      return 2300;
    case 'great':
    case 'blunder':
      return 1500;
    case 'mistake':
      return 1200;
    case 'best':
    case 'excellent':
      return 1050;
    case 'inaccuracy':
      return 950;
    default:
      return 750;
  }
}

export type SpecialMoveSfxKind =
  | 'checkmate'
  | 'draw'
  | 'promotion'
  | 'en_passant'
  | 'castle'
  | 'check'
  | 'capture'
  | 'slide';

export function findKingSquareOnBoard(chess: Chess, color: Color): Square | null {
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === 'k' && piece.color === color) {
        return (BOARD_FILES[c] + String(8 - r)) as Square;
      }
    }
  }
  return null;
}

/**
 * Derives the rook's origin and destination squares for a kingside or queenside castle.
 */
export function deriveCastlingRookSquares(
  from: Square,
  to: Square,
  color?: Color,
): { rookFrom: Square; rookTo: Square } | null {
  const rank = from[1];
  if (rank !== to[1] || (rank !== '1' && rank !== '8')) return null;
  const fromFile = from.charCodeAt(0) - 97;
  const toFile = to.charCodeAt(0) - 97;
  if (Math.abs(toFile - fromFile) !== 2) return null;

  const effRank = color ? (color === 'w' ? '1' : '8') : rank;
  if (toFile > fromFile) {
    // Kingside (O-O)
    return {
      rookFrom: `h${effRank}` as Square,
      rookTo: `f${effRank}` as Square,
    };
  }
  // Queenside (O-O-O)
  return {
    rookFrom: `a${effRank}` as Square,
    rookTo: `d${effRank}` as Square,
  };
}

/**
 * Derives the adjacent enemy pawn's square captured during an En Passant strike.
 * The capturing pawn moves from `from` (e.g. e5) to empty square `to` (e.g. d6);
 * the captured enemy pawn sits on `toFile + fromRank` (e.g. d5).
 */
export function deriveEnPassantCapturedSquare(from: Square, to: Square): Square {
  return `${to[0]}${from[1]}` as Square;
}

/**
 * Builds a complete LastMoveVisual payload from a chess.js position after a move.
 */
export function buildLastMoveVisual(
  chessAfter: Chess,
  executed: Move,
  nonce: number,
  classification?: MoveClassification,
): LastMoveVisual {
  const isCheckmate = chessAfter.isCheckmate();
  const isDraw = !isCheckmate && chessAfter.isDraw();
  const isCheck = chessAfter.isCheck();
  const isCastle = executed.flags.includes('k') || executed.flags.includes('q');
  const isEnPassant = executed.flags.includes('e');
  const castleRook = isCastle
    ? deriveCastlingRookSquares(executed.from, executed.to, executed.color)
    : null;

  return {
    from: executed.from,
    to: executed.to,
    color: executed.color,
    piece: executed.piece,
    captured: Boolean(executed.captured) || isEnPassant,
    capturedPiece: executed.captured,
    isCheck,
    isCheckmate,
    isDraw,
    isCastle,
    castleRookFrom: castleRook?.rookFrom ?? null,
    castleRookTo: castleRook?.rookTo ?? null,
    promotion: executed.promotion,
    isEnPassant,
    enPassantCapturedSquare: isEnPassant
      ? deriveEnPassantCapturedSquare(executed.from, executed.to)
      : null,
    defeatedKingSquare: isCheckmate ? findKingSquareOnBoard(chessAfter, chessAfter.turn()) : null,
    classification,
    nonce,
  };
}

/**
 * Determines which signature procedural sound effect should play for a move.
 */
export function getSpecialMoveSfxKind(move: {
  isCheckmate?: boolean;
  isDraw?: boolean;
  promotion?: PieceSymbol;
  isEnPassant?: boolean;
  isCastle?: boolean;
  isCheck?: boolean;
  captured?: boolean;
}): SpecialMoveSfxKind {
  if (move.isCheckmate) return 'checkmate';
  if (move.isDraw) return 'draw';
  if (move.promotion) return 'promotion';
  if (move.isEnPassant) return 'en_passant';
  if (move.isCastle) return 'castle';
  if (move.isCheck) return 'check';
  if (move.captured) return 'capture';
  return 'slide';
}

/** What a move did, read from the board right after it was played. */
export function readPlayedMove(chess: Chess, { color, san, from, to, piece, captured, promotion, flags }: Move) {
  const isCheckmate = chess.isCheckmate();
  return {
    color,
    san,
    from,
    to,
    piece,
    captured,
    promotion,
    isCheck: chess.isCheck(),
    isCheckmate,
    isDraw: !isCheckmate && chess.isDraw(),
    isCastle: flags.includes('k') || flags.includes('q'),
    isEnPassant: flags.includes('e'),
  };
}

export const getPlayedSfxKind = (played: ReturnType<typeof readPlayedMove>): SpecialMoveSfxKind =>
  getSpecialMoveSfxKind({ ...played, captured: Boolean(played.captured) });

/** How long the last move of a puzzle or lesson is left alone before its result is shown. */
export function getResultDelayMs(isCheckmate: boolean): number {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return isCheckmate ? 1600 : 500;
  return isCheckmate ? CHECKMATE_CINEMATIC_MS : 1500;
}

/**
 * Returns the delay before opening the Post-Game Review overlay so the
 * 1.4s slow-motion checkmate finisher or twilight draw transition can breathe.
 */
export function getGameEndDelayMs(
  isCheckmate: boolean,
  isDraw: boolean,
  reducedMotion: boolean,
): number {
  if (reducedMotion) return isCheckmate ? 1600 : 320; // the still CHECKMATE title needs time to be read
  if (isCheckmate) return CHECKMATE_CINEMATIC_MS;
  if (isDraw) return 820;
  return 550;
}

/** A move from a finished game, as the boards show the last move. */
export function showPlayedMove(move: EvaluatedMove, nonce: number): LastMoveVisual {
  const mated = move.isCheckmate ? new Chess(move.fenAfter) : null;
  const rook = move.isCastle ? deriveCastlingRookSquares(move.from, move.to, move.color) : null;
  return {
    from: move.from,
    to: move.to,
    color: move.color,
    piece: move.piece,
    captured: Boolean(move.captured) || Boolean(move.isEnPassant),
    capturedPiece: move.captured,
    isCheck: move.isCheck,
    isCheckmate: move.isCheckmate,
    isDraw: move.isDraw,
    isCastle: move.isCastle,
    castleRookFrom: rook?.rookFrom ?? null,
    castleRookTo: rook?.rookTo ?? null,
    promotion: move.promotion,
    isEnPassant: move.isEnPassant,
    enPassantCapturedSquare: move.isEnPassant ? deriveEnPassantCapturedSquare(move.from, move.to) : null,
    defeatedKingSquare: mated ? findKingSquareOnBoard(mated, mated.turn()) : null,
    classification: move.classification,
    nonce,
  };
}
