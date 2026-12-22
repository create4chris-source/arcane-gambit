import { Chess, DEFAULT_POSITION, validateFen, type Color } from 'chess.js';

export type StartId = 'normal' | 'shuffle' | 'no_queen' | 'no_rook' | 'pawn_war' | 'paste';

export const START_CHOICES: { id: StartId; name: string; detail: string }[] = [
  { id: 'normal', name: 'Normal', detail: 'The usual starting position' },
  { id: 'shuffle', name: 'Shuffled pieces', detail: 'Chess960 back row, without castling' },
  { id: 'no_queen', name: 'Bot gives a queen', detail: 'The bot starts without its queen' },
  { id: 'no_rook', name: 'Bot gives a rook', detail: 'The bot starts one rook down' },
  { id: 'pawn_war', name: 'Pawn battle', detail: 'Only kings and pawns' },
  { id: 'paste', name: 'Your own position', detail: 'Paste a FEN code' },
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
  if (!clean) return 'Paste a FEN code first.';
  if (!validateFen(clean).ok) return 'That is not a complete FEN code.';
  const chess = new Chess(clean);
  if (chess.isGameOver()) return 'The game is already over in that position.';
  const waiting: Color = chess.turn() === 'w' ? 'b' : 'w';
  const king = chess.findPiece({ type: 'k', color: waiting })[0];
  if (king && chess.isAttacked(king, chess.turn())) return 'The side that just moved is still in check.';
  return null;
}

/** The position a list of moves began from when it was not the normal one. */
export function getCustomStart(moves: { fenBefore: string }[]): string | null {
  const first = moves[0]?.fenBefore;
  return first && first !== DEFAULT_POSITION ? first : null;
}
