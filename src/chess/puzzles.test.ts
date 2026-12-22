import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, type PieceSymbol, type Square } from 'chess.js';
import {
  CURATED_PUZZLES,
  createPuzzleStartPosition,
  getActiveStreak,
  getDailyPuzzleForDate,
  getPuzzleDifficulty,
  loadPuzzlePack,
  pickNextPracticePuzzle,
  recordPuzzleSolve,
  validatePuzzleMove,
} from './puzzles';
import type { PuzzleStats } from './types';

test('All puzzles have valid FENs and 100% legal winning lines', async () => {
  await loadPuzzlePack();
  assert.ok(CURATED_PUZZLES.length > 2000);
  const seenIds = new Set<string>();

  for (const p of CURATED_PUZZLES) {
    assert.ok(!seenIds.has(p.id), `Duplicate puzzle id ${p.id}`);
    seenIds.add(p.id);
    assert.ok(p.solutionUci.length >= 1 && p.solutionUci.length % 2 === 1, `Puzzle ${p.id} must end on a player move`);

    const { chess } = createPuzzleStartPosition(p);
    for (let i = 0; i < p.solutionUci.length; i++) {
      const uci = p.solutionUci[i];
      const from = uci.slice(0, 2) as Square;
      const to = uci.slice(2, 4) as Square;
      const promo = (uci[4] as PieceSymbol | undefined) ?? undefined;
      const mv = chess.move({ from, to, promotion: promo });
      assert.ok(mv, `Illegal solution move ${uci} at ply ${i} in puzzle ${p.id}`);
    }

    // If motif mentions Mate, verify final position is actually checkmate!
    if (/mate/i.test(p.motif)) {
      assert.equal(
        chess.isCheckmate(),
        true,
        `Puzzle ${p.id} (${p.motif}) did not end in checkmate! Final FEN: ${chess.fen()}`,
      );
    }
  }
});

test('Deterministic daily puzzle selection rotates across consecutive dates', () => {
  const d1 = getDailyPuzzleForDate('2026-11-23');
  const d1Repeat = getDailyPuzzleForDate('2026-11-23');
  const d2 = getDailyPuzzleForDate('2026-11-24');

  assert.equal(d1.id, d1Repeat.id);
  assert.notEqual(d1.id, d2.id);

  const seen = new Set<string>();
  for (let i = 0; i < 1000; i++) {
    const day = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
    const puzzle = getDailyPuzzleForDate(day);
    assert.ok(puzzle.rating >= 900 && puzzle.rating <= 1600, 'a daily puzzle suits most players');
    seen.add(puzzle.id);
  }
  assert.equal(seen.size, 1000, 'no daily repeats for years');
});

test('Puzzle move validator handles exact moves, wrong moves, and alternate checkmates', () => {
  const opera = CURATED_PUZZLES.find((p) => p.id === 'puz-09-opera-house')!;
  const { chess } = createPuzzleStartPosition(opera);

  // Wrong move rejected immediately
  const wrong = validatePuzzleMove(chess.fen(), opera, 0, 'b3', 'a4');
  assert.equal(wrong.accepted, false);
  assert.equal(wrong.isSolved, false);

  // Correct first move (Qb8+) accepted and advances stepIndex
  const step1 = validatePuzzleMove(chess.fen(), opera, 0, 'b3', 'b8');
  assert.equal(step1.accepted, true);
  assert.equal(step1.isSolved, false);
  assert.equal(step1.nextStepIndex, 1);

  // Apply move 1 + opponent reply Nxb8, then verify Rd8# solves puzzle
  chess.move({ from: 'b3', to: 'b8' });
  chess.move({ from: 'd7', to: 'b8' });
  const step3 = validatePuzzleMove(chess.fen(), opera, 2, 'd1', 'd8');
  assert.equal(step3.accepted, true);
  assert.equal(step3.isSolved, true);

  // Alternate checkmate test: White has two rook mates (Rd8# or Re8#), both accepted!
  const dualMatePuzzle = {
    id: 'test-alt',
    title: 'Dual Mate',
    motif: 'Mate in 1',
    rating: 900,
    fen: '6k1/5ppp/8/8/8/8/4RPPP/3R2K1 w - - 0 1',
    solutionUci: ['d1d8'],
    explanation: 'Mate',
  };
  const altCheck = validatePuzzleMove(dualMatePuzzle.fen, dualMatePuzzle, 0, 'e2', 'e8');
  assert.equal(altCheck.accepted, true);
  assert.equal(altCheck.isSolved, true);
  assert.equal(altCheck.isAlternateMate, true);
});

test('Daily streak increments on consecutive days, stays idempotent same day, and resets after two missed days', () => {
  const initial: PuzzleStats = {
    currentStreak: 0,
    bestStreak: 0,
    lastSolvedDailyDate: null,
    solvedIds: [],
    totalSolved: 0,
    rating: 900,
    rated: 0,
    rushBest: { three: 0, five: 0, survival: 0 },
    missedIds: [],
    restDay: null,
  };

  // Day 1 solve
  const s1 = recordPuzzleSolve(initial, 'puz-01-citadel-back-rank', true, '2026-11-23');
  assert.equal(s1.currentStreak, 1);
  assert.equal(s1.bestStreak, 1);
  assert.equal(s1.totalSolved, 1);

  // Re-solving same day does not double-increment streak
  const s1Again = recordPuzzleSolve(s1, 'puz-01-citadel-back-rank', true, '2026-11-23');
  assert.equal(s1Again.currentStreak, 1);
  assert.equal(s1Again.totalSolved, 1);

  // Bonus practice puzzle adds to solvedIds & totalSolved without altering daily streak
  const sBonus = recordPuzzleSolve(s1Again, 'puz-02-shadow-back-rank', false, '2026-11-23');
  assert.equal(sBonus.currentStreak, 1);
  assert.equal(sBonus.totalSolved, 2);

  // Consecutive next day increments streak to 2
  const s2 = recordPuzzleSolve(sBonus, 'puz-03-arabian-corner', true, '2026-11-24');
  assert.equal(s2.currentStreak, 2);
  assert.equal(s2.bestStreak, 2);

  // Skipping a day resets active display streak to 0 and next solve restarts at 1 while preserving bestStreak
  assert.equal(getActiveStreak(s2, '2026-11-26'), 2, 'one missed day is forgiven');
  assert.equal(getActiveStreak(s2, '2026-11-27'), 0);
  const sReset = recordPuzzleSolve(s2, 'puz-05-twin-rook-battery', true, '2026-11-27');
  assert.equal(sReset.currentStreak, 1);
  assert.equal(sReset.bestStreak, 2);

  // Next practice puzzle skips already-solved IDs
  const nextPrac = pickNextPracticePuzzle(sReset.solvedIds);
  assert.equal(sReset.solvedIds.includes(nextPrac.id), false);
});

test('Puzzle difficulty classifier categorizes ratings accurately into Easy, Medium, and Hard', () => {
  assert.equal(getPuzzleDifficulty(820).label, 'Easy');
  assert.equal(getPuzzleDifficulty(1199).label, 'Easy');
  assert.equal(getPuzzleDifficulty(1200).label, 'Medium');
  assert.equal(getPuzzleDifficulty(1620).label, 'Medium');
  assert.equal(getPuzzleDifficulty(1650).label, 'Hard');
  assert.equal(getPuzzleDifficulty(2150).label, 'Hard');

  const counts = { easy: 0, medium: 0, hard: 0 };
  for (const p of CURATED_PUZZLES) {
    counts[getPuzzleDifficulty(p.rating).level]++;
  }
  assert.ok(counts.easy > 0 && counts.medium > 0 && counts.hard > 0);
});
