import { createSeed, seededNumber } from './challenge';
import { CURATED_PUZZLES } from './puzzles';
import type { RushBests, RushMode, TacticalPuzzle } from './types';

export interface RushModeSpec {
  id: RushMode;
  name: string;
  seconds: number | null;
  detail: string;
}

export const RUSH_MODES: RushModeSpec[] = [
  { id: 'three', name: '3 minutes', seconds: 180, detail: 'Fast and short' },
  { id: 'five', name: '5 minutes', seconds: 300, detail: 'A little more time to think' },
  { id: 'survival', name: 'Survival', seconds: null, detail: 'No clock, only three mistakes' },
];

export const RUSH_STRIKES = 3;
export const EMPTY_RUSH_BESTS: RushBests = { three: 0, five: 0, survival: 0 };

export interface RushRun {
  mode: RushMode;
  /** Wall-clock end, or null in survival. */
  endsAt: number | null;
  score: number;
  strikes: number;
  results: { puzzle: TacticalPuzzle; solved: boolean }[];
  finished: boolean;
  /** Best score before this run started. */
  previousBest: number;
  /** Decides which puzzles come up, so a friend can get the same ones. */
  seed: string;
  /** The friend whose challenge this is. */
  rival: { name: string; score: number } | null;
  /** False when these puzzles were seen before, so the score is only for fun. */
  counts: boolean;
}

export function startRush(
  mode: RushMode,
  previousBest: number,
  now = Date.now(),
  { seed = createSeed(), rival = null, counts = true }: Partial<Pick<RushRun, 'seed' | 'rival' | 'counts'>> = {},
): RushRun {
  const { seconds } = RUSH_MODES.find((m) => m.id === mode)!;
  return {
    mode,
    endsAt: seconds === null ? null : now + seconds * 1000,
    score: 0,
    strikes: 0,
    results: [],
    finished: false,
    previousBest,
    seed,
    rival,
    counts,
  };
}

/** Records one puzzle. The third mistake, or answering after the bell, ends the run. */
export function recordRushResult(run: RushRun, puzzle: TacticalPuzzle, solved: boolean, now = Date.now()): RushRun {
  if (run.finished) return run;
  if (run.endsAt !== null && now > run.endsAt) return { ...run, finished: true };
  const strikes = run.strikes + (solved ? 0 : 1);
  return {
    ...run,
    score: run.score + (solved ? 1 : 0),
    strikes,
    results: [...run.results, { puzzle, solved }],
    finished: strikes >= RUSH_STRIKES,
  };
}

/** The puzzle this run shows next. */
export const nextRushPuzzle = (run: RushRun): TacticalPuzzle =>
  pickRushPuzzle(run.results.length, new Set(run.results.map((r) => r.puzzle.id)), CURATED_PUZZLES, () =>
    seededNumber(`${run.seed}:${run.results.length}`),
  );

/** Starts gently and gets harder with each puzzle. */
export function pickRushPuzzle(
  step: number,
  usedIds: Set<string>,
  pool: TacticalPuzzle[] = CURATED_PUZZLES,
  random: () => number = Math.random,
): TacticalPuzzle {
  const target = Math.min(2350, 600 + step * 34);
  const fresh = pool.filter((p) => !usedIds.has(p.id));
  const near = (fresh.length > 0 ? fresh : [...pool])
    .sort((a, b) => Math.abs(a.rating - target) - Math.abs(b.rating - target))
    .slice(0, 14);
  return near[Math.floor(random() * near.length)];
}
