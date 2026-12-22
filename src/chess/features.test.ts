import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeMove } from './classify';
import type { EngineLine } from './uciEngine';
import { Chess } from 'chess.js';
import { goTo, HOME_PLACES, HOME_TABS, START_PLACE } from '../components/home/places';
import { BOARD_COLORS, getBoardTheme } from '../services/themes';
import { getBotById, MATCH_MAX, MATCH_MIN, matchBotId } from './bots';
import { challengeHash, packSize, readChallenge } from './challenge';
import { DEFAULT_PROFILE } from '../services/storage';
import { missPuzzle } from './spacing';
import { canSuggestMoves, isFriendMode } from './help';
import { getGameStats } from './progress';
import { CURATED_PUZZLES, getMissedPuzzles, getThemeProgress, loadPuzzlePack, nextPuzzleRating, pickNextPracticePuzzle } from './puzzles';
import { nextRushPuzzle, pickRushPuzzle, recordRushResult, startRush } from './rush';
import {
  buildStartFen,
  EMPTY_BOARD_FEN,
  findPositionProblem,
  getCustomStart,
  readPosition,
  shuffledBackRow,
  START_CHOICES,
  START_FEN,
  writePosition,
} from './startPositions';
import type { GameMode, MatchSummary } from './types';

test('No engine help in any game between friends', () => {
  for (const mode of ['live', 'whatsapp_rivalry', 'pass_and_play'] as GameMode[]) {
    assert.ok(isFriendMode(mode));
    assert.equal(canSuggestMoves(mode, false), false);
  }
  assert.equal(canSuggestMoves('bot', false), true);
  assert.equal(canSuggestMoves('analysis', false), true);
  assert.equal(canSuggestMoves('bot', true), false, 'a tournament game is a contest');
  assert.equal(canSuggestMoves('tower', false), false);
});

test('Puzzle Rush counts, stops at three mistakes and stops at the bell', () => {
  const [a, b, c, d] = CURATED_PUZZLES;
  let run = startRush('three', 4, 1000);
  assert.equal(run.endsAt, 181_000);
  run = recordRushResult(run, a, true, 2000);
  run = recordRushResult(run, b, false, 3000);
  run = recordRushResult(run, c, false, 4000);
  assert.deepEqual([run.score, run.strikes, run.finished], [1, 2, false]);
  const third = recordRushResult(run, d, false, 5000);
  assert.deepEqual([third.score, third.strikes, third.finished], [1, 3, true]);
  assert.equal(recordRushResult(third, a, true, 6000), third, 'nothing counts after the end');
  const late = recordRushResult(run, d, true, 181_001);
  assert.deepEqual([late.score, late.finished], [1, true], 'an answer after the bell does not count');
  assert.equal(startRush('survival', 0).endsAt, null);
});

test('Puzzle Rush gets harder and does not repeat', async () => {
  await loadPuzzlePack();
  const used = new Set<string>();
  const ratings: number[] = [];
  for (let step = 0; step < 60; step++) {
    const puzzle = pickRushPuzzle(step, used);
    assert.ok(!used.has(puzzle.id));
    used.add(puzzle.id);
    ratings.push(puzzle.rating);
  }
  const mean = (list: number[]) => list.reduce((sum, n) => sum + n, 0) / list.length;
  assert.ok(mean(ratings.slice(0, 10)) + 800 < mean(ratings.slice(-10)));
});

test('Practice stays on the chosen theme and near the player’s level', async () => {
  await loadPuzzlePack();
  const themes = getThemeProgress([]);
  assert.ok(themes.length >= 10);
  for (const { motif, total } of themes) {
    assert.ok(total >= 20, `${motif} has too few puzzles`);
    assert.equal(pickNextPracticePuzzle([], undefined, { motif, rating: 1200 }).motif, motif);
  }
  assert.ok(Math.abs(pickNextPracticePuzzle([], undefined, { rating: 1200 }).rating - 1200) < 60);
  assert.ok(nextPuzzleRating(1000, 0, 1400, true) > 1000);
  assert.ok(nextPuzzleRating(1000, 0, 700, false) < 1000);
  assert.equal(nextPuzzleRating(300, 0, 300, false), 300);
});

test('Every special start is a legal position with both kings', () => {
  for (const { id } of START_CHOICES) {
    for (const color of ['w', 'b'] as const) {
      const fen = buildStartFen(id, color);
      if (fen === null) {
        assert.ok(id === 'normal' || id === 'paste');
        continue;
      }
      assert.equal(findPositionProblem(fen), null, `${id} as ${color}`);
      assert.ok(new Chess(fen).moves().length > 0);
    }
  }
  for (let i = 0; i < 300; i++) {
    const row = shuffledBackRow();
    assert.equal([...row].sort().join(''), 'bbknnqrr');
    assert.notEqual(row.indexOf('b') % 2, row.lastIndexOf('b') % 2, 'bishops on both colours');
    assert.ok(row.indexOf('r') < row.indexOf('k') && row.indexOf('k') < row.lastIndexOf('r'));
  }
  assert.ok(findPositionProblem('nonsense'));
  assert.ok(findPositionProblem('4k3/4Q3/4K3/8/8/8/8/8 b - - 0 1'), 'already checkmate');
  assert.equal(getCustomStart([{ fenBefore: new Chess().fen() }]), null);
  assert.equal(getCustomStart([]), null);
});

test('Board colours change the squares and keep the pieces readable', () => {
  assert.ok(BOARD_COLORS.length >= 12);
  const base = getBoardTheme('gothic', 'theme');
  for (const { id } of BOARD_COLORS) {
    if (id === 'theme') continue;
    const look = getBoardTheme('gothic', id);
    assert.notEqual(look.board2dLight, base.board2dLight, id);
    assert.notEqual(look.board2dLight, look.board2dDark, id);
  }
});

test('Statistics count only the player’s own finished games', () => {
  const game = (over: Partial<MatchSummary>): MatchSummary =>
    ({
      id: Math.random().toString(),
      mode: 'bot',
      botName: 'Pip',
      playerColor: 'w',
      result: 'win',
      whiteAccuracy: 80,
      blackAccuracy: 40,
      openingName: 'Italian Game',
      moves: [],
      totalPlies: 40,
      ...over,
    }) as MatchSummary;
  const stats = getGameStats([game({}), game({ playerColor: 'b', result: 'draw' }), game({ mode: 'analysis' })]);
  assert.equal(stats.games, 2);
  assert.equal(stats.accuracy, 60);
  assert.deepEqual(stats.asBlack, { games: 1, points: 0.5 });
  assert.equal(getGameStats([]).accuracy, null);
});

test('The home remembers the section last used in each tab', () => {
  let place = goTo(START_PLACE, 'puzzles', 'rush');
  place = goTo(place, 'play');
  place = goTo(place, 'puzzles');
  assert.equal(place.segments.puzzles, 'rush');
  assert.equal(goTo(place, 'learn', 'rush').segments.learn, 'openings', 'a section of another tab is ignored');
  for (const tab of HOME_TABS) assert.ok(START_PLACE.segments[tab] in HOME_PLACES[tab].segments);
});

test('A challenge link brings back the same puzzles', async () => {
  await loadPuzzlePack();
  const play = (seed?: string) => {
    let run = startRush('three', 0, 0, { seed });
    const seen: string[] = [];
    for (let i = 0; i < 25; i++) {
      const puzzle = nextRushPuzzle(run);
      seen.push(puzzle.id);
      run = recordRushResult(run, puzzle, true, 1);
    }
    return { run, seen };
  };
  const mine = play();
  const link = challengeHash({ mode: 'three', seed: mine.run.seed, pack: packSize(), score: 25, name: 'Ọmọ <b>' });
  const read = readChallenge(link)!;
  assert.deepEqual(read, { mode: 'three', seed: mine.run.seed, pack: packSize(), score: 25, name: 'Ọmọ b' });
  assert.deepEqual(play(read.seed).seen, mine.seen);
  assert.notDeepEqual(play().seen, mine.seen, 'a new run gets new puzzles');
  assert.equal(readChallenge('#rush=ten.abcdefgh.x.5.'), null);
  assert.equal(readChallenge(challengeHash({ ...read, name: '' }))!.name, 'Your friend');
});

test('Missed puzzles wait in order and can be cleared', async () => {
  await loadPuzzlePack();
  const [a, b] = CURATED_PUZZLES;
  let profile = missPuzzle(missPuzzle(DEFAULT_PROFILE, a.id), b.id);
  assert.deepEqual(getMissedPuzzles(profile.puzzleStats).map((p) => p.id), [a.id, b.id]);
  profile = missPuzzle(profile, a.id);
  assert.deepEqual(getMissedPuzzles(profile.puzzleStats).map((p) => p.id), [b.id, a.id], 'missing it again sends it to the back');
});

test('A sparring partner can be set to any level', () => {
  let softest = Infinity;
  for (let elo = MATCH_MIN; elo <= MATCH_MAX; elo += 50) {
    const bot = getBotById(matchBotId(elo));
    assert.equal(bot.elo, elo);
    assert.ok(bot.engine.human!.temperatureCp <= softest, `${elo} should be at least as careful as the level below`);
    assert.ok(bot.engine.human!.depth >= 1 && bot.engine.human!.candidates >= 3);
    softest = bot.engine.human!.temperatureCp;
  }
  assert.equal(getBotById(matchBotId(1351)).elo, 1350);
  assert.equal(getBotById('match-99999').elo, MATCH_MAX);
  assert.equal(getBotById('match-oops').elo, 1000);
  assert.equal(getBotById(matchBotId(900)).engine.human!.temperatureCp, getBotById('tactician').engine.human!.temperatureCp);
});

test('a position set up by hand becomes a FEN that can be played, or says why not', () => {
  const start = readPosition(START_FEN)!;
  assert.equal(writePosition(start.pieces, 'w'), START_FEN);
  assert.equal(readPosition('8/8/8'), null);
  assert.equal(findPositionProblem(EMPTY_BOARD_FEN), 'Each side needs one king.');
  const pieces: Record<string, string> = { e1: 'K', h1: 'R', e8: 'k' };
  assert.equal(writePosition(pieces, 'b'), '4k3/8/8/8/8/8/8/4K2R b K - 0 1');
  assert.equal(findPositionProblem(writePosition(pieces, 'b')), null);
  assert.equal(
    findPositionProblem(writePosition({ ...pieces, a8: 'P' }, 'w')),
    'A pawn cannot stand on the first or last row.',
  );
  assert.equal(
    findPositionProblem(writePosition({ ...pieces, e4: 'R' }, 'w')),
    'Black is in check, so Black has to move first.',
  );
  assert.equal(findPositionProblem(writePosition({ e1: 'K', e8: 'k', e2: 'K' }, 'w')), 'Each side needs one king.');
});

test('a king that steps out of check is not brilliant for what it leaves behind', () => {
  // The knight on d5 can be taken either way: the king only had squares to choose from
  const fenBefore = '4r1k1/8/2p5/3N4/8/8/5PPP/4K3 w - - 0 1';
  const line = (uci: string, cp: number) => ({ uci, cp, mate: null, pv: [uci] }) as unknown as EngineLine;
  const grade = gradeMove({ fenBefore, playedUci: 'e1d2', linesBefore: [line('e1d2', 60), line('e1f1', -40)], playedCp: 60, isBook: false });
  assert.notEqual(grade.classification, 'brilliant');
});
