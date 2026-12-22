import { Chess } from 'chess.js';
import { detectCriticalPosition, evaluatePlayedMove, findBotMove, searchPosition, type MoveEvaluationOutput } from './engine';
import { detectTacticalMotif } from './motifs';
import { Analyst } from './analyst';
import { getBotById } from './bots';
import { askMaia } from './maia/client';
import { MATE_CP, UciEngine } from './uciEngine';
import type { CriticalPositionHint, TacticalMotif, WorkerRequest, WorkerResponse } from './types';

type PendingEntry = {
  resolve: (res: WorkerResponse) => void;
  reject: (err: Error) => void;
};

interface PositionEvaluation {
  evalCp: number;
  mateIn: number | null;
  bestMoveUci: string | null;
  bestMoveSan: string | null;
  depth: number;
}

const STOCKFISH_URL = `${import.meta.env?.BASE_URL ?? '/'}engine/stockfish-19-lite-single.js`;
const STOCKFISH_BOOT_TIMEOUT_MS = 20000;
/** Longer than any normal answer. Past this the engine is stuck and gets restarted. */
const STOCKFISH_ANSWER_TIMEOUT_S = 25;
/** A game does not wait longer than this for the first download. The built-in engine answers until it is done. */
const PATIENCE_MS = 1000;
/** After Stockfish fails to load, for example offline, it is tried again this much later. */
const STOCKFISH_RETRY_MS = 30000;

/** Loads Stockfish in its own worker. Resolves to null if it cannot run on this device. */
async function bootStockfish(): Promise<Analyst | null> {
  if (typeof Worker === 'undefined' || typeof WebAssembly === 'undefined') return null;
  let worker: Worker | null = null;
  try {
    const started = new Worker(STOCKFISH_URL);
    worker = started;
    const engine = new UciEngine({
      post: (command) => started.postMessage(command),
      onLine: (handler) => {
        started.onmessage = (event: MessageEvent<unknown>) => {
          if (typeof event.data === 'string') handler(event.data);
        };
      },
      terminate: () => started.terminate(),
    });
    const failed = new Promise<never>((_, reject) => {
      started.onerror = () => {
        const err = new Error('Stockfish worker failed');
        engine.fail(err);
        reject(err);
      };
    });
    failed.catch(() => {});
    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Stockfish took too long to start')), STOCKFISH_BOOT_TIMEOUT_MS);
    });
    timeout.catch(() => {});
    await Promise.race([engine.whenReady(), failed, timeout]);
    return new Analyst(engine);
  } catch {
    worker?.terminate();
    return null;
  }
}

/**
 * Front door to the chess engines. Stockfish does the thinking; the small built-in engine only
 * steps in when Stockfish cannot load or crashes, so a game never stalls.
 */
class ChessEngineClient {
  private analyst: Promise<Analyst | null> | null = null;
  private isReady = false;
  private hasWaited = false;

  /** Starts loading Stockfish early so the first move does not wait for it. */
  warmUp(): void {
    void this.getAnalyst();
  }

  /** Lets the engine study the position while the player thinks. */
  prepare(fen: string): void {
    void this.getAnalyst().then((analyst) => analyst?.prepare(fen));
  }

  private getAnalyst(): Promise<Analyst | null> {
    if (this.analyst) return this.analyst;
    const booting = bootStockfish();
    this.analyst = booting;
    void booting.then((analyst) => {
      this.isReady = Boolean(analyst);
      if (analyst) return;
      setTimeout(() => {
        if (this.analyst === booting) this.analyst = null;
      }, STOCKFISH_RETRY_MS);
    });
    return booting;
  }

  /** Waits a moment the first time only, so one slow download is not paid for on every move. */
  private async isStillLoading(): Promise<boolean> {
    const booting = this.getAnalyst().then(() => false);
    if (this.isReady) return false;
    const patience = this.hasWaited ? 0 : PATIENCE_MS;
    this.hasWaited = true;
    return Promise.race([booting, new Promise<boolean>((resolve) => setTimeout(() => resolve(true), patience))]);
  }

  private async withStockfish<T>(
    ask: (analyst: Analyst) => Promise<T>,
    fallback: () => Promise<T>,
  ): Promise<T> {
    const source = this.getAnalyst();
    const analyst = await source;
    if (!analyst) return fallback();
    let watchdog: ReturnType<typeof setInterval> | undefined;
    try {
      return await Promise.race([
        ask(analyst),
        new Promise<never>((_, reject) => {
          // Counted second by second, so time the phone spent asleep is not held against the engine
          let seconds = 0;
          watchdog = setInterval(() => {
            if (++seconds < STOCKFISH_ANSWER_TIMEOUT_S) return;
            analyst.shutDown();
            reject(new Error('Stockfish stopped answering'));
          }, 1000);
        }),
      ]);
    } catch {
      // A crashed engine is replaced, so the next question goes to a healthy one
      if (analyst.isDown && this.analyst === source) this.analyst = null;
      return fallback();
    } finally {
      clearInterval(watchdog);
    }
  }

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
        // Never leave a caller waiting on a dead worker
        this.worker = null;
        for (const entry of this.pending.values()) entry.reject(new Error('Engine worker failed'));
        this.pending.clear();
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

  async getBotMove(fen: string, botId: string, historyUci?: string[]) {
    const { maia } = getBotById(botId);
    if (maia) {
      const uci = await askMaia(maia, fen, historyUci ?? []);
      const move = uci && (await this.describeBotMove(fen, uci));
      if (move) return move;
    }
    if (await this.isStillLoading()) return this.fallbackBotMove(fen, botId);
    return this.withStockfish(
      (analyst) => analyst.botMove(fen, botId, historyUci),
      () => this.fallbackBotMove(fen, botId),
    );
  }

  /** A move chosen elsewhere, with the score the board shows after it. */
  private async describeBotMove(fen: string, uci: string) {
    const chess = new Chess(fen);
    const { san } = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    const after = chess.isGameOver()
      ? chess.isCheckmate()
        ? { evalCp: chess.turn() === 'b' ? MATE_CP : -MATE_CP, mateIn: chess.turn() === 'b' ? 1 : -1, depth: 0 }
        : { evalCp: 0, mateIn: null, depth: 0 }
      : await this.evaluatePosition(chess.fen()).catch(() => null);
    if (!after) return null;
    const { evalCp, mateIn, depth } = after;
    return { uci, san, evalCp, mateIn, depth, isBook: false, openingName: null };
  }

  private async fallbackBotMove(fen: string, botId: string) {
    const id = this.nextId++;
    try {
      const res = await this.send({ id, type: 'best_move', fen, botId });
      if (res.type === 'best_move_result' && res.uci) return res;
    } catch {
      // The worker died as well: think on the main thread rather than leave the game stuck
    }
    return findBotMove(fen, botId);
  }

  async evaluateMove(
    fenBefore: string,
    moveUci: string,
    fenAfter: string,
    moveHistoryUci: string[],
    /** Someone is waiting to go on with a game. */
    inPlay = false,
  ): Promise<MoveEvaluationOutput> {
    if (inPlay && (await this.isStillLoading())) return this.fallbackEvaluateMove(fenBefore, moveUci, fenAfter, moveHistoryUci);
    return this.withStockfish(
      (analyst) => analyst.evaluateMove(fenBefore, moveUci, fenAfter, moveHistoryUci),
      () => this.fallbackEvaluateMove(fenBefore, moveUci, fenAfter, moveHistoryUci),
    );
  }

  private async fallbackEvaluateMove(
    fenBefore: string,
    moveUci: string,
    fenAfter: string,
    moveHistoryUci: string[],
  ): Promise<MoveEvaluationOutput> {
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

  async evaluatePosition(fen: string) {
    return this.withStockfish<PositionEvaluation>(
      (analyst) => analyst.evaluatePosition(fen),
      () => this.fallbackEvaluatePosition(fen),
    );
  }

  private async fallbackEvaluatePosition(fen: string, depth = 3) {
    const id = this.nextId++;
    const res = await this.send({ id, type: 'eval_position', fen, depth });
    if (res.type !== 'eval_position_result') throw new Error('Unexpected response type');
    return res;
  }

  async detectCriticalPosition(fen: string): Promise<CriticalPositionHint> {
    return this.withStockfish(
      (analyst) => analyst.criticalPosition(fen),
      () => this.fallbackCriticalPosition(fen),
    );
  }

  private async fallbackCriticalPosition(fen: string): Promise<CriticalPositionHint> {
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
