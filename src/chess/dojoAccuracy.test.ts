import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { Analyst } from './analyst';
import { ENDGAME_DOJO_DRILLS, evaluateDojoState, findDojoSlip, getDojoDrillById } from './dojo';
import { TRAP_GRIMOIRE_SPELLS } from './grimoire';
import { startStockfishForNode } from './stockfishNode';

/** What the player has at the end of a lesson, in centipawns, when it is not a clear win. */
const MODEST_RESULTS: Record<string, number> = { 'fried-liver-attack': 30, 'stop-fried-liver': -60 };

test('Stockfish agrees with every lesson and every drill start position', { timeout: 120_000 }, async (t) => {
  const engine = startStockfishForNode();
  t.after(() => engine.fail(new Error('test finished')));

  for (const spell of TRAP_GRIMOIRE_SPELLS) {
    const chess = new Chess(spell.startFen);
    for (const { uci } of spell.steps) chess.move(uci);
    if (chess.isCheckmate()) continue;
    // A fixed depth, not a fixed time: a busy machine would search less and misjudge the position
    const { lines } = await engine.search({ fen: chess.fen(), moveTimeMs: 10_000, depth: 14 });
    const own = chess.turn() === spell.playsAs ? lines[0].cp : -lines[0].cp;
    assert.ok(own >= (MODEST_RESULTS[spell.id] ?? 200), `${spell.id} ends at ${own}`);
  }

  // The live "you let it slip" check must accept every untouched start position
  const analyst = new Analyst(engine);
  for (const drill of ENDGAME_DOJO_DRILLS) {
    const { evalCp } = await analyst.evaluatePosition(drill.fen);
    assert.equal(findDojoSlip(drill, evalCp), null, `${drill.id} starts at ${evalCp}`);
    if (drill.objective === 'hold_draw') assert.ok(Math.abs(evalCp) < 150, `${drill.id} is not a draw: ${evalCp}`);
  }

  // Classic mistakes must be caught
  for (const [id, mistake] of [
    ['dojo-opposition', 'e4'],
    ['dojo-opposition-defense', 'Kd7'],
    ['dojo-breakthrough', 'Kf1'],
    ['dojo-reti', 'Kh7'],
    ['dojo-rook-skewer', 'Kf1'],
    ['dojo-queen-stalemate', 'Kc1'],
  ]) {
    const drill = getDojoDrillById(id);
    const chess = new Chess(drill.fen);
    chess.move(mistake);
    const { evalCp } = await analyst.evaluatePosition(chess.fen());
    assert.ok(findDojoSlip(drill, evalCp), `${id}: ${mistake} should be flagged, eval ${evalCp}`);
  }
});

test('Drill objectives: winning a piece, stopping a pawn, and both sides queening', () => {
  const skewer = getDojoDrillById('dojo-rook-skewer');
  assert.equal(evaluateDojoState(skewer, new Chess(skewer.fen), 1).status, 'playing');
  assert.equal(evaluateDojoState(skewer, new Chess('8/R7/5k2/8/8/8/8/6K1 w - - 0 1'), 4).status, 'won');

  const queen = getDojoDrillById('dojo-queen-vs-pawn');
  assert.equal(evaluateDojoState(queen, new Chess('8/8/8/8/8/2K5/3Q4/5k2 w - - 0 1'), 9).stars, 3);
  assert.equal(evaluateDojoState(queen, new Chess('8/8/8/8/8/2K3Q1/8/3q1k2 w - - 0 1'), 9).status, 'playing');

  // Black has just queened, White queens next move: still a draw in the making
  const reti = getDojoDrillById('dojo-reti');
  assert.equal(evaluateDojoState(reti, new Chess('8/1kPK4/8/8/8/8/8/6q1 w - - 0 1'), 6).status, 'playing');
  assert.equal(evaluateDojoState(reti, new Chess('8/1k6/3K4/8/8/8/8/6q1 w - - 0 1'), 6).status, 'failed');
});
