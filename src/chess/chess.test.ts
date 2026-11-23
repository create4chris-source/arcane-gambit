import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { BOT_TIERS, getBotById } from './bots';
import {
  clearTranspositionTable,
  computeZobristHash,
  evaluatePlayedMove,
  findBotMove,
  searchPosition,
} from './engine';
import { identifyOpening, isBookMoveInPosition, lookupBookMoves } from './openings';
import { computeThreatRadar } from './radar';
import { calculateNewElo, computeReviewAnalytics, evalToWhitePercent, formatEvalLabel } from './review';
import type { EvaluatedMove } from './types';

test('Opening book identifies Sicilian Najdorf and provides book moves', () => {
  const startFen = new Chess().fen();
  const rootBook = lookupBookMoves(startFen);
  assert.ok(rootBook.includes('e2e4'));
  assert.ok(rootBook.includes('d2d4'));
  assert.equal(isBookMoveInPosition(startFen, 'e2e4'), true);

  const cOpen = new Chess();
  cOpen.move('e4');
  assert.equal(identifyOpening(cOpen.fen(), ['e2e4']), "King's Pawn Game");
  cOpen.move('e5');
  assert.equal(identifyOpening(cOpen.fen(), ['e2e4', 'e7e5']), "King's Pawn Opening");

  const chess = new Chess();
  const seq = ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3', 'a7a6', 'f1e2', 'e7e5'];
  for (const uci of seq) {
    chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4) });
  }
  assert.equal(identifyOpening(chess.fen(), seq), 'Sicilian Defense: Najdorf');
});

test('Zobrist hash is deterministic and sensitive to side-to-move and board changes', () => {
  const c1 = new Chess();
  const c2 = new Chess();
  assert.equal(computeZobristHash(c1), computeZobristHash(c2));
  c2.move('e4');
  assert.notEqual(computeZobristHash(c1), computeZobristHash(c2));
});

test('Engine finds forced mate in 1 immediately', () => {
  clearTranspositionTable();
  // White Queen on h5, Bishop on c4, Scholar's mate on f7#
  const fen = 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
  const res = searchPosition(fen, 3, 500, true);
  assert.equal(res.bestUci, 'h5f7');
  assert.ok(res.mateIn !== null && res.mateIn > 0);
});

test('Engine captures free hanging Queen cleanly', () => {
  clearTranspositionTable();
  // Black Queen undefended on d5, White Rook on d1 can capture it
  const fen = '4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1';
  const res = searchPosition(fen, 3, 500, true);
  assert.equal(res.bestUci, 'd1d5');
  assert.ok(res.scoreWhiteCp > 400);
});

test('All 6 Wizard Bot Tiers produce legal moves from starting position', () => {
  assert.equal(BOT_TIERS.length, 6);
  const fen = new Chess().fen();
  for (const bot of BOT_TIERS) {
    const res = findBotMove(fen, bot.id);
    assert.ok(res.uci && res.uci.length >= 4, `Bot ${bot.id} failed to produce UCI`);
    const chess = new Chess(fen);
    const m = chess.move({ from: res.uci.slice(0, 2), to: res.uci.slice(2, 4) });
    assert.ok(m, `Bot ${bot.id} returned illegal move ${res.uci}`);
  }
  assert.equal(getBotById('archmage').elo >= 2500, true);
});

test('Move classifier detects Book moves and Blunders accurately', () => {
  clearTranspositionTable();
  // 1. e4 should be classified as Book
  const cBook = new Chess();
  const fenBeforeBook = cBook.fen();
  cBook.move('e4');
  const bookEval = evaluatePlayedMove(fenBeforeBook, 'e2e4', cBook.fen(), ['e2e4']);
  assert.equal(bookEval.classification, 'book');
  assert.ok(bookEval.explanation.length > 10);

  // Hanging the Queen on e5 to a pawn on d6 is a clear Blunder (??)
  const fenBlunder = '4k3/8/3p4/8/8/8/4Q3/4K3 w - - 0 1';
  const cBlunder = new Chess(fenBlunder);
  cBlunder.move({ from: 'e2', to: 'e5' });
  const blunderEval = evaluatePlayedMove(fenBlunder, 'e2e5', cBlunder.fen(), []);
  assert.equal(blunderEval.classification, 'blunder');
  assert.ok(blunderEval.cpLoss >= 261);
  assert.ok(blunderEval.bestMoveUci !== null);
});

test('Tactical Threat Radar flags hanging pieces and active checks', () => {
  // White Knight on e4 attacked by Black Rook on e8, undefended; White King on e1 not in check because knight blocks
  const fenHanging = '4r1k1/8/8/8/4N3/8/8/4K3 w - - 0 1';
  const radar1 = computeThreatRadar(fenHanging);
  assert.ok(radar1.hangingSquares.includes('e4'));
  assert.equal(radar1.checkedKingSquare, null);

  // Direct check on White King on e1 by Black Rook on e8
  const fenCheck = '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1';
  const radar2 = computeThreatRadar(fenCheck);
  assert.equal(radar2.checkedKingSquare, 'e1');
});

test('Post-Game Review analytics, Elo calculation, and Eval formatting work accurately', () => {
  const sampleMoves: EvaluatedMove[] = [
    {
      ply: 1, color: 'w', san: 'e4', uci: 'e2e4', from: 'e2', to: 'e4', piece: 'p',
      fenBefore: '', fenAfter: '', classification: 'book', evalBeforeCp: 20, evalAfterCp: 25,
      cpLoss: 0, accuracy: 100, bestMoveUci: 'e2e4', bestMoveSan: 'e4', explanation: 'Book',
      isCheck: false, isCheckmate: false, isCastle: false,
    },
    {
      ply: 2, color: 'b', san: 'f6', uci: 'f7f6', from: 'f7', to: 'f6', piece: 'p',
      fenBefore: '', fenAfter: '', classification: 'blunder', evalBeforeCp: 25, evalAfterCp: 380,
      cpLoss: 355, accuracy: 24, bestMoveUci: 'e7e5', bestMoveSan: 'e5', explanation: 'Weakens king',
      isCheck: false, isCheckmate: false, isCastle: false,
    },
  ];
  const analytics = computeReviewAnalytics(sampleMoves);
  assert.equal(analytics.whiteAccuracy, 100);
  assert.equal(analytics.blackAccuracy, 24);
  assert.equal(analytics.whiteCounts.book, 1);
  assert.equal(analytics.blackCounts.blunder, 1);
  assert.equal(analytics.turningPoints.length, 1);

  const eloWin = calculateNewElo(1000, 1350, 'win');
  assert.ok(eloWin.delta > 20);
  assert.equal(formatEvalLabel(240, null), '+2.4');
  assert.equal(formatEvalLabel(0, 3), '+M3');
  assert.equal(evalToWhitePercent(0, 2), 100);
  assert.equal(evalToWhitePercent(0, -2), 0);
});
