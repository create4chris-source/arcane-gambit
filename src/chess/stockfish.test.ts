import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { Analyst } from './analyst';
import { pickHumanMove } from './botPolicy';
import { detectSacrifice } from './classify';
import { startStockfishForNode } from './stockfishNode';
import { parseInfoLine } from './uciEngine';

const engine = startStockfishForNode();
const analyst = new Analyst(engine);
after(() => engine.fail(new Error('done')));

function play(moves: string[], fen?: string) {
  const chess = new Chess(fen);
  const history: string[] = [];
  for (const san of moves.slice(0, -1)) {
    const m = chess.move(san);
    history.push(m.from + m.to + (m.promotion ?? ''));
  }
  const fenBefore = chess.fen();
  const m = chess.move(moves[moves.length - 1]);
  const uci = m.from + m.to + (m.promotion ?? '');
  return analyst.evaluateMove(fenBefore, uci, chess.fen(), [...history, uci]);
}

const FREE_QUEEN = 'rnb1kbnr/pppp1ppp/8/4p1q1/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq - 0 3';

test('parseInfoLine reads scores, mates and ignores bounds', () => {
  assert.equal(parseInfoLine('info depth 9 multipv 2 score cp -31 nodes 1 pv e2e4 e7e5')?.line.cp, -31);
  assert.equal(parseInfoLine('info depth 9 score mate -2 pv e2e4')?.line.mate, -2);
  assert.equal(parseInfoLine('info depth 9 score cp 10 lowerbound pv e2e4'), null);
});

test('Every bot from Scholar up takes a free queen', async () => {
  for (const id of ['scholar', 'enchanter', 'master', 'archmage']) {
    for (let i = 0; i < 4; i++) assert.equal((await analyst.botMove(FREE_QUEEN, id)).san, 'Bxg5', id);
  }
});

test('Beginner move choice favours good moves but still errs', () => {
  const line = (uci: string, cp: number) => ({ uci, cp, mate: null, depth: 3, pv: [uci] });
  const lines = [line('a', 50), line('b', 0), line('c', -900)];
  assert.equal(pickHumanMove(lines, 100, () => 0)?.uci, 'a');
  assert.equal(pickHumanMove(lines, 100, () => 0.8)?.uci, 'b');
  assert.equal(pickHumanMove([], 100), null);
});

test('Brilliant: Legal’s Mate queen sacrifice', async () => {
  const r = await play(['e4', 'e5', 'Nf3', 'd6', 'Bc4', 'Bg4', 'Nc3', 'g6', 'Nxe5']);
  assert.equal(r.classification, 'brilliant', r.explanation);
  assert.match(r.explanation, /queen/);
});

test('Brilliant: Morphy’s Opera Game queen sacrifice', async () => {
  const r = await play(['Qb8+'], '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16');
  assert.equal(r.classification, 'brilliant', r.explanation);
});

test('Not brilliant: an even trade, a free capture, a recapture, a quiet best move', async () => {
  const free = await play(['Bxg5'], FREE_QUEEN);
  assert.equal(free.classification, 'best');
  assert.match(free.explanation, /Wins the queen/);
  const mid = 'r2q1rk1/ppp2ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPP2PPP/R2Q1RK1 w - - 0 9';
  const trade = await play(['Bxc5'], mid);
  assert.equal(trade.classification, 'best');
  const secondTrade = await play(['Bxe6'], mid);
  assert.ok(!['brilliant', 'great', 'blunder'].includes(secondTrade.classification));
  assert.doesNotMatch(secondTrade.explanation, /drops|hanging/i);
});

test('An unsound sacrifice is a blunder, and the coach names the refutation', async () => {
  const r = await play(['e4', 'e5', 'Qh5', 'Nc6', 'Qxf7+']);
  assert.equal(r.classification, 'blunder');
  assert.match(r.explanation, /wins the queen on f7/);
});

test('Checkmate is never graded as a loss, and allowing mate is a blunder', async () => {
  const mate = await play(['f3', 'e5', 'g4', 'Qh4#']);
  assert.equal(mate.cpLoss, 0);
  assert.ok(['best', 'great'].includes(mate.classification));
  assert.equal(mate.mateIn, -1);
  const allowed = await play(['f3', 'e5', 'g4']);
  assert.equal(allowed.classification, 'blunder');
  assert.match(allowed.explanation, /checkmate in 1/);
});

test('Book moves are recognised', async () => {
  assert.equal((await play(['e4'])).classification, 'book');
});

test('A move is graded quickly once the engine has studied the position', async () => {
  const chess = new Chess('r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 9');
  const fen = chess.fen();
  analyst.prepare(fen);
  await new Promise((r) => setTimeout(r, 1700));
  chess.move('a3');
  const start = Date.now();
  await analyst.evaluateMove(fen, 'a2a3', chess.fen(), []);
  assert.ok(Date.now() - start < 900, `took ${Date.now() - start}ms`);
});

test('Critical position hint fires on a single saving move and stays quiet at the start', async () => {
  const hint = await analyst.criticalPosition(FREE_QUEEN);
  assert.equal(hint.isCritical, true);
  assert.equal(hint.keyPieceSquare, 'c1');
  assert.equal((await analyst.criticalPosition(new Chess().fen())).isCritical, false);
});

test('Sacrifice detection ignores protected pieces and pawns', () => {
  const chess = new Chess();
  chess.move('e4');
  const m = chess.move('d5');
  assert.equal(detectSacrifice(chess, m), null);
});
