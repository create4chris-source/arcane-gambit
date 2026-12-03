import { detectCriticalPosition, evaluatePlayedMove, findBotMove, searchPosition } from './engine';
import { detectTacticalMotif } from './motifs';
import type { WorkerRequest, WorkerResponse } from './types';

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  try {
    if (req.type === 'best_move') {
      const result = findBotMove(req.fen, req.botId);
      const response: WorkerResponse = {
        id: req.id,
        type: 'best_move_result',
        uci: result.uci,
        san: result.san,
        evalCp: result.evalCp,
        mateIn: result.mateIn,
        depth: result.depth,
        isBook: result.isBook,
        openingName: result.openingName,
      };
      self.postMessage(response);
      return;
    }

    if (req.type === 'evaluate_move') {
      const result = evaluatePlayedMove(
        req.fenBefore,
        req.moveUci,
        req.fenAfter,
        req.moveHistoryUci,
      );
      const response: WorkerResponse = {
        id: req.id,
        type: 'evaluate_move_result',
        ...result,
      };
      self.postMessage(response);
      return;
    }

    if (req.type === 'detect_motifs') {
      const motif = detectTacticalMotif(req.fenBefore, req.moveUci, req.fenAfter);
      const response: WorkerResponse = {
        id: req.id,
        type: 'detect_motifs_result',
        motif,
      };
      self.postMessage(response);
      return;
    }

    if (req.type === 'detect_critical_position') {
      const hint = detectCriticalPosition(req.fen);
      const response: WorkerResponse = {
        id: req.id,
        type: 'critical_position_result',
        hint,
      };
      self.postMessage(response);
      return;
    }

    if (req.type === 'eval_position') {
      const result = searchPosition(req.fen, req.depth ?? 3, 280, true, 0.7);
      const response: WorkerResponse = {
        id: req.id,
        type: 'eval_position_result',
        evalCp: result.scoreWhiteCp,
        mateIn: result.mateIn,
        bestMoveUci: result.bestUci,
        bestMoveSan: result.bestSan,
        depth: result.depthReached,
      };
      self.postMessage(response);
    }
  } catch (err) {
    const response: WorkerResponse = {
      id: req.id,
      type: 'error',
      message: err instanceof Error ? err.message : 'Chess engine worker error',
    };
    self.postMessage(response);
  }
};
