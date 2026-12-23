import assert from 'node:assert/strict';
import test from 'node:test';
import { Chess } from 'chess.js';
import { computeWizardDna } from './dna';
import { getGameStats } from './progress';
import { computeReviewAnalytics, getOwnAccuracy, getOwnResult } from './review';
import { correctRivalryMatch, recordRivalryMatchResult } from './rivalry';
import { DEFAULT_PROFILE } from '../services/storage';
import type { EvaluatedMove, MatchSummary } from './types';

function game(sans: string[], patch: (move: EvaluatedMove) => Partial<EvaluatedMove>, extra: Partial<MatchSummary> = {}): MatchSummary {
  const chess = new Chess();
  const moves = sans.map((san, i) => {
    const m = chess.move(san);
    const base = {
      ply: i + 1, color: m.color, san: m.san, uci: m.lan, from: m.from, to: m.to, piece: m.piece,
      fenBefore: m.before, fenAfter: m.after, classification: 'good', evalBeforeCp: 0, evalAfterCp: 0, mateIn: null,
      cpLoss: 0, accuracy: 85, bestMoveUci: null, bestMoveSan: null, explanation: '',
      isCheck: false, isCheckmate: false, isCastle: false, isEnPassant: false, isDraw: false,
    } as EvaluatedMove;
    return { ...base, ...patch(base) };
  });
  const { whiteAccuracy, blackAccuracy } = computeReviewAnalytics(moves);
  return {
    id: 'match_1', dateIso: '2026-01-01T00:00:00.000Z', mode: 'whatsapp_rivalry', botId: null, botName: 'Ada', botElo: 1000,
    playerColor: 'b', result: 'loss', resultReason: 'Checkmate', pgn: '', whiteAccuracy, blackAccuracy,
    eloBefore: 1000, eloAfter: 1000, eloDelta: 0, totalPlies: moves.length, openingName: '', moves, ...extra,
  };
}
const TEN = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'd6'];

test('moves without a grade give no accuracy instead of a perfect one', () => {
  const waiting = game(TEN, () => ({ pending: true }));
  assert.equal(waiting.blackAccuracy, 100, 'what the raw number says');
  assert.equal(getOwnAccuracy(waiting), null);
  assert.equal(getGameStats([waiting]).accuracy, null);

  const graded = game(TEN, () => ({ accuracy: 50 }));
  assert.equal(getOwnAccuracy(graded), graded.blackAccuracy);
  assert.equal(getGameStats([waiting, graded]).accuracy, graded.blackAccuracy);
});

test('moves without a grade do not count as strengths or weak spots', () => {
  const graded = game(TEN, () => ({ accuracy: 50 }));
  const waiting = game(TEN, () => ({ pending: true }), { id: 'match_2' });
  const score = (history: MatchSummary[]) => computeWizardDna(DEFAULT_PROFILE, history).axes.map((a) => a.score);
  assert.deepEqual(score([graded, waiting]), score([graded]));
});

test('an imported game is won or lost from the side the player had', () => {
  const imported = { id: 'import_1', playerColor: 'b', result: 'loss' } as const;
  assert.equal(getOwnResult(imported), 'win');
  assert.equal(getOwnResult({ ...imported, result: 'win' }), 'loss');
  assert.equal(getOwnResult({ ...imported, result: 'draw' }), 'draw');
  assert.equal(getOwnResult({ ...imported, playerColor: 'w' }), 'loss');
  assert.equal(getOwnResult({ ...imported, id: 'match_1' }), 'loss');
});

test('the average against a friend follows the final grades', () => {
  const booked = recordRivalryMatchResult([], { rivalName: 'Ada', outcome: 'win', playerAccuracy: 100, brilliantMoves: 0 });
  const [ada] = correctRivalryMatch(booked, 'ada', { accuracy: -38, brilliantMoves: 1 });
  assert.equal(ada.accuracySum, 62);
  assert.equal(ada.brilliantMoves, 1);
  assert.equal(ada.wins, 1);
  assert.equal(ada.gamesPlayed, 1);
  assert.equal(correctRivalryMatch(booked, 'Someone else', { accuracy: -38, brilliantMoves: 0 }), booked);
});
