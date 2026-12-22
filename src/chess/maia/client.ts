import type { MaiaReply, MaiaRequest } from './maia.worker';
import type { HumanLevel } from './pick';

/** Long enough for the first download on a slow connection, short enough that nobody gives up on the game. */
const FIRST_PATIENCE_MS = 12_000;
const PATIENCE_MS = 6_000;

let worker: Worker | null = null;
let nextId = 1;
const waiting = new Map<number, (uci: string | null) => void>();
const ready = new Set<HumanLevel>();

function getWorker(): Worker | null {
  if (worker || typeof Worker === 'undefined' || typeof DecompressionStream === 'undefined') return worker;
  try {
    worker = new Worker(new URL('./maia.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    return null;
  }
  worker.onmessage = ({ data }: MessageEvent<MaiaReply>) => {
    waiting.get(data.id)?.(data.uci);
    waiting.delete(data.id);
  };
  worker.onerror = () => {
    worker?.terminate();
    worker = null;
    for (const answer of waiting.values()) answer(null);
    waiting.clear();
  };
  return worker;
}

/** The move a person of this level might play, or null when the network cannot be used right now. */
export function askMaia(level: HumanLevel, fen: string, historyUci: string[]): Promise<string | null> {
  const target = getWorker();
  if (!target) return Promise.resolve(null);
  const id = nextId++;
  return new Promise((resolve) => {
    const timer = setTimeout(() => answer(null), ready.has(level) ? PATIENCE_MS : FIRST_PATIENCE_MS);
    const answer = (uci: string | null) => {
      clearTimeout(timer);
      waiting.delete(id);
      if (uci) ready.add(level);
      resolve(uci);
    };
    waiting.set(id, answer);
    target.postMessage({ id, level, fen, historyUci } satisfies MaiaRequest);
  });
}

/** Fetches the network ahead of the first move. */
export function prepareMaia(level: HumanLevel): void {
  if (!ready.has(level)) void askMaia(level, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', []);
}
