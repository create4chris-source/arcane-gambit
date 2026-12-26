/**
 * The player's own side of the weekly boards. Everything is counted on the phone first, whether or
 * not there is a connection, and only sent once the player has chosen a nickname.
 */
import { EMPTY_RUSH_BESTS } from '../chess/rush';
import type { BoardStanding, PlayerProfile, RushMode } from '../chess/types';
import {
  BOARD_IDS,
  BOARD_ROWS,
  isBoardSecret,
  isPossibleScore,
  nicknameProblem,
  RATED_FOR_BOARD,
  weekOf,
  type BoardScores,
  type WeeklyBoards,
} from './boardRules';

export const BOARD_SERVER = 'https://arcane-gambit-alerts.netlify.app/api/board';
const CACHE_KEY = 'arcane_gambit_v1_weekly_board';
const SENT_KEY = 'arcane_gambit_v1_weekly_sent';

export const EMPTY_STANDING: BoardStanding = { name: null, secret: null, changedAt: 0, week: '', best: EMPTY_RUSH_BESTS, rated: 0 };

/** The standing for the current week. A new week starts from nothing. */
export function thisWeek(standing: BoardStanding, now = Date.now()): BoardStanding {
  const week = weekOf(now);
  return standing.week === week ? standing : { ...standing, week, best: EMPTY_RUSH_BESTS, rated: 0 };
}

export function noteRush(standing: BoardStanding, mode: RushMode, score: number, now = Date.now()): BoardStanding {
  const current = thisWeek(standing, now);
  return score > current.best[mode] ? { ...current, best: { ...current.best, [mode]: score } } : current;
}

export function noteRated(standing: BoardStanding, now = Date.now()): BoardStanding {
  const current = thisWeek(standing, now);
  return { ...current, rated: current.rated + 1 };
}

/** What this week's boards should show for the player. */
export function scoresOf({ board, puzzleStats }: Pick<PlayerProfile, 'board' | 'puzzleStats'>, now = Date.now()): BoardScores {
  const { best, rated } = thisWeek(board, now);
  const all: BoardScores = { ...best, rating: rated >= RATED_FOR_BOARD ? puzzleStats.rating : 0 };
  return Object.fromEntries(BOARD_IDS.filter((id) => isPossibleScore(id, all[id])).map((id) => [id, all[id]]));
}

export function normalizeStanding(value: unknown): BoardStanding {
  const raw = (value && typeof value === 'object' ? value : {}) as Partial<BoardStanding>;
  const count = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
  const joined = typeof raw.name === 'string' && !nicknameProblem(raw.name) && isBoardSecret(raw.secret);
  return {
    name: joined ? raw.name! : null,
    secret: isBoardSecret(raw.secret) ? raw.secret : null,
    changedAt: count(raw.changedAt),
    week: typeof raw.week === 'string' ? raw.week : '',
    best: { three: count(raw.best?.three), five: count(raw.best?.five), survival: count(raw.best?.survival) },
    rated: count(raw.rated),
  };
}

/** Two phones of one player: the latest choice of name, and the better scores of the latest week. */
export function mergeStandings(a: BoardStanding, b: BoardStanding): BoardStanding {
  const who = b.changedAt > a.changedAt ? b : a;
  const [latest, other] = b.week > a.week ? [b, a] : [a, b];
  const same = latest.week === other.week;
  const top = (mode: RushMode) => Math.max(latest.best[mode], same ? other.best[mode] : 0);
  return {
    name: who.name,
    secret: who.secret,
    changedAt: who.changedAt,
    week: latest.week,
    best: { three: top('three'), five: top('five'), survival: top('survival') },
    rated: Math.max(latest.rated, same ? other.rated : 0),
  };
}

export const createBoardSecret = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

function isBoards(value: unknown): value is WeeklyBoards {
  const v = value as WeeklyBoards | null;
  return Boolean(
    v &&
      typeof v.week === 'string' &&
      BOARD_IDS.every(
        (id) =>
          Number.isInteger(v.counts?.[id]) &&
          [v.boards?.[id], v.last?.[id]].every(
            (rows) => Array.isArray(rows) && rows.every((r) => typeof r?.name === 'string' && typeof r.id === 'string' && Number.isInteger(r.score)),
          ),
      ),
  );
}

async function ask(init?: RequestInit): Promise<WeeklyBoards> {
  const response = await fetch(BOARD_SERVER, { ...init, signal: AbortSignal.timeout(12_000), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error(`Leaderboard answered ${response.status}`);
  const boards: unknown = await response.json();
  if (!isBoards(boards)) throw new Error('Leaderboard sent something else');
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(boards));
  } catch {
    // only a copy for reading offline
  }
  return boards;
}

export const fetchBoards = (): Promise<WeeklyBoards> => ask();
// Sent as plain text, which spares the browser a second request to ask for permission first
const post = (body: object) => ask({ method: 'POST', body: JSON.stringify(body) });
export const sendScores = (standing: BoardStanding, scores: BoardScores): Promise<WeeklyBoards> =>
  post({ secret: standing.secret, name: standing.name, week: weekOf(Date.now()), scores });
export const leaveBoards = (secret: string): Promise<WeeklyBoards> => post({ secret, leave: true });

/** The boards as last seen, for when there is no connection. */
export function readCachedBoards(now = Date.now()): WeeklyBoards | null {
  try {
    const boards: unknown = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
    return isBoards(boards) && boards.week === weekOf(now) ? boards : null;
  } catch {
    return null;
  }
}

/** Readers share a copy of the lists that can be a minute old. Scores already accepted are filled in. */
export function withOwnScores(boards: WeeklyBoards, id: string, name: string, scores: BoardScores): WeeklyBoards {
  const next = { ...boards, boards: { ...boards.boards }, counts: { ...boards.counts } };
  for (const board of BOARD_IDS) {
    const score = scores[board];
    const rows = boards.boards[board];
    const held = rows.find((row) => row.id === id);
    if (score === undefined || (held && held.name === name && (board === 'rating' ? held.score === score : held.score >= score))) continue;
    // Below a full list the row may simply not be shown
    if (!held && rows.length >= BOARD_ROWS && rows[rows.length - 1].score >= score) continue;
    next.boards[board] = [...rows.filter((row) => row.id !== id), { id, name, score }]
      .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1))
      .slice(0, BOARD_ROWS);
    if (!held) next.counts[board]++;
  }
  return next;
}

/** Remembers what the server already has, so nothing is sent twice. */
export const describeSent = (standing: BoardStanding, scores: BoardScores): string =>
  JSON.stringify([standing.secret, standing.name, weekOf(Date.now()), scores]);
export const readSent = (): string | null => {
  try {
    return localStorage.getItem(SENT_KEY);
  } catch {
    return null;
  }
};
export const writeSent = (sent: string): void => {
  try {
    localStorage.setItem(SENT_KEY, sent);
  } catch {
    // it will simply be sent again
  }
};
