import type { Color, PieceSymbol, Square } from 'chess.js';
import type { EvaluatedMove } from './types';

/** Words for the board, for people who listen to the screen instead of looking at it. */
const PIECE_NAMES: Record<PieceSymbol, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};
const COLOR_NAMES: Record<Color, string> = { w: 'White', b: 'Black' };

export const describePiece = (piece: { color: Color; type: PieceSymbol }): string =>
  `${COLOR_NAMES[piece.color]} ${PIECE_NAMES[piece.type]}`;

export function describeMove(move: EvaluatedMove): string {
  const side = COLOR_NAMES[move.color];
  const parts = [
    move.isCastle
      ? `${side} castles ${move.to[0] === 'g' ? 'kingside' : 'queenside'}`
      : `${side} ${PIECE_NAMES[move.piece]} ${move.from} ${
          move.captured ? `takes ${PIECE_NAMES[move.captured]} on` : 'to'
        } ${move.to}`,
  ];
  if (move.isEnPassant) parts.push('en passant');
  if (move.promotion) parts.push(`becomes a ${PIECE_NAMES[move.promotion]}`);
  if (move.isCheckmate) parts.push('checkmate');
  else if (move.isDraw) parts.push('draw');
  else if (move.isCheck) parts.push('check');
  return parts.join(', ');
}

/** The square one step away in the direction of an arrow key, or null at the edge of the board. */
export function stepSquare(square: Square, key: string, orientation: Color): Square | null {
  const steps: Record<string, [number, number]> = {
    ArrowUp: [0, 1],
    ArrowDown: [0, -1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
  };
  const step = steps[key];
  if (!step) return null;
  const sign = orientation === 'w' ? 1 : -1;
  const file = square.charCodeAt(0) - 97 + step[0] * sign;
  const rank = Number(square[1]) + step[1] * sign;
  if (file < 0 || file > 7 || rank < 1 || rank > 8) return null;
  return `${String.fromCharCode(97 + file)}${rank}` as Square;
}
