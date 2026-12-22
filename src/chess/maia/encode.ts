import type { Chess, Move, PieceSymbol } from 'chess.js';

const PLANES = 112;
const HISTORY = 8;
const PER_BOARD = 13;
const PIECES: PieceSymbol[] = ['p', 'n', 'b', 'r', 'q', 'k'];

/** N, NE, E, SE, S, SW, W, NW, as files and ranks. */
const QUEEN_STEPS = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
const KNIGHT_STEPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];

/** Positions of a game from its first to its last, each as the first four fields of a FEN. */
export interface MaiaPosition {
  fens: string[];
  isStandardStart: boolean;
}

/** Describes the position the way the network was trained: always from the side to move, with the last eight positions. */
export function encodePosition({ fens, isStandardStart }: MaiaPosition): Float32Array {
  const planes = new Float32Array(PLANES * 64);
  const current = fens[fens.length - 1].split(' ');
  const us = current[1];
  const flip = us === 'b';
  const seen = fens.map((fen) => fen.split(' ').slice(0, 4).join(' '));
  for (let back = 0; back < HISTORY; back++) {
    let at = fens.length - 1 - back;
    if (at < 0) {
      if (isStandardStart) break;
      at = 0; // a game from a set position repeats its first board
    }
    const offset = back * PER_BOARD * 64;
    let square = 56;
    for (const char of fens[at].split(' ')[0]) {
      if (char === '/') square -= 16;
      else if (char >= '1' && char <= '8') square += Number(char);
      else {
        const isWhite = char < 'a';
        const type = PIECES.indexOf(char.toLowerCase() as PieceSymbol) + (isWhite === (us === 'w') ? 0 : 6);
        planes[offset + type * 64 + (flip ? square ^ 56 : square)] = 1;
        square++;
      }
    }
    if (seen.indexOf(seen[at]) < at) planes.fill(1, offset + 12 * 64, offset + 13 * 64);
  }
  const fill = (plane: number, value: number) => planes.fill(value, plane * 64, (plane + 1) * 64);
  const rights = flip ? ['q', 'k', 'Q', 'K'] : ['Q', 'K', 'q', 'k'];
  rights.forEach((right, i) => current[2].includes(right) && fill(104 + i, 1));
  if (flip) fill(108, 1);
  fill(109, Number(current[4]) || 0);
  fill(111, 1);
  return planes;
}

/** Where the network keeps the score of a move. */
export function moveIndex(move: Pick<Move, 'from' | 'to' | 'promotion'> & { isCastle?: boolean }, flip: boolean): number {
  const at = (square: string) => {
    const rank = Number(square[1]) - 1;
    return [square.charCodeAt(0) - 97, flip ? 7 - rank : rank];
  };
  const [fromFile, fromRank] = at(move.from);
  let [toFile] = at(move.to);
  const [, toRank] = at(move.to);
  // Castling is written as the king taking its own rook
  if (move.isCastle) toFile = toFile > fromFile ? 7 : 0;
  const [dx, dy] = [toFile - fromFile, toRank - fromRank];
  const square = fromRank * 8 + fromFile;
  let plane: number;
  if (move.promotion && move.promotion !== 'n') {
    plane = 64 + (dx + 1) * 3 + ['r', 'b', 'q'].indexOf(move.promotion);
  } else if (dx !== 0 && dy !== 0 && Math.abs(dx) !== Math.abs(dy)) {
    plane = 56 + KNIGHT_STEPS.findIndex(([x, y]) => x === dx && y === dy);
  } else {
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    plane = QUEEN_STEPS.findIndex(([x, y]) => x === Math.sign(dx) && y === Math.sign(dy)) * 7 + steps - 1;
  }
  return plane * 64 + square;
}

export interface MaiaChoice {
  uci: string;
  san: string;
  /** Share of players of this rating who would play it, from 0 to 1. */
  chance: number;
}

/** Turns raw scores into the chance of every legal move, most likely first. */
export function rankMoves(scores: Float32Array, chess: Chess): MaiaChoice[] {
  const flip = chess.turn() === 'b';
  const moves = chess.moves({ verbose: true });
  const raw = moves.map((m) => scores[moveIndex({ ...m, isCastle: m.isKingsideCastle() || m.isQueensideCastle() }, flip)]);
  const top = Math.max(...raw);
  const weights = raw.map((value) => Math.exp(value - top));
  const total = weights.reduce((sum, w) => sum + w, 0);
  return moves
    .map((m, i) => ({ uci: m.lan, san: m.san, chance: weights[i] / total }))
    .sort((a, b) => b.chance - a.chance);
}
