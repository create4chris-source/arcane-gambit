import { Chess, type Color, type Move } from 'chess.js';
import type { MoveEvaluationOutput } from './engine';
import { computeReviewAnalytics } from './review';
import type { EvaluatedMove, MatchSummary } from './types';

export interface ImportedGame {
  moves: Move[];
  pgn: string;
  whiteName: string;
  blackName: string;
  result: 'win' | 'loss' | 'draw'; // from White's side, as in pass-and-play games
  resultReason: string;
}

const MAX_PLIES = 400;

/** Reads one game from PGN text, throwing a message fit to show the player. */
export function parseImportedGame(text: string): ImportedGame {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('Paste a game first.');
  if (/^https?:\/\/\S+$/.test(trimmed)) {
    throw new Error('That is a link. Open the game there, copy its PGN, and paste that here.');
  }
  // A download can hold many games; review the first
  const second = trimmed.indexOf('[Event ', 1);
  const pgn = second > 0 ? trimmed.slice(0, second).trim() : trimmed;

  const chess = new Chess();
  try {
    chess.loadPgn(pgn);
  } catch {
    throw new Error('Could not read this game. Check that you copied the whole PGN. Variants are not supported.');
  }
  const moves = chess.history({ verbose: true });
  if (moves.length === 0) throw new Error('This PGN has no moves.');
  if (moves.length > MAX_PLIES) throw new Error('This game is too long to review here.');

  const headers = chess.getHeaders();
  const name = (value: string | undefined, fallback: string) =>
    value && value !== '?' ? value.slice(0, 40) : fallback;
  const whiteName = name(headers.White, 'White');
  const blackName = name(headers.Black, 'Black');

  const winner: Color | null = chess.isCheckmate()
    ? chess.turn() === 'w'
      ? 'b'
      : 'w'
    : headers.Result === '1-0'
      ? 'w'
      : headers.Result === '0-1'
        ? 'b'
        : null;
  const decided = winner !== null || headers.Result === '1/2-1/2' || chess.isGameOver();
  return {
    moves,
    pgn,
    whiteName,
    blackName,
    result: winner === 'w' ? 'win' : winner === 'b' ? 'loss' : 'draw',
    resultReason: winner
      ? `${chess.isCheckmate() ? 'Checkmate · ' : ''}${winner === 'w' ? whiteName : blackName} wins`
      : decided
        ? 'Draw'
        : 'Unfinished game',
  };
}

type Evaluate = (
  fenBefore: string,
  moveUci: string,
  fenAfter: string,
  historyUci: string[],
) => Promise<MoveEvaluationOutput>;

/** Grades every move and builds the same review a game played here gets. Null if cancelled. */
export async function reviewImportedGame(
  game: ImportedGame,
  playerColor: Color,
  evaluate: Evaluate,
  onProgress: (done: number, total: number) => void,
  isCancelled: () => boolean,
): Promise<MatchSummary | null> {
  const graded: EvaluatedMove[] = [];
  const historyUci: string[] = [];
  let openingName = '';
  for (const move of game.moves) {
    if (isCancelled()) return null;
    const uci = move.from + move.to + (move.promotion ?? '');
    historyUci.push(uci);
    const result = await evaluate(move.before, uci, move.after, [...historyUci]);
    if (result.openingName) openingName = result.openingName;
    const after = new Chess(move.after);
    graded.push({
      ply: graded.length + 1,
      color: move.color,
      san: move.san,
      uci,
      from: move.from,
      to: move.to,
      piece: move.piece,
      captured: move.captured,
      promotion: move.promotion,
      fenBefore: move.before,
      fenAfter: move.after,
      classification: result.classification,
      evalBeforeCp: result.evalBeforeCp,
      evalAfterCp: result.evalAfterCp,
      mateIn: result.mateIn,
      cpLoss: result.cpLoss,
      accuracy: result.accuracy,
      bestMoveUci: result.bestMoveUci,
      bestMoveSan: result.bestMoveSan,
      explanation: result.explanation,
      openingName: result.openingName,
      isCheck: after.isCheck(),
      isCheckmate: after.isCheckmate(),
      isCastle: move.isKingsideCastle() || move.isQueensideCastle(),
      isEnPassant: move.isEnPassant(),
      isDraw: after.isDraw(),
    });
    onProgress(graded.length, game.moves.length);
  }

  const analytics = computeReviewAnalytics(graded);
  return {
    id: `import_${Date.now()}`,
    dateIso: new Date().toISOString(),
    mode: 'analysis',
    botId: null,
    botName: playerColor === 'w' ? game.blackName : game.whiteName,
    botElo: 0,
    playerColor,
    result: game.result,
    resultReason: game.resultReason,
    pgn: game.pgn,
    whiteAccuracy: analytics.whiteAccuracy,
    blackAccuracy: analytics.blackAccuracy,
    eloBefore: 0,
    eloAfter: 0,
    eloDelta: 0,
    totalPlies: graded.length,
    openingName,
    moves: graded,
    whiteName: game.whiteName,
    blackName: game.blackName,
    unrated: undefined,
  };
}
