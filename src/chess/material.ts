import { Chess, DEFAULT_POSITION, type PieceSymbol } from 'chess.js';

export type CapturablePiece = Exclude<PieceSymbol, 'k'>;

export const PIECE_ORDER: CapturablePiece[] = ['q', 'r', 'b', 'n', 'p'];


const PIECE_VALUES: Record<CapturablePiece, number> = {
  q: 9,
  r: 5,
  b: 3,
  n: 3,
  p: 1,
};

export interface MaterialState {
  /** Black pieces captured by White, ordered Q -> R -> B -> N -> P */
  capturedByWhite: CapturablePiece[];
  /** White pieces captured by Black, ordered Q -> R -> B -> N -> P */
  capturedByBlack: CapturablePiece[];
  whiteScore: number;
  blackScore: number;
  /** Positive when White leads in material, negative when Black leads */
  advantage: number;
}

/**
 * Computes captured piece silhouettes and live material balance purely from any FEN.
 * Handles pawn promotions gracefully without ever yielding negative capture counts.
 */
export function computeMaterialState(fen: string, startFen = DEFAULT_POSITION): MaterialState {
  const pieces = startFen.split(' ')[0];
  const startCount = (piece: string) => pieces.split(piece).length - 1;
  const chess = new Chess(fen);
  const board = chess.board();

  const onBoardW: Record<CapturablePiece, number> = { q: 0, r: 0, b: 0, n: 0, p: 0 };
  const onBoardB: Record<CapturablePiece, number> = { q: 0, r: 0, b: 0, n: 0, p: 0 };

  let whiteScore = 0;
  let blackScore = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq || sq.type === 'k') continue;
      const t = sq.type as CapturablePiece;
      if (sq.color === 'w') {
        onBoardW[t]++;
        whiteScore += PIECE_VALUES[t];
      } else {
        onBoardB[t]++;
        blackScore += PIECE_VALUES[t];
      }
    }
  }

  const capturedByWhite: CapturablePiece[] = [];
  const capturedByBlack: CapturablePiece[] = [];

  for (const piece of PIECE_ORDER) {
    const missingBlack = Math.max(0, startCount(piece) - onBoardB[piece]);
    for (let i = 0; i < missingBlack; i++) {
      capturedByWhite.push(piece);
    }
    const missingWhite = Math.max(0, startCount(piece.toUpperCase()) - onBoardW[piece]);
    for (let i = 0; i < missingWhite; i++) {
      capturedByBlack.push(piece);
    }
  }

  return {
    capturedByWhite,
    capturedByBlack,
    whiteScore,
    blackScore,
    advantage: whiteScore - blackScore,
  };
}
