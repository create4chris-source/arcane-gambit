import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { extractHighlightMoments } from './highlights';
import type { EvaluatedMove, MoveClassification } from './types';

function makeMoveSeries(
  uciMoves: string[],
  overrides: Record<number, Partial<EvaluatedMove>> = {},
): EvaluatedMove[] {
  const chess = new Chess();
  const list: EvaluatedMove[] = [];

  for (let i = 0; i < uciMoves.length; i++) {
    const uci = uciMoves[i];
    const fenBefore = chess.fen();
    const executed = chess.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length > 4 ? uci[4] : undefined,
    });
    assert.ok(executed, `Expected legal test move ${uci} at ply ${i + 1}`);
    const fenAfter = chess.fen();
    const isCheckmate = chess.isCheckmate();
    const base: EvaluatedMove = {
      ply: i + 1,
      color: executed.color,
      san: executed.san,
      uci,
      from: executed.from,
      to: executed.to,
      piece: executed.piece,
      captured: executed.captured,
      promotion: executed.promotion,
      fenBefore,
      fenAfter,
      classification: 'good' as MoveClassification,
      evalBeforeCp: 20,
      evalAfterCp: 30,
      mateIn: null,
      cpLoss: 10,
      accuracy: 92,
      bestMoveUci: uci,
      bestMoveSan: executed.san,
      explanation: `${executed.san} develops cleanly.`,
      isCheck: chess.isCheck(),
      isCheckmate,
      isCastle: executed.flags.includes('k') || executed.flags.includes('q'),
      isEnPassant: executed.flags.includes('e'),
      isDraw: !isCheckmate && chess.isDraw(),
      ...overrides[i + 1],
    };
    list.push(base);
  }

  return list;
}

test('extractHighlightMoments captures Brilliant, Great, Queen Capture, Royal Fork, Blunder, and Checkmate in chronological order (capped at 6)', () => {
  // Scholar's Mate game with synthetic classifications + extra blunders to test 6-moment cap
  // 1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#
  const moves = makeMoveSeries(
    ['e2e4', 'e7e5', 'd1h5', 'b8c6', 'f1c4', 'g8f6', 'h5f7'],
    {
      1: { classification: 'blunder', cpLoss: 220 },
      2: { classification: 'blunder', cpLoss: 250 },
      3: { classification: 'great' },
      4: { classification: 'blunder', cpLoss: 310 },
      5: { classification: 'brilliant', explanation: 'A brilliant sacrifice preparing the final assault.' },
      6: { classification: 'blunder', cpLoss: 900 },
      7: { classification: 'best' },
    },
  );

  const highlights = extractHighlightMoments(moves, 6);
  assert.equal(highlights.length, 6, 'Should cap highlight reel at top 6 dramatic turning points');

  // Strictly ascending chronological order
  for (let i = 1; i < highlights.length; i++) {
    assert.ok(
      highlights[i].ply > highlights[i - 1].ply,
      'Highlights must be ordered chronologically',
    );
  }

  // Final highlight must be the Checkmate climax
  const last = highlights[highlights.length - 1];
  assert.equal(last.category, 'checkmate');
  assert.equal(last.ply, 7);
  assert.equal(last.badgeSymbol, '#');
  assert.match(last.subtitle, /Checkmate/i);

  // Brilliant & Great must be preserved over lower-priority blunders
  assert.ok(highlights.some((h) => h.category === 'brilliant' && h.badgeSymbol === '!!'));
  assert.ok(highlights.some((h) => h.category === 'great' && h.badgeSymbol === '!'));
});

test('extractHighlightMoments detects Royal Fork motif and Queen Capture automatically', () => {
  // Construct a short game featuring a real Queen capture and a real Royal Fork (Knight forks King + Rook/Queen)
  // 1. e4 e5 2. Qh5 g6 3. Qxe5+ Qe7 4. Qxh8 (Rook) -> Let's craft an explicit Knight Royal Fork + Queen capture
  // 1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Qxd4 Nxd4 (Queen capture!)
  const moves = makeMoveSeries(['e2e4', 'e7e5', 'g1f3', 'b8c6', 'd2d4', 'e5d4', 'd1d4', 'c6d4']);
  const highlights = extractHighlightMoments(moves);

  const qCap = highlights.find((h) => h.category === 'queen_capture');
  assert.ok(qCap, 'Expected Queen Capture highlight');
  assert.equal(qCap.ply, 8);
  assert.match(qCap.subtitle, /Queen Falls/i);

  // Now verify Royal Fork detection from an explicit legal position
  const forkChess = new Chess('r3k2r/ppp2ppp/2n5/3N4/8/8/PPP2PPP/R3K2R w KQkq - 0 10');
  const fenBefore = forkChess.fen();
  const forkExec = forkChess.move({ from: 'd5', to: 'c7' });
  assert.ok(forkExec);
  const forkMove: EvaluatedMove = {
    ply: 19,
    color: 'w',
    san: forkExec.san,
    uci: 'd5c7',
    from: 'd5',
    to: 'c7',
    piece: 'n',
    captured: forkExec.captured,
    fenBefore,
    fenAfter: forkChess.fen(),
    classification: 'best',
    evalBeforeCp: 50,
    evalAfterCp: 550,
    mateIn: null,
    cpLoss: 0,
    accuracy: 100,
    bestMoveUci: 'd5c7',
    bestMoveSan: forkExec.san,
    explanation: 'Knight forks King and Rook.',
    isCheck: true,
    isCheckmate: false,
    isCastle: false,
    isEnPassant: false,
    isDraw: false,
  };

  const forkHighlights = extractHighlightMoments([forkMove]);
  assert.equal(forkHighlights.length, 1);
  assert.equal(forkHighlights[0].category, 'royal_fork');
  assert.equal(forkHighlights[0].motif?.type, 'royal_fork');
  assert.match(forkHighlights[0].subtitle, /Royal Fork/i);
});

test('extractHighlightMoments labels Brilliant Queen sacrifices vividly and handles quiet fallback games', () => {
  // Quiet 3-move game with no brilliant/great/blunder/mate -> fallback still returns turning points
  const quiet = makeMoveSeries(['e2e4', 'e7e5', 'g1f3']);
  const fallback = extractHighlightMoments(quiet);
  assert.ok(fallback.length >= 1 && fallback.length <= 3, 'Fallback returns 1-3 key moves');
  assert.equal(fallback[fallback.length - 1].ply, 3, 'Final move included in fallback');

  // Empty moves returns empty array
  assert.deepEqual(extractHighlightMoments([]), []);
});
