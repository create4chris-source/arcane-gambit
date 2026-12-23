import { Chess, DEFAULT_POSITION } from 'chess.js';
import { engineClient } from '../chess/engineClient';
import type { EvaluatedMove } from '../chess/types';

/**
 * Asks the engine whether a move that looks careless really is, so a sound sacrifice is never questioned.
 * When it takes too long the first impression stands.
 */
export async function confirmRisk(fen: string, uci: string, played: EvaluatedMove[]): Promise<boolean> {
  const isNormalGame = (played[0]?.fenBefore ?? fen) === DEFAULT_POSITION;
  const after = new Chess(fen);
  after.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  const patience = new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 900));
  const verdict = engineClient
    .evaluateMove(fen, uci, after.fen(), isNormalGame ? [...played.map((m) => m.uci), uci] : [], true)
    .then((grade) => grade.cpLoss >= 130)
    .catch(() => true);
  return Promise.race([verdict, patience]);
}
