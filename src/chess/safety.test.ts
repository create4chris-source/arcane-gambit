import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeRisk, findMoveRisk } from './safety';

test('a piece that can simply be taken is noticed', () => {
  // The knight steps onto a square guarded by a pawn
  const risk = findMoveRisk('rnbqkbnr/ppp1pppp/8/3p4/8/2N5/PPPPPPPP/R1BQKBNR w KQkq - 0 1', 'c3', 'e4');
  assert.ok(risk?.kind === 'loss' && risk.moved && risk.piece === 'n' && risk.by === 'p');
  assert.equal(describeRisk(risk, 'w').title, 'Your knight can be taken there');
});

test('a guarded piece attacked by an equal one is fine', () => {
  assert.equal(findMoveRisk('rnbqkb1r/pppppppp/5n2/8/8/2NP4/PPP1PPPP/R1BQKBNR w KQkq - 0 1', 'c3', 'e4'), null);
  assert.equal(findMoveRisk('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1', 'g1', 'f3'), null);
});

test('leaving another piece without its guard is noticed', () => {
  // The queen guards the rook on d5; when she leaves, the queen on d8 takes it
  const risk = findMoveRisk('3q2k1/5ppp/8/3R4/8/8/3Q1PPP/6K1 w - - 0 1', 'd2', 'h6');
  assert.ok(risk && (risk.kind === 'loss' || risk.kind === 'mate'));
  const other = findMoveRisk('3q2k1/5pp1/7p/3R4/8/8/3Q1PPP/6K1 w - - 0 1', 'd2', 'a5');
  assert.equal(other, null, 'she still guards it from a5');
});

test('winning more than is lost is fine', () => {
  // Rook takes queen and is taken back
  assert.equal(findMoveRisk('3qk3/8/8/8/8/8/8/3RK3 w - - 0 1', 'd1', 'd8'), null);
});

test('walking into checkmate is noticed only when it can be avoided', () => {
  const risk = findMoveRisk('rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2', 'g2', 'g4');
  assert.deepEqual(risk, { kind: 'mate' });
  assert.equal(describeRisk(risk!, 'w').body, 'Black can checkmate you on the next move.');
});

test('a pinned attacker does not count', () => {
  // The knight on f6 is pinned to the king, so it cannot take on e4
  assert.equal(findMoveRisk('4k3/8/5n2/8/8/8/8/4KB1Q w - - 0 1', 'f1', 'd3'), null);
});
