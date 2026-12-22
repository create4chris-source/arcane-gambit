/**
 * Transport-agnostic UCI driver for Stockfish.
 * Browser: talks to a Web Worker. Node (tests/scripts): talks to a child process.
 *
 * The engine can only search one position at a time, so every request goes through a queue.
 * Background analysis (run while the player is thinking) is cut short the moment something
 * more urgent arrives, which is what lets a move be graded almost instantly.
 */
export interface UciTransport {
  post: (command: string) => void;
  onLine: (handler: (line: string) => void) => void;
  terminate: () => void;
}

export interface EngineLine {
  uci: string;
  /** Centipawns from the side to move's perspective. Mates are mapped near ±MATE_CP. */
  cp: number;
  /** Moves until mate: positive = side to move mates, negative = side to move gets mated. */
  mate: number | null;
  depth: number;
  pv: string[];
}

export interface SearchOutcome {
  lines: EngineLine[];
  bestMove: string | null;
  depth: number;
}

export interface SearchRequest {
  fen: string;
  /** When given, the position is sent as startpos + moves so the engine can see repetitions. */
  historyUci?: string[];
  moveTimeMs: number;
  depth?: number;
  multiPv?: number;
  /** Null/undefined = full strength. */
  limitElo?: number | null;
}

export const MATE_CP = 100000;
/** Depth at which a cut-short background analysis is considered trustworthy. */
export const TRUSTED_DEPTH = 12;
const CACHE_LIMIT = 80;

interface Job {
  request: SearchRequest;
  background: boolean;
  started: boolean;
  startedAt: number;
  stopSent: boolean;
  /** Once set, stop as soon as this depth is complete. */
  stopAtDepth: number | null;
  lines: Map<number, EngineLine>;
  completed: EngineLine[];
  resolve: (outcome: SearchOutcome) => void;
  reject: (err: Error) => void;
  promise: Promise<SearchOutcome>;
}

export function parseInfoLine(line: string): { multipv: number; line: EngineLine } | null {
  if (!line.startsWith('info ') || line.includes('bound ')) return null;
  const depth = /\bdepth (\d+)/.exec(line);
  const score = /\bscore (cp|mate) (-?\d+)/.exec(line);
  const pv = /\bpv (.+)$/.exec(line);
  if (!depth || !score || !pv) return null;
  const multipv = /\bmultipv (\d+)/.exec(line);
  const moves = pv[1].trim().split(/\s+/);
  const value = parseInt(score[2], 10);
  const isMate = score[1] === 'mate';
  return {
    multipv: multipv ? parseInt(multipv[1], 10) : 1,
    line: {
      uci: moves[0],
      cp: isMate ? (value > 0 ? MATE_CP - value : -MATE_CP - value) : value,
      mate: isMate ? value : null,
      depth: parseInt(depth[1], 10),
      pv: moves,
    },
  };
}

export class UciEngine {
  private queue: Job[] = [];
  private active: Job | null = null;
  private readonly ready: Promise<void>;
  private markReady: () => void = () => {};
  private dead: Error | null = null;
  private analysisCache = new Map<string, SearchOutcome>();
  private analysisJobs = new Map<string, Job>();

  constructor(private readonly transport: UciTransport) {
    this.ready = new Promise((resolve) => {
      this.markReady = resolve;
    });
    transport.onLine((line) => this.handleLine(line));
    transport.post('uci');
    transport.post('setoption name Hash value 32');
    transport.post('isready');
  }

  whenReady(): Promise<void> {
    return this.ready;
  }

  get isDown(): boolean {
    return this.dead !== null;
  }

  /** Rejects everything outstanding; used when the worker crashes or fails to load. */
  fail(err: Error): void {
    if (this.dead) return;
    this.dead = err;
    const jobs = this.active ? [this.active, ...this.queue] : [...this.queue];
    this.active = null;
    this.queue = [];
    this.analysisJobs.clear();
    for (const job of jobs) job.reject(err);
    this.transport.terminate();
  }

  search(request: SearchRequest): Promise<SearchOutcome> {
    return this.enqueue(request, false).promise;
  }

  /**
   * Full-strength top-3 analysis, cached per position. A foreground call for a position already
   * being analysed in the background joins that search rather than starting again.
   */
  analyse(fen: string, moveTimeMs: number, background = false): Promise<SearchOutcome> {
    const cached = this.analysisCache.get(fen);
    if (cached) return Promise.resolve(cached);

    const running = this.analysisJobs.get(fen);
    if (running) {
      if (!background && running.background) {
        running.background = false;
        if (running.started) {
          running.stopAtDepth = TRUSTED_DEPTH;
          this.maybeStop(running);
        } else {
          running.request.moveTimeMs = Math.min(running.request.moveTimeMs, moveTimeMs);
          this.cutBackgroundWork();
        }
      }
      return running.promise;
    }

    const job = this.enqueue({ fen, moveTimeMs, multiPv: 3 }, background);
    this.analysisJobs.set(fen, job);
    const settle = () => {
      if (this.analysisJobs.get(fen) === job) this.analysisJobs.delete(fen);
    };
    job.promise.then((outcome) => {
      settle();
      // A search that was cut off very early is fine as a stopgap but not worth remembering.
      if (outcome.depth >= 8 || outcome.lines[0]?.mate != null) {
        this.analysisCache.set(fen, outcome);
        if (this.analysisCache.size > CACHE_LIMIT) {
          const oldest = this.analysisCache.keys().next().value;
          if (oldest !== undefined) this.analysisCache.delete(oldest);
        }
      }
    }, settle);
    return job.promise;
  }

  private enqueue(request: SearchRequest, background: boolean): Job {
    let resolve!: Job['resolve'];
    let reject!: Job['reject'];
    const promise = new Promise<SearchOutcome>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    const job: Job = {
      request: { ...request },
      background,
      started: false,
      startedAt: 0,
      stopSent: false,
      stopAtDepth: null,
      lines: new Map(),
      completed: [],
      resolve,
      reject,
      promise,
    };
    if (this.dead) {
      reject(this.dead);
      return job;
    }
    if (background) {
      this.queue.push(job);
    } else {
      const firstBackground = this.queue.findIndex((j) => j.background);
      if (firstBackground === -1) this.queue.push(job);
      else this.queue.splice(firstBackground, 0, job);
      this.cutBackgroundWork();
    }
    void this.ready.then(() => this.pump());
    return job;
  }

  private cutBackgroundWork(): void {
    if (this.active?.background) this.stop(this.active);
  }

  private stop(job: Job): void {
    if (job.stopSent) return;
    job.stopSent = true;
    this.transport.post('stop');
  }

  private maybeStop(job: Job): void {
    if (job.stopAtDepth !== null && (job.completed[0]?.depth ?? 0) >= job.stopAtDepth) {
      this.stop(job);
    }
  }

  private pump(): void {
    if (this.active || this.dead) return;
    // Promote anything that turned urgent while it waited behind other background work.
    const urgent = this.queue.findIndex((j) => !j.background);
    const job = urgent > 0 ? this.queue.splice(urgent, 1)[0] : this.queue.shift();
    if (!job) return;
    this.active = job;
    job.started = true;
    job.startedAt = Date.now();

    const { fen, historyUci, moveTimeMs, depth, multiPv = 1, limitElo } = job.request;
    const post = this.transport.post;
    post(`setoption name MultiPV value ${multiPv}`);
    post(`setoption name UCI_LimitStrength value ${limitElo ? 'true' : 'false'}`);
    if (limitElo) post(`setoption name UCI_Elo value ${limitElo}`);
    post(
      historyUci
        ? `position startpos${historyUci.length ? ` moves ${historyUci.join(' ')}` : ''}`
        : `position fen ${fen}`,
    );
    post(`go movetime ${Math.round(moveTimeMs)}${depth ? ` depth ${depth}` : ''}`);
  }

  private handleLine(line: string): void {
    if (line === 'readyok') {
      this.markReady();
      return;
    }
    const job = this.active;
    if (!job) return;

    if (line.startsWith('info ')) {
      const parsed = parseInfoLine(line);
      if (!parsed) return;
      // Only publish a depth once every requested line has reached it, so scores stay comparable.
      const previous = job.lines.get(1);
      if (parsed.multipv === 1 && previous && previous.depth !== parsed.line.depth) {
        job.completed = [...job.lines.values()];
        job.lines.clear();
      }
      job.lines.set(parsed.multipv, parsed.line);
      this.maybeStop(job);
      return;
    }

    if (line.startsWith('bestmove')) {
      this.active = null;
      const partial = [...job.lines.values()];
      const lines =
        partial.length >= job.completed.length && partial.length > 0 ? partial : job.completed;
      const token = line.split(/\s+/)[1];
      job.resolve({
        lines,
        bestMove: token && token !== '(none)' ? token : null,
        depth: lines[0]?.depth ?? 0,
      });
      this.pump();
    }
  }
}
