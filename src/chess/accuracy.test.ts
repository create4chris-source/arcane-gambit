import test from 'node:test';
import assert from 'node:assert/strict';
import reference from './accuracyReference.json' with { type: 'json' };
import { computeReviewAnalytics, gameAccuracy, withCurrentAccuracy } from './review';
import { getRivalAverageAccuracy, normalizeRivals } from './rivalry';
import type { EvaluatedMove, MatchSummary, RivalProfile } from './types';

const asMoves = (scores: number[]) =>
  scores.map((accuracy, i) => ({ ply: i * 2 + 1, color: 'w', accuracy, classification: 'good', evalBeforeCp: 0, evalAfterCp: 0 }) as EvaluatedMove);

// Real games graded by this app's engine, next to the accuracy Chess.com gave the same player.
// None of them were used to choose the curve.
test('Game accuracy agrees with Chess.com on real games', () => {
  const misses = reference.map((g) => computeReviewAnalytics(asMoves(g.moves)).whiteAccuracy - g.reference);
  const average = (list: number[]) => list.reduce((sum, n) => sum + n, 0) / list.length;
  assert.ok(Math.abs(average(misses)) < 3, `off by ${average(misses).toFixed(1)} on average`);
  assert.ok(average(misses.map(Math.abs)) < 6, `typical miss ${average(misses.map(Math.abs)).toFixed(1)}`);
  assert.ok(misses.filter((m) => Math.abs(m) <= 10).length / misses.length > 0.85);
});

test('A few blunders among many easy moves pull the score down', () => {
  const score = computeReviewAnalytics(asMoves([...Array(26).fill(97), 10, 20, 15, 30])).whiteAccuracy;
  assert.ok(score > 60 && score < 75, `${score}`);
  assert.equal(gameAccuracy(100), 100);
  assert.equal(gameAccuracy(0), 0);
});

test('Saved games are scored again with the current curve, and games without grades keep theirs', () => {
  const match = { whiteAccuracy: 90, blackAccuracy: 88, moves: asMoves([90, 90]) } as MatchSummary;
  const fresh = withCurrentAccuracy(match);
  assert.equal(fresh.whiteAccuracy, gameAccuracy(90));
  assert.equal(fresh.blackAccuracy, 88);
  assert.deepEqual(withCurrentAccuracy(fresh), fresh);
});

test('A friend’s old average is converted once', () => {
  const old = { id: 'r', name: 'Ada', wins: 2, losses: 0, draws: 0, gamesPlayed: 2, accuracySum: 180, brilliantMoves: 0, lastPlayedIso: '2026-01-01' } as RivalProfile;
  const once = normalizeRivals([old]);
  assert.ok(Math.abs(getRivalAverageAccuracy(once[0]) - gameAccuracy(90)) <= 0.5);
  assert.deepEqual(normalizeRivals(once), once);
});
