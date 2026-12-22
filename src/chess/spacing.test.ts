import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_PROFILE, DEFAULT_PUZZLE_STATS } from '../services/storage';
import { mergeSaves, type PhoneSave } from '../services/syncMerge';
import { getDueMistakes } from './mistakes';
import { getActiveStreak, isStreakAtRisk, recordPuzzleSolve } from './puzzles';
import { addDays, comesBackIn, daysBetween, isDue, isKnown, missPuzzle, normalizePlan, passMistake, passPuzzle, review, splitDue } from './spacing';
import type { TacticalPuzzle } from './types';

const DAY = '2026-03-28';

test('days are counted right across months and clock changes', () => {
  assert.equal(addDays('2026-02-28', 1), '2026-03-01');
  assert.equal(addDays(DAY, 2), '2026-03-30');
  assert.equal(daysBetween(DAY, '2026-04-18'), 21);
});

test('a missed puzzle comes back after 1, 3, 7 and 21 days and then is known', () => {
  let profile = missPuzzle(DEFAULT_PROFILE, 'a', DAY);
  assert.deepEqual(profile.puzzleStats.missedIds, ['a']);
  assert.ok(isDue(profile.reviewPlan.a, DAY), 'it can be tried again at once');
  let day = DAY;
  for (const gap of [1, 3, 7, 21]) {
    profile = passPuzzle(profile, 'a', day);
    assert.equal(comesBackIn(profile.reviewPlan.a, day), gap);
    assert.equal(passPuzzle(profile, 'a', day).reviewPlan, profile.reviewPlan, 'a second solve on the same day changes nothing');
    day = addDays(day, gap);
    assert.ok(!isDue(profile.reviewPlan.a, addDays(day, -1)) && isDue(profile.reviewPlan.a, day));
  }
  profile = passPuzzle(profile, 'a', day);
  assert.ok(isKnown(profile.reviewPlan.a));
  assert.deepEqual(profile.puzzleStats.missedIds, []);
});

test('a slip sends it back to the start', () => {
  let plan = review({}, 'a', true, DAY);
  plan = review(plan, 'a', true, addDays(DAY, 1));
  assert.equal(plan.a.step, 2);
  plan = review(plan, 'a', false, addDays(DAY, 4));
  assert.deepEqual([plan.a.step, plan.a.due], [0, addDays(DAY, 4)]);
});

test('own mistakes come back too, and ones fixed before this existed stay fixed', () => {
  const [old, fresh, fixed] = ['old', 'fresh', 'fixed'].map((id) => ({ id }) as TacticalPuzzle);
  let profile = { ...DEFAULT_PROFILE, practicedMistakes: ['old'] };
  profile = passMistake(profile, 'fixed', false, DAY);
  const on = (day: string) => getDueMistakes([old, fresh, fixed], profile.practicedMistakes, profile.reviewPlan, day);
  assert.deepEqual(on(DAY).due.map((m) => m.id), ['fresh']);
  assert.equal(on(DAY).later, 1);
  assert.deepEqual(on(addDays(DAY, 1)).due.map((m) => m.id), ['fixed', 'fresh']);
});

test('the longest waiting comes first', () => {
  const plan = { b: { step: 1, due: '2026-03-20', at: 1 }, c: { step: 2, due: '2026-03-10', at: 1 } };
  assert.deepEqual(splitDue([{ id: 'a' }, { id: 'b' }, { id: 'c' }], plan, DAY).due.map((i) => i.id), ['c', 'b', 'a']);
});

test('two phones agree on what is due', () => {
  const save = (device: string, savedAt: number, profile = DEFAULT_PROFILE): PhoneSave => ({ device, savedAt, profile, games: [] });
  const missed = missPuzzle(DEFAULT_PROFILE, 'a', DAY);
  const solved = passPuzzle({ ...missed, puzzleStats: { ...missed.puzzleStats, solvedIds: ['a'] } }, 'a', DAY);
  solved.reviewPlan.a.at = missed.reviewPlan.a.at + 1;
  for (const pair of [[save('x', 1, missed), save('y', 2, solved)], [save('y', 2, solved), save('x', 1, missed)]]) {
    const { profile } = mergeSaves(pair[0], [pair[1]]);
    assert.equal(profile.reviewPlan.a.step, 1);
    assert.deepEqual(profile.puzzleStats.missedIds, ['a']);
  }
});

test('a damaged plan is cleaned up', () => {
  assert.deepEqual(normalizePlan({ a: { step: 1, due: DAY, at: 5 }, b: null, c: { step: 'x' } }), { a: { step: 1, due: DAY, at: 5 } });
  assert.deepEqual(normalizePlan([1]), {});
});

test('one missed day a week does not break the streak', () => {
  let stats = DEFAULT_PUZZLE_STATS;
  for (let i = 0; i < 5; i++) stats = recordPuzzleSolve(stats, `p${i}`, true, addDays(DAY, i));
  assert.equal(stats.currentStreak, 5);
  // Day 5 is missed
  const back = addDays(DAY, 6);
  assert.equal(getActiveStreak(stats, back), 5);
  assert.ok(isStreakAtRisk(stats, back) && !isStreakAtRisk(stats, addDays(DAY, 5)));
  assert.equal(getActiveStreak(stats, addDays(DAY, 7)), 0, 'two days in a row are too many');
  stats = recordPuzzleSolve(stats, 'q', true, back);
  assert.deepEqual([stats.currentStreak, stats.restDay], [6, addDays(DAY, 5)]);
  // A second miss within the week
  assert.equal(getActiveStreak(stats, addDays(DAY, 8)), 0);
  assert.equal(recordPuzzleSolve(stats, 'r', true, addDays(DAY, 8)).currentStreak, 1);
  // A week later there is a day off again
  for (let i = 7; i < 12; i++) stats = recordPuzzleSolve(stats, `s${i}`, true, addDays(DAY, i));
  assert.equal(getActiveStreak(stats, addDays(DAY, 13)), 11);
});
