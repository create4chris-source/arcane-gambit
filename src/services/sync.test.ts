import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_PROFILE } from './storage';
import { mergeSaves, type GameStub, type PhoneSave } from './syncMerge';

const day = (n: number) => new Date(Date.UTC(2026, 0, n)).toISOString();
const game = (id: string, at: number, elo: number, counts = true): GameStub => ({
  id, at: day(at), counts, elo, result: elo > 0 ? 'win' : 'loss',
});
const phone = (device: string, games: GameStub[], over: Partial<PhoneSave['profile']> = {}): PhoneSave => ({
  device,
  savedAt: 1,
  games,
  profile: {
    ...DEFAULT_PROFILE,
    elo: 1000 + games.reduce((s, g) => s + (g.counts ? g.elo : 0), 0),
    gamesPlayed: games.filter((g) => g.counts).length,
    wins: games.filter((g) => g.counts && g.elo > 0).length,
    losses: games.filter((g) => g.counts && g.elo <= 0).length,
    ...over,
  },
});

test('games played apart on two phones are both counted, whichever phone syncs first', () => {
  const shared = [game('a', 1, 20), game('b', 2, 15)];
  const one = phone('one', [...shared, game('c', 3, -12)], { unlockedBadges: ['novice'] });
  const two = phone('two', [...shared, game('d', 4, 18), game('e', 5, 9), game('f', 6, 0, false)]);
  const first = mergeSaves(one, [two]);
  const second = mergeSaves(two, [one]);
  for (const merged of [first, second]) {
    assert.equal(merged.profile.elo, 1000 + 20 + 15 - 12 + 18 + 9);
    assert.equal(merged.profile.gamesPlayed, 5);
    assert.equal(merged.profile.wins + merged.profile.losses, 5);
    assert.deepEqual(merged.profile.unlockedBadges, ['novice']);
    assert.equal(merged.games.length, 6);
  }
  // Syncing again changes nothing
  assert.deepEqual(mergeSaves(first, [second]).profile, first.profile);
});

test('a phone that joins keeps one rating instead of adding two together', () => {
  const main = phone('main', Array.from({ length: 30 }, (_, i) => game(`m${i}`, i + 1, 10)));
  const other = phone('other', [game('x', 40, 25), game('y', 41, 25)]);
  const joined = mergeSaves(other, [main], true);
  assert.equal(joined.profile.elo, 1300);
  assert.equal(joined.profile.gamesPlayed, 32);
  assert.equal(joined.device, 'other');
  assert.equal(mergeSaves(main, [joined]).profile.elo, 1300);
});

test('games that dropped off a full list are not counted twice', () => {
  const all = Array.from({ length: 60 }, (_, i) => game(`g${String(i).padStart(2, '0')}`, i + 1, 5));
  const lead = { ...phone('lead', all), games: all.slice(20) };
  const behind = { ...phone('behind', all.slice(0, 30)) };
  assert.equal(mergeSaves(lead, [behind]).profile.gamesPlayed, 60);
});

test('settings stay with each phone, puzzles and streaks come together', () => {
  const stats = DEFAULT_PROFILE.puzzleStats;
  const a = phone('a', [], { puzzleStats: { ...stats, solvedIds: ['1', '2'], totalSolved: 2, currentStreak: 4, bestStreak: 4, lastSolvedDailyDate: '2026-12-21' } });
  const b = phone('b', [game('z', 1, 5)], {
    preferences: { ...DEFAULT_PROFILE.preferences, muted: true },
    puzzleStats: { ...stats, solvedIds: ['2', '3'], totalSolved: 2, currentStreak: 1, bestStreak: 6, lastSolvedDailyDate: '2026-12-10' },
  });
  const { profile } = mergeSaves(a, [b]);
  assert.equal(profile.preferences.muted, false);
  assert.deepEqual([...profile.puzzleStats.solvedIds].sort(), ['1', '2', '3']);
  assert.equal(profile.puzzleStats.currentStreak, 4);
  assert.equal(profile.puzzleStats.bestStreak, 6);
});

test('puzzle rating and personal bests come from the phone that did better', () => {
  const stats = DEFAULT_PROFILE.puzzleStats;
  const a = phone('a', [], { visionBest: 9, puzzleStats: { ...stats, rating: 1100, rated: 30, rushBest: { three: 12, five: 0, survival: 4 } } });
  const b = phone('b', [], { visionBest: 14, puzzleStats: { ...stats, rating: 950, rated: 3, rushBest: { three: 7, five: 9, survival: 0 } } });
  const { profile } = mergeSaves(b, [a]);
  assert.equal(profile.visionBest, 14);
  assert.equal(profile.puzzleStats.rating, 1100);
  assert.deepEqual(profile.puzzleStats.rushBest, { three: 12, five: 9, survival: 4 });
});
