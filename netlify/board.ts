/**
 * The weekly leaderboard. Every score is one stored item whose name holds everything the list needs:
 *   week / board / upside-down score / player / nickname
 * One listing therefore returns the whole week already sorted, and two players saving at the same
 * moment cannot overwrite each other. Nothing else about a player is kept, and old weeks are deleted.
 */
import { isForeignPage } from '../api/push';
import {
  BOARD_IDS,
  BOARD_ROWS,
  isBoardSecret,
  isPossibleScore,
  nicknameProblem,
  playerIdOf,
  tidyNickname,
  weekBefore,
  weekOf,
  type BoardId,
  type BoardRow,
  type WeeklyBoards,
} from '../src/services/boardRules';

export interface BoardStore {
  /** Names of all items that start with the prefix. */
  list(prefix: string): Promise<string[]>;
  add(name: string): Promise<void>;
  remove(name: string): Promise<void>;
}

const HEADERS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const FULL_WEEK = 20_000;

const answer = (body: unknown, status = 200, extra: Record<string, string> = { 'Cache-Control': 'no-store' }) =>
  new Response(JSON.stringify(body), { status, headers: { ...HEADERS, ...extra } });

interface Item extends BoardRow {
  key: string;
  board: BoardId;
}

const toText = (name: string) => Buffer.from(name, 'utf8').toString('base64url');
const itemKey = (week: string, board: BoardId, score: number, id: string, name: string) =>
  `${week}/${board}/${String(9999 - score).padStart(4, '0')}/${id}/${toText(name)}`;

function readKey(key: string): Item | null {
  const [, board, flipped, id, text] = key.split('/');
  if (!(BOARD_IDS as readonly string[]).includes(board) || !/^\d{4}$/.test(flipped ?? '') || !id || !text) return null;
  return { key, board: board as BoardId, score: 9999 - Number(flipped), id, name: Buffer.from(text, 'base64url').toString('utf8') };
}

const readWeek = async (store: BoardStore, week: string): Promise<Item[]> =>
  (await store.list(`${week}/`)).map(readKey).filter((item): item is Item => item !== null);

/** Best first, one row per player. */
function rank(items: Item[], board: BoardId): BoardRow[] {
  const seen = new Set<string>();
  return items
    .filter((item) => item.board === board)
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1))
    .filter((item) => !seen.has(item.id) && seen.add(item.id))
    .map(({ id, name, score }) => ({ id, name, score }));
}

function summarise(week: string, items: Item[], before: Item[]): WeeklyBoards {
  const each = <T>(make: (board: BoardId) => T) =>
    Object.fromEntries(BOARD_IDS.map((board) => [board, make(board)])) as Record<BoardId, T>;
  const ranked = each((board) => rank(items, board));
  return {
    week,
    boards: each((board) => ranked[board].slice(0, BOARD_ROWS)),
    counts: each((board) => ranked[board].length),
    last: each((board) => rank(before, board).slice(0, 3)),
  };
}

async function deleteOldWeeks(store: BoardStore, week: string): Promise<void> {
  const keep = [week, weekBefore(week)];
  const old = (await store.list('')).filter((key) => !keep.includes(key.split('/')[0]));
  await Promise.all(old.slice(0, 500).map((key) => store.remove(key)));
}

export async function handleBoard(request: Request, store: BoardStore, now = Date.now()): Promise<Response> {
  try {
    return await answerBoard(request, store, now);
  } catch (error) {
    // The sender only learns that it failed. The details stay in the server's log
    console.error(error);
    return answer({ error: 'server' }, 500);
  }
}

async function answerBoard(request: Request, store: BoardStore, now: number): Promise<Response> {
  const week = weekOf(now);
  if (request.method === 'GET') {
    const [items, before] = await Promise.all([readWeek(store, week), readWeek(store, weekBefore(week))]);
    // Shared by everyone for a minute, so a busy day costs no more than a quiet one
    return answer(summarise(week, items, before), 200, {
      'Cache-Control': 'public, max-age=30',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=60, stale-while-revalidate=300',
    });
  }
  if (request.method !== 'POST') return answer({ error: 'method' }, 405);
  if (isForeignPage(request)) return answer({ error: 'origin' }, 403);

  const text = await request.text();
  if (text.length > 1000) return answer({ error: 'size' }, 413);
  let body: { secret?: unknown; name?: unknown; week?: unknown; scores?: Record<string, unknown>; leave?: unknown };
  try {
    body = JSON.parse(text) ?? {};
  } catch {
    return answer({ error: 'json' }, 400);
  }
  if (!isBoardSecret(body.secret)) return answer({ error: 'secret' }, 400);
  const id = await playerIdOf(body.secret);
  const [stored, before] = await Promise.all([readWeek(store, week), readWeek(store, weekBefore(week))]);

  if (body.leave === true) {
    await Promise.all([...stored, ...before].filter((item) => item.id === id).map((item) => store.remove(item.key)));
    return answer(summarise(week, stored.filter((item) => item.id !== id), before.filter((item) => item.id !== id)));
  }

  if (typeof body.name !== 'string' || nicknameProblem(body.name)) return answer({ error: 'name' }, 400);
  const name = tidyNickname(body.name);
  // Scores from a week that is over cannot enter the new one
  const scores = body.week === week && body.scores && typeof body.scores === 'object' ? body.scores : {};
  for (const board of BOARD_IDS) {
    if (scores[board] !== undefined && !isPossibleScore(board, scores[board])) return answer({ error: 'score' }, 400);
  }

  let items = stored;
  const isNewPlayer = !stored.some((item) => item.id === id);
  if (isNewPlayer && stored.length >= FULL_WEEK) return answer({ error: 'full' }, 503);
  for (const board of BOARD_IDS) {
    const mine = stored.filter((item) => item.id === id && item.board === board);
    const sent = scores[board] as number | undefined;
    const held = mine.length > 0 ? Math.max(...mine.map((item) => item.score)) : undefined;
    // A rush keeps the best run. The rating is whatever it is now.
    const score = board === 'rating' ? (sent ?? held) : Math.max(sent ?? 0, held ?? 0);
    if (!score) continue;
    const key = itemKey(week, board, score, id, name);
    if (mine.length === 1 && mine[0].key === key) continue;
    if (!mine.some((item) => item.key === key)) await store.add(key);
    await Promise.all(mine.filter((item) => item.key !== key).map((item) => store.remove(item.key)));
    items = [...items.filter((item) => !mine.includes(item)), { key, board, score, id, name }];
  }
  if (stored.length === 0) await deleteOldWeeks(store, week).catch(() => {});
  return answer(summarise(week, items, before));
}
