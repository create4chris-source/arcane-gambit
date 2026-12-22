import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Chess } from 'chess.js';
import { getBotById, HUMAN_TIERS, isHumanBot } from '../bots';
import { encodePosition, rankMoves } from './encode';
import { readMaiaNet, runMaia } from './net';
import { avoidRepeating, pickLikeHuman } from './pick';

const choices = [
  { uci: 'e2e4', san: 'e4', chance: 0.6 },
  { uci: 'd2d4', san: 'd4', chance: 0.3 },
  { uci: 'g1f3', san: 'Nf3', chance: 0.06 },
  { uci: 'g2g4', san: 'g4', chance: 0.04 },
];

test('common moves come up most and the rarest never', () => {
  assert.equal(pickLikeHuman(choices, 1500, () => 0)?.san, 'e4');
  assert.equal(pickLikeHuman(choices, 1500, () => 0.9999)?.san, 'Nf3');
  assert.equal(pickLikeHuman([], 1500), null);
});

test('every shipped network answers with sensible moves for its bot', () => {
  for (const bot of HUMAN_TIERS) {
    assert.ok(isHumanBot(bot.id) && getBotById(bot.id) === bot && bot.engine.human);
    const net = readMaiaNet(new Uint8Array(gunzipSync(readFileSync(new URL(`../../../public/maia/maia-${bot.maia}.bin`, import.meta.url)))));
    const chess = new Chess();
    const start = rankMoves(runMaia(net, encodePosition({ fens: [chess.fen()], isStandardStart: true })), chess);
    assert.equal(start.length, 20);
    assert.equal(start[0].san, 'e4');
    // Black to move, a queen hangs: people take it
    const free = new Chess('rnb1kbnr/pppp1ppp/8/4p1q1/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4');
    const best = rankMoves(runMaia(net, encodePosition({ fens: [free.fen()], isStandardStart: false })), free)[0];
    assert.ok(['Nxg5', 'Bxg5'].includes(best.san));
  }
});

test('a move that repeats the position a third time is left out', () => {
  const chess = new Chess();
  for (const san of ['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1']) chess.move(san);
  const left = avoidRepeating([{ uci: 'f6g8', san: 'Ng8', chance: 0.9 }, { uci: 'e7e5', san: 'e5', chance: 0.1 }], chess);
  assert.deepEqual(left.map((c) => c.san), ['e5']);
});
