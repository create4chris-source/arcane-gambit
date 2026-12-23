import { Chess, type Color } from 'chess.js';
import type { EvaluatedMove } from '../chess/types';
import type { LiveEnd } from './game';

/** Rebuilds a board and its move list from the moves of a live game, for when the app was closed. */
export function rebuildLiveBoard(uciMoves: string[]): { chess: Chess; moves: EvaluatedMove[] } {
  const chess = new Chess();
  const moves: EvaluatedMove[] = [];
  for (const uci of uciMoves) {
    const move = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    moves.push({
      ply: moves.length + 1,
      color: move.color,
      san: move.san,
      uci: move.lan,
      from: move.from,
      to: move.to,
      piece: move.piece,
      captured: move.captured,
      promotion: move.promotion,
      fenBefore: move.before,
      fenAfter: move.after,
      classification: 'good',
      evalBeforeCp: 0,
      evalAfterCp: 0,
      mateIn: null,
      cpLoss: 0,
      accuracy: 85,
      bestMoveUci: null,
      bestMoveSan: null,
      explanation: 'Not graded, because the app was closed when this move was played.',
      pending: true,
      isCheck: chess.isCheck(),
      isCheckmate: chess.isCheckmate(),
      isCastle: move.isKingsideCastle() || move.isQueensideCastle(),
      isEnPassant: move.isEnPassant(),
      isDraw: chess.isDraw(),
    });
  }
  return { chess, moves };
}

/** Endings that do not show on the board, in words. */
export function describeLiveEnd(end: LiveEnd, myColor: Color, myName: string, friendName: string): string {
  const loser = end.winner === myColor ? friendName : myName;
  if (end.reason === 'agreed') return 'Draw agreed';
  if (end.reason === 'time') return end.winner ? `${loser} ran out of time` : 'Time ran out. Draw, not enough pieces to win';
  return end.reason === 'left' ? `${loser} left the game` : `${loser} resigned`;
}
