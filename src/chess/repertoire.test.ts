import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Chess } from 'chess.js';
import { DEFAULT_PROFILE } from '../services/storage';
import { FIRST_PUZZLE_MOTIF, getBasicsPath } from './basics';
import { CURATED_PUZZLES, loadPuzzlePack } from './puzzles';
import { buildLineLesson, getLineKey, getOpeningLines, getOpeningProgress, getStartedOpenings, OPENING_GROUPS, OPENING_PLANS, recordLine } from './repertoire';
import { addDays } from './spacing';
import { findWeakMotif, pickTodayLesson } from './today';
import { mergeToday, noteToday, readToday } from './todayRecord';

const DAY = '2026-05-04';

test('every opening has sound lines that end with the player’s own move', () => {
  for (const plan of OPENING_PLANS) {
    assert.ok(OPENING_GROUPS.some((g) => g.id === plan.group));
    const lines = getOpeningLines(plan.id);
    assert.ok(lines.length >= 6, `${plan.id} has only ${lines.length} lines`);
    assert.equal(new Set(lines.map((l) => l.m)).size, lines.length);
    lines.forEach((line, i) => {
      const lesson = buildLineLesson(plan.id, i)!;
      const chess = new Chess();
      for (const step of lesson.steps) {
        assert.equal(chess.turn(), step.color);
        chess.move({ from: step.uci.slice(0, 2), to: step.uci.slice(2, 4), promotion: step.uci[4] });
        assert.ok(step.explanation.length > 10, `${plan.id} ${line.m}: ${step.uci} has no note`);
      }
      assert.equal(lesson.steps.at(-1)!.color, plan.side, `${plan.id}: ${line.m}`);
      assert.ok(line.e >= -90, `${plan.id}: ${line.m} is bad for the player`);
      assert.equal(line.p.length, lesson.steps.filter((s) => s.color !== plan.side).length);
    });
  }
});

test('one side never gets two different answers to the same position within an opening', () => {
  for (const plan of OPENING_PLANS) {
    const answers = new Map<string, string>();
    for (const line of getOpeningLines(plan.id)) {
      const chess = new Chess();
      for (const san of line.m.split(' ')) {
        const at = chess.fen().split(' ').slice(0, 4).join(' ');
        if (chess.turn() === plan.side) {
          assert.equal(answers.get(at) ?? san, san, `${plan.id}: two answers in ${at}`);
          answers.set(at, san);
        }
        chess.move(san);
      }
    }
  }
});

test('a line is learned, comes back and is asked before new ones', () => {
  const [first] = getOpeningLines('italian');
  let progress = getOpeningProgress('italian', {}, DAY);
  assert.deepEqual(progress.next, { index: 0, stage: 'learn' });
  let profile = recordLine(DEFAULT_PROFILE, getLineKey('italian', first), true, DAY);
  assert.equal(readToday(profile.today, DAY).lessons, 1);
  progress = getOpeningProgress('italian', profile.reviewPlan, DAY);
  assert.deepEqual([progress.learned, progress.due, progress.next?.index], [1, 0, 1]);
  const tomorrow = addDays(DAY, 1);
  progress = getOpeningProgress('italian', profile.reviewPlan, tomorrow);
  assert.deepEqual([progress.due, progress.next], [1, { index: 0, stage: 'cast' }]);
  assert.equal(getStartedOpenings(profile.reviewPlan, tomorrow)[0].opening.id, 'italian');
  const lesson = pickTodayLesson(profile, tomorrow);
  assert.ok(lesson?.kind === 'line' && lesson.repeat);
  profile = recordLine(profile, getLineKey('italian', first), false, tomorrow);
  assert.equal(profile.reviewPlan[getLineKey('italian', first)].due, addDays(tomorrow, 1), 'a slip brings it back the next day');
});

test('today starts over each day and two phones add up to the larger count', () => {
  let profile = noteToday(noteToday(DEFAULT_PROFILE, 'puzzles', DAY), 'puzzles', DAY);
  assert.equal(profile.today.puzzles, 2);
  profile = noteToday(profile, 'games', addDays(DAY, 1));
  assert.deepEqual([profile.today.puzzles, profile.today.games], [0, 1]);
  assert.equal(mergeToday({ ...profile.today, puzzles: 3 }, profile.today).puzzles, 3);
});

test('the weak spot is the kind of puzzle missed most', async () => {
  await loadPuzzlePack();
  const of = (motif: string, n: number) => CURATED_PUZZLES.filter((p) => p.motif === motif).slice(0, n).map((p) => p.id);
  assert.equal(findWeakMotif(of('Fork', 1)), null);
  assert.equal(findWeakMotif([...of('Fork', 2), ...of('Pin', 3)]), 'Pin');
  assert.ok(of(FIRST_PUZZLE_MOTIF, 5).length === 5, 'the beginner path has puzzles to offer');
});

test('the beginner path starts with the rules and ends with the first win', () => {
  const path = getBasicsPath(DEFAULT_PROFILE, DAY);
  assert.equal(path.filter((s) => s.done).length, 0);
  assert.equal(path[0].id, 'rules');
  assert.equal(path.at(-1)!.id, 'beat');
  assert.ok(getBasicsPath({ ...DEFAULT_PROFILE, rulesRead: true, unlockedBadges: ['novice'] }, DAY).filter((s) => s.done).length === 2);
});
