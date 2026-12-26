import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleBoard, type BoardStore } from '../../netlify/board';
import { nicknameProblem, playerIdOf, RATED_FOR_BOARD, weekBefore, weekEnd, weekOf, type WeeklyBoards } from './boardRules';
import { EMPTY_STANDING, mergeStandings, normalizeStanding, noteRated, noteRush, scoresOf, withOwnScores } from './leaderboard';
import { DEFAULT_PROFILE } from './storage';

const TUESDAY = Date.parse('2026-12-22T10:00:00Z');
const WEEK = '2026-12-21';
const ADA = 'a'.repeat(32);
const BOLA = 'b'.repeat(32);

function memoryStore() {
  const items = new Set<string>();
  const store: BoardStore = {
    list: async (prefix) => [...items].filter((k) => k.startsWith(prefix)).sort(),
    add: async (name) => void items.add(name),
    remove: async (name) => void items.delete(name),
  };
  return { items, store };
}
const post = async (store: BoardStore, body: unknown, now = TUESDAY) => {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  const response = await handleBoard(new Request('https://x.test/api/board', { method: 'POST', body: text }), store, now);
  return { status: response.status, body: (await response.json()) as WeeklyBoards };
};
const get = async (store: BoardStore, now = TUESDAY) =>
  (await (await handleBoard(new Request('https://x.test/api/board'), store, now)).json()) as WeeklyBoards;

test('weeks run from Monday to Monday in UTC', () => {
  assert.equal(weekOf(TUESDAY), WEEK);
  assert.equal(weekOf(Date.parse('2026-12-21T00:00:00Z')), WEEK);
  assert.equal(weekOf(Date.parse('2026-12-20T23:59:59Z')), '2026-12-14');
  assert.equal(weekBefore(WEEK), '2026-12-14');
  assert.equal(weekOf(weekEnd(WEEK)), '2026-12-28');
});

test('nicknames: ordinary names pass, contact details and abuse do not', () => {
  for (const name of ['Ada', 'Nwankwo', 'Ashitu', 'Chinazim', 'Mumuni', 'Ọláyínká', 'Zoë 7', 'King_K']) {
    assert.equal(nicknameProblem(name), null, name);
  }
  assert.equal(nicknameProblem('A'), 'short');
  assert.equal(nicknameProblem('x'.repeat(17)), 'long');
  assert.equal(nicknameProblem('123'), 'letters');
  assert.equal(nicknameProblem('<b>Ada</b>'), 'letters');
  assert.equal(nicknameProblem('Ada 0803123'), 'private');
  assert.equal(nicknameProblem('ada.com'), 'private');
  assert.equal(nicknameProblem('fuck you'), 'rude');
  assert.equal(nicknameProblem('Adm1n'), 'rude');
});

test('the boards rank players, keep the best rush and the latest rating', async () => {
  const { items, store } = memoryStore();
  await post(store, { secret: ADA, name: 'Ada', week: WEEK, scores: { three: 12, rating: 1200 } });
  await post(store, { secret: BOLA, name: 'Bola', week: WEEK, scores: { three: 15 } });
  const { body } = await post(store, { secret: ADA, name: 'Ada', week: WEEK, scores: { three: 9, rating: 1150 } });
  assert.deepEqual(body.boards.three.map((r) => [r.name, r.score]), [['Bola', 15], ['Ada', 12]]);
  assert.deepEqual(body.boards.rating.map((r) => r.score), [1150]);
  assert.deepEqual(await get(store), body, 'a reader sees what the sender was told');
  assert.equal(items.size, 3, 'one stored item per player and board');
  assert.ok(![...items].some((k) => k.includes(ADA)), 'the secret is never stored');
  assert.equal(body.boards.three[1].id, await playerIdOf(ADA));

  const renamed = await post(store, { secret: ADA, name: 'Ada B', week: WEEK, scores: {} });
  assert.equal(renamed.body.boards.three[1].name, 'Ada B');
  assert.equal(items.size, 3);
});

test('leaving removes only that player, and a new week starts empty', async () => {
  const { items, store } = memoryStore();
  await post(store, { secret: ADA, name: 'Ada', week: WEEK, scores: { three: 12 } });
  await post(store, { secret: BOLA, name: 'Bola', week: WEEK, scores: { three: 15 } });
  const left = await post(store, { secret: BOLA, leave: true });
  assert.deepEqual(left.body.boards.three.map((r) => r.name), ['Ada']);

  const nextWeek = TUESDAY + 7 * 86_400_000;
  const fresh = await get(store, nextWeek);
  assert.equal(fresh.counts.three, 0);
  assert.deepEqual(fresh.last.three.map((r) => r.name), ['Ada']);
  const late = await post(store, { secret: BOLA, name: 'Bola', week: WEEK, scores: { three: 20 } }, nextWeek);
  assert.equal(late.body.counts.three, 0, 'a score from last week does not enter this one');
  await post(store, { secret: BOLA, name: 'Bola', week: weekOf(nextWeek + 7 * 86_400_000), scores: { three: 3 } }, nextWeek + 7 * 86_400_000);
  assert.ok(![...items].some((k) => k.startsWith(WEEK)), 'old weeks are deleted');
});

test('the server refuses what cannot be right', async () => {
  const { items, store } = memoryStore();
  const base = { secret: ADA, name: 'Ada', week: WEEK };
  for (const body of [
    'nonsense',
    'null',
    '[]',
    { ...base, secret: 'short', scores: { three: 5 } },
    { ...base, name: 'fuck', scores: { three: 5 } },
    { ...base, scores: { three: 500 } },
    { ...base, scores: { three: 5.5 } },
    { ...base, scores: { rating: 9000 } },
    { ...base, scores: { three: '5' } },
  ]) {
    assert.equal((await post(store, body)).status, 400, JSON.stringify(body));
  }
  assert.equal((await post(store, 'x'.repeat(2000))).status, 413);
  assert.equal(items.size, 0);
});

test('other websites cannot send scores, and a failure gives nothing away', async (t) => {
  const { items, store } = memoryStore();
  const body = JSON.stringify({ secret: ADA, name: 'Ada', week: WEEK, scores: { three: 5 } });
  const send = (origin: string) =>
    handleBoard(new Request('https://x.test/api/board', { method: 'POST', body, headers: { origin } }), store, TUESDAY);
  assert.equal((await send('https://evil.example')).status, 403);
  assert.equal(items.size, 0);
  assert.equal((await send('https://create4chris-source.github.io')).status, 200);

  t.mock.method(console, 'error', () => {});
  const broken = { ...store, list: async () => Promise.reject(new Error('private detail')) };
  const failed = await handleBoard(new Request('https://x.test/api/board'), broken, TUESDAY);
  assert.equal(failed.status, 500);
  assert.equal(await failed.text(), '{"error":"server"}');
});

test('the phone counts its own week, online or not', () => {
  let board = noteRush(EMPTY_STANDING, 'three', 8, TUESDAY);
  board = noteRush(board, 'three', 5, TUESDAY);
  assert.deepEqual(scoresOf({ ...DEFAULT_PROFILE, board }, TUESDAY), { three: 8 });
  for (let i = 0; i < RATED_FOR_BOARD; i++) board = noteRated(board, TUESDAY);
  assert.deepEqual(scoresOf({ ...DEFAULT_PROFILE, board }, TUESDAY), { three: 8, rating: DEFAULT_PROFILE.puzzleStats.rating });
  assert.deepEqual(scoresOf({ ...DEFAULT_PROFILE, board }, TUESDAY + 7 * 86_400_000), {});
  assert.deepEqual(normalizeStanding(undefined), EMPTY_STANDING);
  assert.equal(normalizeStanding({ name: 'Ada', secret: 'bad' }).name, null);
});

test('a score the server accepted is shown even in an older copy of the list', async () => {
  const { store } = memoryStore();
  await post(store, { secret: BOLA, name: 'Bola', week: WEEK, scores: { three: 15 } });
  const older = await get(store);
  const id = await playerIdOf(ADA);
  const { body } = await post(store, { secret: ADA, name: 'Ada', week: WEEK, scores: { three: 20 } });
  assert.deepEqual(withOwnScores(older, id, 'Ada', { three: 20 }), body);
  assert.deepEqual(withOwnScores(body, id, 'Ada', { three: 20 }), body);
  assert.equal(older.counts.three, 1, 'the copy itself is left alone');
});

test('two phones agree on one standing, and leaving on one is not undone by the other', () => {
  const here = { name: 'Ada', secret: ADA, changedAt: 5, week: WEEK, best: { three: 9, five: 0, survival: 4 }, rated: 6 };
  const there = { name: null, secret: ADA, changedAt: 9, week: WEEK, best: { three: 7, five: 11, survival: 0 }, rated: 2 };
  const both = mergeStandings(here, there);
  assert.deepEqual(both, mergeStandings(there, here));
  assert.deepEqual(both, { name: null, secret: ADA, changedAt: 9, week: WEEK, best: { three: 9, five: 11, survival: 4 }, rated: 6 });
  const old = { ...here, week: '2026-12-14', best: { three: 60, five: 60, survival: 60 }, rated: 50 };
  assert.deepEqual(mergeStandings(old, there).best, there.best, 'last week’s scores stay in last week');
});
