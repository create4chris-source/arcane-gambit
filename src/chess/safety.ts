import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';

const WORTH: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
export const PIECE_WORDS: Record<PieceSymbol, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };

/** What is wrong with a move, in terms anyone can check on the board. */
export type MoveRisk =
  | { kind: 'mate' }
  | {
      kind: 'loss';
      piece: PieceSymbol;
      square: Square;
      by: PieceSymbol;
      from: Square;
      /** Pawns' worth that is lost once every sensible capture has been made. */
      cost: number;
      /** The piece that moved is the one in danger. */
      moved: boolean;
    };

const capturesOn = (chess: Chess, square: Square): Move[] =>
  chess
    .moves({ verbose: true })
    .filter((m) => m.to === square && m.captured)
    .sort((a, b) => WORTH[a.piece] - WORTH[b.piece]);

/** What the side to move wins on a square when both sides capture as long as it pays. */
function winOn(chess: Chess, square: Square): number {
  const [best] = capturesOn(chess, square);
  if (!best) return 0;
  chess.move(best);
  const gain = WORTH[best.captured!] - winOn(chess, square);
  chess.undo();
  return Math.max(0, gain);
}

/** The most expensive thing the side to move can win at once. */
function findBiggestLoss(chess: Chess, movedTo: Square): Extract<MoveRisk, { kind: 'loss' }> | null {
  let worst: Extract<MoveRisk, { kind: 'loss' }> | null = null;
  const seen = new Set<Square>();
  for (const capture of chess.moves({ verbose: true })) {
    if (!capture.captured || seen.has(capture.to) || WORTH[capture.captured] < 3) continue;
    seen.add(capture.to);
    const cost = winOn(chess, capture.to);
    if (cost < 2 || (worst && worst.cost >= cost)) continue;
    const [first] = capturesOn(chess, capture.to);
    worst = { kind: 'loss', piece: capture.captured, square: capture.to, by: first.piece, from: first.from, cost, moved: capture.to === movedTo };
  }
  return worst;
}

const allowsMate = (chess: Chess): boolean => chess.moves().some((san) => san.endsWith('#'));

/**
 * Looks one step ahead, the way a careful player does before letting go of a piece: can it simply be
 * taken, or is there checkmate next move? Null when nothing is wrong at first sight.
 */
export function findMoveRisk(fen: string, from: Square, to: Square, promotion?: PieceSymbol): MoveRisk | null {
  const chess = new Chess(fen);
  let move: Move;
  try {
    move = chess.move({ from, to, promotion });
  } catch {
    return null;
  }
  if (chess.isGameOver()) return null;
  if (allowsMate(chess)) {
    chess.undo();
    const canAvoid = chess.moves({ verbose: true }).some((other) => {
      chess.move(other);
      const safe = !allowsMate(chess);
      chess.undo();
      return safe;
    });
    return canAvoid ? { kind: 'mate' } : null;
  }
  const loss = findBiggestLoss(chess, to);
  if (!loss) return null;
  const won = (move.captured ? WORTH[move.captured] : 0) + (move.promotion ? WORTH[move.promotion] - 1 : 0);
  return loss.cost - won >= 2 ? { ...loss, cost: loss.cost - won } : null;
}

export function describeRisk(risk: MoveRisk, me: Color): { title: string; body: string } {
  if (risk.kind === 'mate') {
    return { title: 'That allows checkmate', body: `${me === 'w' ? 'Black' : 'White'} can checkmate you on the next move.` };
  }
  const piece = PIECE_WORDS[risk.piece];
  return risk.moved
    ? { title: `Your ${piece} can be taken there`, body: `The ${PIECE_WORDS[risk.by]} on ${risk.from} can take it.` }
    : { title: `Your ${piece} on ${risk.square} can be taken`, body: `The ${PIECE_WORDS[risk.by]} on ${risk.from} can take it after this move.` };
}
