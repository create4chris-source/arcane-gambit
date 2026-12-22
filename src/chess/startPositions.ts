import { Chess, DEFAULT_POSITION, validateFen, type Color, type Square } from 'chess.js';

export const START_FEN = DEFAULT_POSITION;
export const EMPTY_BOARD_FEN = '8/8/8/8/8/8/8/8 w - - 0 1';

export type StartId = 'normal' | 'shuffle' | 'no_queen' | 'no_rook' | 'pawn_war' | 'paste';

export const START_CHOICES: { id: StartId; name: string; detail: string }[] = [
  { id: 'normal', name: 'Normal', detail: 'The usual starting position' },
  { id: 'shuffle', name: 'Shuffled pieces', detail: 'Chess960 back row, without castling' },
  { id: 'no_queen', name: 'Bot gives a queen', detail: 'The bot starts without its queen' },
  { id: 'no_rook', name: 'Bot gives a rook', detail: 'The bot starts one rook down' },
  { id: 'pawn_war', name: 'Pawn battle', detail: 'Only kings and pawns' },
  { id: 'paste', name: 'Your own position', detail: 'Place the pieces yourself' },
];

/** One of the 960 back rows: bishops on opposite colours, king between the rooks. */
export function shuffledBackRow(random: () => number = Math.random): string {
  const row: string[] = Array(8).fill('');
  const place = (piece: string, open: number[]) => {
    row[open[Math.floor(random() * open.length)]] = piece;
  };
  const free = () => row.flatMap((p, i) => (p ? [] : [i]));
  place('b', [0, 2, 4, 6]);
  place('b', [1, 3, 5, 7]);
  place('q', free());
  place('n', free());
  place('n', free());
  const [rook, king, otherRook] = free();
  row[rook] = 'r';
  row[king] = 'k';
  row[otherRook] = 'r';
  return row.join('');
}

/** The starting FEN for a choice, or null for the normal one. */
export function buildStartFen(id: StartId, playerColor: Color, random: () => number = Math.random): string | null {
  switch (id) {
    case 'shuffle': {
      const row = shuffledBackRow(random);
      return `${row}/pppppppp/8/8/8/8/PPPPPPPP/${row.toUpperCase()} w - - 0 1`;
    }
    case 'no_queen':
      return playerColor === 'w'
        ? 'rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
        : 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w KQkq - 0 1';
    case 'no_rook':
      return playerColor === 'w'
        ? '1nbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQk - 0 1'
        : 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/1NBQKBNR w Kkq - 0 1';
    case 'pawn_war':
      return '4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1';
    default:
      return null;
  }
}

/** Explains what is wrong with a pasted position, or returns null when it can be played. */
export function findPositionProblem(fen: string): string | null {
  const clean = fen.trim();
  const position = readPosition(clean);
  if (!position) return 'That is not a complete FEN code.';
  const chars = Object.values(position.pieces);
  if (['K', 'k'].some((king) => chars.filter((c) => c === king).length !== 1)) return 'Each side needs one king.';
  if (Object.entries(position.pieces).some(([square, c]) => 'pP'.includes(c) && '18'.includes(square[1])))
    return 'A pawn cannot stand on the first or last row.';
  if (chars.filter((c) => c < 'a').length > 16 || chars.filter((c) => c > 'a').length > 16)
    return 'A side cannot have more than 16 pieces.';
  if (!validateFen(clean).ok) return 'That is not a complete FEN code.';
  const chess = new Chess(clean);
  const waiting: Color = chess.turn() === 'w' ? 'b' : 'w';
  const king = chess.findPiece({ type: 'k', color: waiting })[0];
  if (king && chess.isAttacked(king, chess.turn()))
    return waiting === 'w' ? 'White is in check, so White has to move first.' : 'Black is in check, so Black has to move first.';
  if (chess.isGameOver()) return 'The game is already over in that position.';
  return null;
}

export interface Position {
  /** Square to FEN letter, such as { e1: 'K' }. */
  pieces: Record<string, string>;
  turn: Color;
}

/** Reads which piece stands where, even in a position that could not be played. */
export function readPosition(fen: string): Position | null {
  const [placement, turn] = fen.trim().split(/\s+/);
  const rows = (placement ?? '').split('/');
  if (rows.length !== 8) return null;
  const pieces: Record<string, string> = {};
  for (const [y, row] of rows.entries()) {
    let x = 0;
    for (const char of row) {
      if (/[1-8]/.test(char)) x += Number(char);
      else if (/[prnbqk]/i.test(char)) pieces[`${'abcdefgh'[x++]}${8 - y}`] = char;
      else return null;
    }
    if (x !== 8) return null;
  }
  return { pieces, turn: turn === 'b' ? 'b' : 'w' };
}

/** The FEN of a position. Kings and rooks on their home squares may still castle. */
export function writePosition(pieces: Position['pieces'], turn: Color): string {
  const rows = [8, 7, 6, 5, 4, 3, 2, 1].map((rank) =>
    [...'abcdefgh'].map((file) => pieces[`${file}${rank}`] ?? '1').join('').replace(/1+/g, (gap) => String(gap.length)),
  );
  const home = (king: Square, rook: Square, k: string, r: string) => pieces[king] === k && pieces[rook] === r;
  const castling =
    (home('e1', 'h1', 'K', 'R') ? 'K' : '') +
    (home('e1', 'a1', 'K', 'R') ? 'Q' : '') +
    (home('e8', 'h8', 'k', 'r') ? 'k' : '') +
    (home('e8', 'a8', 'k', 'r') ? 'q' : '');
  return `${rows.join('/')} ${turn} ${castling || '-'} - 0 1`;
}

/** The position a list of moves began from when it was not the normal one. */
export function getCustomStart(moves: { fenBefore: string }[]): string | null {
  const first = moves[0]?.fenBefore;
  return first && first !== DEFAULT_POSITION ? first : null;
}
