import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rebuildLiveBoard } from '../live/board';
import { describeMove, stepSquare } from './describe';
import { collectMistakes, getDueMistakes } from './mistakes';
import { createPuzzleStartPosition } from './puzzles';
import type { MatchSummary } from './types';

function game(id: string, overrides: Partial<MatchSummary> = {}): MatchSummary {
  const { moves } = rebuildLiveBoard(['e2e4', 'e7e5', 'd1h5', 'g8f6', 'h5e5']);
  const graded = moves.map((m) => ({ ...m, pending: false, bestMoveUci: 'g1f3', bestMoveSan: 'Nf3' }));
  graded[2] = { ...graded[2], classification: 'mistake' };
  graded[3] = { ...graded[3], classification: 'blunder', bestMoveUci: 'b8c6', bestMoveSan: 'Nc6' };
  return {
    id,
    dateIso: '2026-01-01T00:00:00Z',
    mode: 'bot',
    botName: 'Guild Scholar',
    playerColor: 'w',
    moves: graded,
    ...overrides,
  } as MatchSummary;
}

test('only the player’s own mistakes become practice positions', () => {
  const white = collectMistakes([game('match_1')]);
  assert.deepEqual(white.map((m) => m.mistake?.san), ['Qh5']);
  const black = collectMistakes([game('match_1', { playerColor: 'b' })]);
  assert.deepEqual(black.map((m) => m.solutionUci), [['b8c6']]);
  assert.equal(collectMistakes([game('match_1', { mode: 'analysis' })]).length, 0);
  assert.equal(collectMistakes([game('import_1', { mode: 'analysis' })]).length, 1);
});

test('the position shown is the one before the mistake', () => {
  const [mistake] = collectMistakes([game('match_1')]);
  const { chess, playerColor } = createPuzzleStartPosition(mistake);
  assert.equal(playerColor, 'w');
  assert.equal(chess.fen(), game('x').moves[2].fenBefore);
});

test('repeated, ungraded and hopeless positions are left out, and fixed ones are ticked off', () => {
  assert.equal(collectMistakes([game('a'), game('b')]).length, 1);
  const ungraded = game('a');
  ungraded.moves[2].pending = true;
  assert.equal(collectMistakes([ungraded]).length, 0);
  const lost = game('a');
  lost.moves[2].evalBeforeCp = -900;
  assert.equal(collectMistakes([lost]).length, 0);
  const all = collectMistakes([game('a')]);
  assert.equal(getDueMistakes(all, [all[0].id], {}, '2026-01-10').due.length, 0);
});

test('moves are described in words', () => {
  const { moves } = rebuildLiveBoard(['e2e4', 'd7d5', 'e4d5', 'g8f6', 'g1f3', 'f6d5', 'f1b5', 'c7c6', 'e1g1']);
  assert.equal(describeMove(moves[0]), 'White pawn e2 to e4');
  assert.equal(describeMove(moves[2]), 'White pawn e4 takes pawn on d5');
  assert.equal(describeMove(moves[6]), 'White bishop f1 to b5, check');
  assert.equal(describeMove(moves[8]), 'White castles kingside');
});

test('arrow keys follow the way the board is turned', () => {
  assert.equal(stepSquare('e2', 'ArrowUp', 'w'), 'e3');
  assert.equal(stepSquare('e2', 'ArrowUp', 'b'), 'e1');
  assert.equal(stepSquare('a1', 'ArrowLeft', 'w'), null);
  assert.equal(stepSquare('a1', 'ArrowLeft', 'b'), 'b1');
});
