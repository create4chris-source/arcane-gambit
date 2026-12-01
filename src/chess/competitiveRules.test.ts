import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import {
  canEngageTouchMoveLock,
  isPremoveGeometryValid,
  isPremoveSupportedMode,
  resolvePremoveTap,
  resolveTouchMoveTap,
  shouldAwardIronmanLaurel,
  validateQueuedPremove,
} from './competitiveRules';

test('isPremoveSupportedMode enables premoves for bot and tower modes only', () => {
  assert.equal(isPremoveSupportedMode('bot'), true);
  assert.equal(isPremoveSupportedMode('tower'), true);
  assert.equal(isPremoveSupportedMode('pass_and_play'), false);
  assert.equal(isPremoveSupportedMode('analysis'), false);
  assert.equal(isPremoveSupportedMode('whatsapp_rivalry'), false);
});

test('isPremoveGeometryValid supports forward/diagonal pawns, recaptures on friendly squares, knights, sliders, and castling', () => {
  const chess = new Chess();
  chess.move('e4'); // Now Black's turn, White is premoving

  // Pawn 1 & 2 forward, diagonal capture premove
  assert.equal(isPremoveGeometryValid(chess, 'w', 'd2', 'd4'), true);
  assert.equal(isPremoveGeometryValid(chess, 'w', 'd2', 'd3'), true);
  assert.equal(isPremoveGeometryValid(chess, 'w', 'd2', 'e3'), true);
  assert.equal(isPremoveGeometryValid(chess, 'w', 'd2', 'd5'), false);

  // Recapture onto square currently occupied by own pawn (e.g., Q on d1 premoving d1->d2 or B f1->e2)
  assert.equal(isPremoveGeometryValid(chess, 'w', 'd1', 'd2'), true);
  assert.equal(isPremoveGeometryValid(chess, 'w', 'g1', 'f3'), true);
  assert.equal(isPremoveGeometryValid(chess, 'w', 'g1', 'e2'), true);
  assert.equal(isPremoveGeometryValid(chess, 'w', 'g1', 'g3'), false);

  // King castling premove targets
  assert.equal(isPremoveGeometryValid(chess, 'w', 'e1', 'g1'), true);
  assert.equal(isPremoveGeometryValid(chess, 'w', 'e1', 'c1'), true);
  assert.equal(isPremoveGeometryValid(chess, 'w', 'e1', 'h1'), false);

  // Cannot premove opponent's piece
  assert.equal(isPremoveGeometryValid(chess, 'w', 'e7', 'e5'), false);
});

test('resolvePremoveTap queues premove and tapping anywhere else cancels immediately', () => {
  const chess = new Chess();
  chess.move('e4'); // Black to move

  // Tap friendly knight -> selects origin
  const step1 = resolvePremoveTap(chess, 'w', 'g1', null, null);
  assert.deepEqual(step1, { action: 'selected_origin', origin: 'g1', queued: null });

  // Tap valid target f3 -> queues premove
  const step2 = resolvePremoveTap(chess, 'w', 'f3', 'g1', null);
  assert.deepEqual(step2, {
    action: 'queued',
    origin: null,
    queued: { from: 'g1', to: 'f3' },
  });

  // Tapping anywhere else while queued cancels immediately
  const step3 = resolvePremoveTap(chess, 'w', 'a4', null, { from: 'g1', to: 'f3' });
  assert.deepEqual(step3, { action: 'cancelled', origin: null, queued: null });

  // Tapping same piece while queued also cancels immediately
  const step4 = resolvePremoveTap(chess, 'w', 'g1', null, { from: 'g1', to: 'f3' });
  assert.deepEqual(step4, { action: 'cancelled', origin: null, queued: null });
});

test('validateQueuedPremove executes legal premoves, cancels illegal ones, and auto-queens promotions', () => {
  // 1. Legal premove
  const chess1 = new Chess();
  chess1.move('e4');
  chess1.move('e5');
  const res1 = validateQueuedPremove(chess1, { from: 'g1', to: 'f3' });
  assert.deepEqual(res1, { legal: true, from: 'g1', to: 'f3', promotion: undefined });

  // 2. Illegal premove (bot moved Queen to check, making Nf3 illegal)
  const chess2 = new Chess('rnb1kbnr/pppp1ppp/8/4p3/4P2q/5P2/PPPP2PP/RNBQKBNR w KQkq - 1 3');
  const res2 = validateQueuedPremove(chess2, { from: 'g1', to: 'f3' });
  assert.deepEqual(res2, { legal: false });

  // 3. Promotion premove auto-selects Queen
  const chess3 = new Chess('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  const res3 = validateQueuedPremove(chess3, { from: 'a7', to: 'a8' });
  assert.deepEqual(res3, { legal: true, from: 'a7', to: 'a8', promotion: 'q' });
});

test('Touch-Move Ironman locks movable pieces, refuses switching, and does not lock blocked pieces', () => {
  const chess = new Chess();

  // Blocked rook on a1 has 0 legal moves -> must NOT lock
  assert.equal(canEngageTouchMoveLock(chess, 'a1', true), false);
  assert.deepEqual(resolveTouchMoveTap(chess, null, 'a1', true), { kind: 'ignore' });

  // Pawn on e2 has legal moves -> locks on touch
  assert.equal(canEngageTouchMoveLock(chess, 'e2', true), true);
  assert.deepEqual(resolveTouchMoveTap(chess, null, 'e2', true), {
    kind: 'lock',
    lockedSquare: 'e2',
  });

  // Trying to switch to d2 or knight g1 while e2 is locked is BLOCKED
  assert.deepEqual(resolveTouchMoveTap(chess, 'e2', 'd2', true), {
    kind: 'blocked',
    lockedSquare: 'e2',
  });
  assert.deepEqual(resolveTouchMoveTap(chess, 'e2', 'g1', true), {
    kind: 'blocked',
    lockedSquare: 'e2',
  });
  // Trying to deselect e2 by tapping e2 again is also BLOCKED
  assert.deepEqual(resolveTouchMoveTap(chess, 'e2', 'e2', true), {
    kind: 'blocked',
    lockedSquare: 'e2',
  });

  // Tapping legal destination e4 executes the move
  assert.deepEqual(resolveTouchMoveTap(chess, 'e2', 'e4', true), {
    kind: 'move',
    from: 'e2',
    to: 'e4',
    needsPromotion: false,
  });

  // When disabled, returns standard behavior
  assert.deepEqual(resolveTouchMoveTap(chess, null, 'e2', false), { kind: 'standard' });
});

test('shouldAwardIronmanLaurel only awards badge on win with Touch-Move Ironman enabled', () => {
  assert.equal(shouldAwardIronmanLaurel('win', true), true);
  assert.equal(shouldAwardIronmanLaurel('win', false), false);
  assert.equal(shouldAwardIronmanLaurel('win', undefined), false);
  assert.equal(shouldAwardIronmanLaurel('draw', true), false);
  assert.equal(shouldAwardIronmanLaurel('loss', true), false);
});
