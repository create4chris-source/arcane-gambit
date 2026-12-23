import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, type Square } from 'chess.js';
import { computeDojoCoachGuide, ENDGAME_DOJO_DRILLS } from './dojo';
import { computeGrimoireCoachGuide, TRAP_GRIMOIRE_SPELLS } from './grimoire';
import { placeSquareLabels } from './squareLabels';
import type { DojoOverlaySquare } from './types';

const on = (chess: Chess) => (square: Square) => Boolean(chess.get(square));
/** The board square a word stands in. */
const standsOn = (col: number, row: number, orientation: 'w' | 'b') =>
  (orientation === 'w' ? 'abcdefgh'[col] + (8 - row) : 'hgfedcba'[col] + (row + 1)) as Square;

test('a word on an empty square stays in it, and one on a piece moves to the empty square next to it', () => {
  const chess = new Chess('4k3/8/8/4p3/8/8/8/4K3 w - - 0 1');
  const marks: DojoOverlaySquare[] = [
    { square: 'e5', tone: 'amber', label: 'Bait' },
    { square: 'c4', tone: 'cyan', label: 'Box' },
    { square: 'g7', tone: 'gold' },
  ];
  const white = placeSquareLabels(marks, on(chess), 'w');
  assert.deepEqual(white.map((l) => [l.label, l.side, standsOn(l.col, l.row, 'w')]), [['Bait', 'below', 'e4'], ['Box', 'inside', 'c4']]);
  const black = placeSquareLabels(marks, on(chess), 'b');
  assert.deepEqual(black.map((l) => [l.label, l.side, standsOn(l.col, l.row, 'b')]), [['Bait', 'below', 'e6'], ['Box', 'inside', 'c4']]);
});

test('a word at the edge or in a crowd never leaves the board or lands on a piece', () => {
  const start = new Chess();
  assert.deepEqual(placeSquareLabels([{ square: 'd1', tone: 'gold', label: 'Queen' }], on(start), 'w'), []);
  const pawn = placeSquareLabels([{ square: 'e2', tone: 'gold', label: 'Pawn' }], on(start), 'w');
  assert.deepEqual(pawn.map((l) => [l.side, standsOn(l.col, l.row, 'w')]), [['above', 'e3']]);
});

test('no word in any lesson covers a piece', () => {
  let words = 0;
  const check = (chess: Chess, marks: DojoOverlaySquare[], orientation: 'w' | 'b', where: string) => {
    const placed = placeSquareLabels(marks, on(chess), orientation);
    const wanted = marks.filter((mark) => mark.label).length;
    words += wanted;
    const squares = placed.map((l) => standsOn(l.col, l.row, orientation));
    for (const square of squares) assert.equal(chess.get(square), undefined, `${where}: ${square}`);
    assert.equal(new Set(squares).size, squares.length, `${where}: two words in one square`);
  };
  for (const trap of TRAP_GRIMOIRE_SPELLS) {
    const chess = new Chess(trap.startFen);
    trap.steps.forEach((step, i) => {
      const { guide } = computeGrimoireCoachGuide(trap, 'learn', i);
      if (guide) check(chess, guide.squares, trap.playsAs, `${trap.id} ${i}`);
      chess.move({ from: step.uci.slice(0, 2), to: step.uci.slice(2, 4), promotion: step.uci[4] });
    });
  }
  for (const drill of ENDGAME_DOJO_DRILLS) {
    const chess = new Chess(drill.fen);
    check(chess, computeDojoCoachGuide(drill, drill.fen, 0).squares, drill.playerColor, drill.id);
  }
  assert.ok(words > 50);
});
