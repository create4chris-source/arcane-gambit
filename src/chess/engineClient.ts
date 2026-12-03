import { detectCriticalPosition, evaluatePlayedMove, findBotMove, searchPosition } from './engine';
import { detectTacticalMotif } from './motifs';
import type { CriticalPositionHint, TacticalMotif, WorkerRequest, WorkerResponse } from './types';

type PendingEntry = {
  resolve: (res: WorkerResponse) => void;
  reject: (err: Error) => void;
};

class ChessEngineClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingEntry>();

  private ensureWorker(): Worker | null {
    if (this.worker) return this.worker;
    if (typeof Worker === 'undefined') return null;
    try {
      const w = new Worker(new URL('./engine.worker.ts', import.meta.url), {
        type: 'module',
      });
      w.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const res = event.data;
        const entry = this.pending.get(res.id);
        if (!entry) return;
        this.pending.delete(res.id);
        if (res.type === 'error') {
          entry.reject(new Error(res.message));
        } else {
          entry.resolve(res);
        }
      };
      w.onerror = () => {
        // Fallback smoothly if worker fails to initialize
        this.worker = null;
      };
      this.worker = w;
      return w;
    } catch {
      return null;
    }
  }

  private send(req: WorkerRequest): Promise<WorkerResponse> {
    const worker = this.ensureWorker();
    if (!worker) {
      // Synchronous fallback in non-worker environments
      return new Promise((resolve) => {
        setTimeout(() => {
          if (req.type === 'best_move') {
            const r = findBotMove(req.fen, req.botId);
            resolve({ id: req.id, type: 'best_move_result', ...r });
          } else if (req.type === 'evaluate_move') {
            const r = evaluatePlayedMove(req.fenBefore, req.moveUci, req.fenAfter, req.moveHistoryUci);
            resolve({ id: req.id, type: 'evaluate_move_result', ...r });
          } else if (req.type === 'detect_motifs') {
            const motif = detectTacticalMotif(req.fenBefore, req.moveUci, req.fenAfter);
            resolve({ id: req.id, type: 'detect_motifs_result', motif });
          } else if (req.type === 'detect_critical_position') {
            const hint = detectCriticalPosition(req.fen);
            resolve({ id: req.id, type: 'critical_position_result', hint });
          } else {
            const r = searchPosition(req.fen, req.depth ?? 3, 240, true, 0.7);
            resolve({
              id: req.id,
              type: 'eval_position_result',
              evalCp: r.scoreWhiteCp,
              mateIn: r.mateIn,
              bestMoveUci: r.bestUci,
              bestMoveSan: r.bestSan,
              depth: r.depthReached,
            });
          }
        }, 0);
      });
    }

    return new Promise((resolve, reject) => {
      this.pending.set(req.id, { resolve, reject });
      worker.postMessage(req);
    });
  }

  async getBotMove(fen: string, botId: string) {
    const id = this.nextId++;
    const res = await this.send({ id, type: 'best_move', fen, botId });
    if (res.type !== 'best_move_result') throw new Error('Unexpected response type');
    return res;
  }

  async evaluateMove(
    fenBefore: string,
    moveUci: string,
    fenAfter: string,
    moveHistoryUci: string[],
  ) {
    const id = this.nextId++;
    const res = await this.send({
      id,
      type: 'evaluate_move',
      fenBefore,
      moveUci,
      fenAfter,
      moveHistoryUci,
    });
    if (res.type !== 'evaluate_move_result') throw new Error('Unexpected response type');
    return res;
  }

  async detectMotif(
    fenBefore: string,
    moveUci: string,
    fenAfter: string,
  ): Promise<TacticalMotif | null> {
    const id = this.nextId++;
    const res = await this.send({
      id,
      type: 'detect_motifs',
      fenBefore,
      moveUci,
      fenAfter,
    });
    if (res.type !== 'detect_motifs_result') throw new Error('Unexpected response type');
    return res.motif;
  }

  async evaluatePosition(fen: string, depth = 3) {
    const id = this.nextId++;
    const res = await this.send({ id, type: 'eval_position', fen, depth });
    if (res.type !== 'eval_position_result') throw new Error('Unexpected response type');
    return res;
  }

  async detectCriticalPosition(fen: string): Promise<CriticalPositionHint> {
    const id = this.nextId++;
    const res = await this.send({ id, type: 'detect_critical_position', fen });
    if (res.type !== 'critical_position_result') throw new Error('Unexpected response type');
    return res.hint;
  }

  terminate() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.pending.clear();
  }
}

export const engineClient = new ChessEngineClient();
