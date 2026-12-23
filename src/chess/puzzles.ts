import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import type { PuzzleStats, TacticalPuzzle } from './types';

/** The kinds of puzzle in the large set, and what each one is about. */
export const LICHESS_MOTIF_NOTES: Record<string, string> = {
  'Smothered Mate': 'the king is boxed in by its own pieces, so the knight check cannot be escaped.',
  'Back-Rank Mate': 'the king is trapped on its back rank by its own pawns.',
  'Mate in 3': 'every reply is forced, and the third move is checkmate.',
  'Mate in 2': 'the first move leaves no way to stop checkmate on the next.',
  'Mate in 1': 'checkmate on the spot.',
  'Trapped Piece': 'the enemy piece has no safe square left.',
  Sacrifice: 'giving up material is worth it because the follow-up is forced.',
  'Discovered Attack': 'moving one piece opens the line of another, creating two threats at once.',
  Deflection: 'a key defender is dragged away from its job.',
  Skewer: 'the more valuable piece has to move and exposes the one behind it.',
  Pin: 'the pinned piece cannot move without exposing something bigger.',
  Fork: 'one piece attacks two targets, and only one can be saved.',
};

/**
 * Hand-picked puzzles. loadPuzzlePack() adds the large Lichess set behind them.
 * Every puzzle is verified by automated unit tests for 100% FIDE legality across
 * FEN, optional setupMoveUci, and every ply of solutionUci.
 */
export const CURATED_PUZZLES: TacticalPuzzle[] = [
  {
    id: 'puz-01-citadel-back-rank',
    title: 'Back-rank mate',
    motif: 'Back-Rank Mate',
    rating: 820,
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    solutionUci: ['d1d8'],
    explanation: 'Rd8# is mate on the back rank. The pawns on f7, g7 and h7 block their own king.',
  },
  {
    id: 'puz-02-shadow-back-rank',
    title: 'Back-rank mate for Black',
    motif: 'Back-Rank Mate',
    rating: 860,
    fen: '6k1/5ppp/8/8/4r3/8/5PPP/6K1 b - - 0 1',
    solutionUci: ['e4e1'],
    explanation: 'Re1# is mate. Nothing guards the first rank and the king is stuck behind its own pawns.',
  },
  {
    id: 'puz-03-arabian-corner',
    title: 'Arabian mate',
    motif: 'Arabian Mate',
    rating: 920,
    fen: '7k/2R5/5N2/8/8/8/6PP/6K1 w - - 0 1',
    solutionUci: ['c7h7'],
    explanation: 'Rh7# is the Arabian mate. The knight on f6 protects the rook and covers g8.',
  },
  {
    id: 'puz-04-scholars-strike',
    title: 'Mate on f7',
    motif: 'Mate in 1',
    rating: 950,
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    solutionUci: ['h5f7'],
    explanation: 'Qxf7# is mate. The c4 bishop protects the queen, so the king cannot take it.',
  },
  {
    id: 'puz-05-twin-rook-battery',
    title: 'Two rooks on one file',
    motif: 'Mate in 2',
    rating: 1040,
    fen: '3r2k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1',
    solutionUci: ['e2e8', 'd8e8', 'e1e8'],
    explanation: 'Re8+! makes the only defender capture. The second rook takes back on e8 with mate.',
  },
  {
    id: 'puz-06-obsidian-battery',
    title: 'Two rooks on one file for Black',
    motif: 'Mate in 2',
    rating: 1080,
    fen: '4r1k1/4rppp/8/8/8/8/5PPP/3R2K1 b - - 0 1',
    solutionUci: ['e7e1', 'd1e1', 'e8e1'],
    explanation: 'Re1+! forces the white rook to capture, then Rxe1# is mate.',
  },
  {
    id: 'puz-07-royal-cavalry',
    title: 'Knight fork on d6',
    motif: 'Knight Fork',
    rating: 1120,
    fen: '4k3/5q2/8/8/4N3/8/8/6K1 w - - 0 1',
    solutionUci: ['e4d6', 'e8d7', 'd6f7'],
    explanation: 'Nd6+! attacks the king on e8 and the queen on f7. The king has to move, and White takes the queen.',
  },
  {
    id: 'puz-08-midnight-fork',
    title: 'Knight fork on d3',
    motif: 'Knight Fork',
    rating: 1160,
    fen: '6k1/5ppp/8/4n3/8/8/5PPP/2Q1K3 b - - 0 1',
    solutionUci: ['e5d3', 'e1d2', 'd3c1'],
    explanation: 'Nd3+! attacks the king on e1 and the queen on c1. Black takes the queen next move.',
  },
  {
    id: 'puz-09-opera-house',
    title: 'The opera game',
    motif: 'Queen Sacrifice, Mate in 2',
    rating: 1210,
    fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16',
    solutionUci: ['b3b8', 'd7b8', 'd1d8'],
    explanation: 'The end of Paul Morphy’s opera game. Qb8+! pulls the knight off the d-file, then Rd8# is mate, protected by the g5 bishop.',
  },
  {
    id: 'puz-10-bishop-skewer',
    title: 'Skewer on the diagonal',
    motif: 'Bishop Skewer',
    rating: 1240,
    fen: '6k1/4bppp/1p6/8/3K4/8/6PP/6R1 b - - 0 1',
    solutionUci: ['e7c5', 'd4d3', 'c5g1'],
    explanation: 'Bc5+! is protected by the b6 pawn. The king must move and the rook behind it falls.',
  },
  {
    id: 'puz-11-discovered-crown',
    title: 'Discovered attack',
    motif: 'Discovered Attack',
    rating: 1280,
    fen: '4k3/5ppp/8/4q3/4B3/8/5PPP/4R1K1 w - - 0 1',
    solutionUci: ['e4c6', 'e8d8', 'e1e5'],
    explanation: 'Bc6+! gives check and opens the e-file. While Black answers the check, White wins the queen on e5.',
  },
  {
    id: 'puz-12-file-skewer',
    title: 'Skewer on the 8th rank',
    motif: 'Rook Skewer',
    rating: 1310,
    fen: 'q3k3/5pp1/8/8/8/8/5PP1/6KR w - - 0 1',
    solutionUci: ['h1h8', 'e8e7', 'h8a8'],
    explanation: 'Rh8+! makes the king leave the 8th rank, and the rook takes the queen on a8.',
  },
  {
    id: 'puz-13-smothered-crown',
    title: 'Smothered mate',
    motif: 'Smothered Mate, Mate in 2',
    rating: 1360,
    fen: '5r1k/6pp/7N/8/8/1Q6/6PP/6K1 w - - 0 1',
    solutionUci: ['b3g8', 'f8g8', 'h6f7'],
    explanation: 'Qg8+! makes the rook take on g8, right next to its king. Then Nf7# is mate.',
  },
  {
    id: 'puz-14-dark-smother',
    title: 'Smothered mate for Black',
    motif: 'Smothered Mate, Mate in 2',
    rating: 1410,
    fen: '6k1/5ppp/8/8/8/7n/5qPP/5R1K b - - 0 1',
    solutionUci: ['f2g1', 'f1g1', 'h3f2'],
    explanation: 'Qg1+! forces Rxg1, because the h3 knight protects the queen. The king is boxed in and Nf2# is mate.',
  },
  {
    id: 'puz-15-anastasia-corridor',
    title: 'Anastasia’s mate',
    motif: 'Anastasia’s Mate, Mate in 2',
    rating: 1460,
    fen: '5rk1/4Nppp/8/4R2Q/8/8/5PPP/6K1 w - - 0 1',
    solutionUci: ['h5h7', 'g8h7', 'e5h5'],
    explanation: 'Qxh7+! pulls the king onto the open h-file. Rh5# is mate because the e7 knight covers g8 and g6.',
  },
  {
    id: 'puz-16-anastasia-mirror',
    title: 'Anastasia’s mate for Black',
    motif: 'Anastasia’s Mate, Mate in 2',
    rating: 1510,
    fen: '6k1/5ppp/8/8/4r2q/8/4nPPP/5RK1 b - - 0 1',
    solutionUci: ['h4h2', 'g1h2', 'e4h4'],
    explanation: 'Qxh2+! pulls the king to h2. Rh4# is mate because the e2 knight covers g1 and g3.',
  },
  {
    id: 'puz-17-bodens-cross',
    title: 'Boden’s mate',
    motif: 'Boden’s Mate, Mate in 2',
    rating: 1570,
    fen: '2kr4/pp1p1ppp/2p5/8/5B2/2Q5/PPP2PPP/2KR1B2 w - - 0 1',
    solutionUci: ['c3c6', 'b7c6', 'f1a6'],
    explanation: 'Qxc6+! opens the diagonal from a6 to c8. Then Ba6# is mate together with the f4 bishop.',
  },
  {
    id: 'puz-18-absolute-pin',
    title: 'Pin the queen',
    motif: 'Absolute Pin',
    rating: 1620,
    fen: '4k3/5ppp/2q5/8/P7/8/5PPP/5BK1 w - - 0 1',
    solutionUci: ['f1b5', 'c6b5', 'a4b5'],
    explanation: 'Bb5! pins the queen to the king on e8. The a4 pawn protects the bishop, so White wins the queen for it.',
  },
  {
    id: 'puz-19-legals-trap',
    title: 'Légal’s mate',
    motif: 'Queen Sacrifice, Mate in 3',
    rating: 1680,
    fen: 'r2qkb1r/ppp2ppp/2np4/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5',
    solutionUci: ['f3e5', 'g4d1', 'c4f7', 'e8e7', 'c3d5'],
    explanation: 'Nxe5! leaves the queen. After Bxd1, Bxf7+ Ke7 Nd5# is mate.',
  },
  {
    id: 'puz-20-underpromotion-fork',
    title: 'Promote to a knight',
    motif: 'Underpromotion Fork',
    rating: 1760,
    fen: '8/3q1P1k/8/8/8/8/8/6K1 w - - 0 1',
    solutionUci: ['f7f8n', 'h7g7', 'f8d7'],
    explanation: 'f8=N+! A knight on f8 attacks h7 and d7 at the same time. A queen there would just be taken.',
  },
  {
    id: 'puz-21-reti-double-check',
    title: 'Double check',
    motif: 'Queen Sacrifice, Mate in 3',
    rating: 1850,
    fen: '4kb2/pp2pppp/8/8/8/3Q4/PPPB1PPP/3R2K1 w - - 0 1',
    solutionUci: ['d3d8', 'e8d8', 'd2a5', 'd8c8', 'd1d8'],
    explanation: 'Qd8+! pulls the king onto the d-file. Ba5+ is double check, and Rd8# is mate.',
  },
  {
    id: 'puz-22-deflection-overloaded',
    title: 'Overloaded rook',
    motif: 'Deflection, Mate in 2',
    rating: 1920,
    fen: '3r2k1/3q1ppp/8/1Q6/8/8/5PPP/4R1K1 w - - 0 1',
    solutionUci: ['b5d7', 'd8d7', 'e1e8'],
    explanation: 'Qxd7! The rook has to guard two things. If it takes on d7, Re8# is mate.',
  },
  {
    id: 'puz-23-gilded-clearance',
    title: 'Clear the square',
    motif: 'Rook Sacrifice, Mate in 2',
    rating: 2010,
    fen: '5rk1/5ppR/8/5QN1/8/8/5PPP/6K1 w - - 0 1',
    solutionUci: ['h7h8', 'g8h8', 'f5h7'],
    explanation: 'Rh8+! clears h7. After Kxh8, Qh7# is mate, protected by the g5 knight.',
  },
  {
    id: 'puz-24-philidor-legacy',
    title: 'Philidor’s smothered mate',
    motif: '4-Move Smothered Mate',
    rating: 2150,
    fen: 'r6k/6pp/8/6N1/1B6/1Q6/6PP/6K1 w - - 0 1',
    solutionUci: ['g5f7', 'h8g8', 'f7h6', 'g8h8', 'b3g8', 'a8g8', 'h6f7'],
    explanation: 'The full smothered mate: Nf7+ Kg8 Nh6+ (double check, and the b4 bishop covers f8) Kh8 Qg8+! Rxg8 Nf7#.',
  },
];

let packLoad: Promise<void> | null = null;
let packReady = false;
export const isPuzzlePackReady = (): boolean => packReady;

/** Fetches the community puzzles from Lichess (CC0), easiest first. Kept out of the first download. */
export function loadPuzzlePack(): Promise<void> {
  packLoad ??= import('./lichessPuzzles').then(
    ({ LICHESS_PUZZLES }) => {
      const counters: Record<string, number> = {};
      for (const [id, motif, rating, fen, moves] of LICHESS_PUZZLES) {
        const [setupMoveUci, ...solutionUci] = moves.split(' ');
        counters[motif] = (counters[motif] ?? 0) + 1;
        CURATED_PUZZLES.push({
          id: `lichess-${id}`,
          title: `${motif} #${counters[motif]}`,
          motif,
          rating,
          fen,
          setupMoveUci,
          solutionUci,
          explanation: `${motif}: ${LICHESS_MOTIF_NOTES[motif]}`,
        });
      }
      packReady = true;
    },
    (error) => {
      packLoad = null; // offline before the first full download: try again next time
      throw error;
    },
  );
  return packLoad;
}

export type PuzzleDifficulty = 'easy' | 'medium' | 'hard';

export interface PuzzleDifficultyMeta {
  level: PuzzleDifficulty;
  label: 'Easy' | 'Medium' | 'Hard';
  color: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
}

/**
 * Classifies puzzle difficulty into Easy, Medium, or Hard based on tactical Elo rating.
 */
export function getPuzzleDifficulty(rating: number): PuzzleDifficultyMeta {
  if (rating < 1200) {
    return {
      level: 'easy',
      label: 'Easy',
      color: '#96BC4B',
      bgClass: 'bg-[#96BC4B]/15',
      borderClass: 'border-[#96BC4B]/40',
      textClass: 'text-[#B9DC74]',
    };
  }
  if (rating < 1650) {
    return {
      level: 'medium',
      label: 'Medium',
      color: '#F0C15C',
      bgClass: 'bg-[#F0C15C]/15',
      borderClass: 'border-[#F0C15C]/40',
      textClass: 'text-[#F5CF7A]',
    };
  }
  return {
    level: 'hard',
    label: 'Hard',
    color: '#E05252',
    bgClass: 'bg-[#CA3431]/20',
    borderClass: 'border-[#CA3431]/45',
    textClass: 'text-[#FCA5A5]',
  };
}

/**
 * Formats a Date into local YYYY-MM-DD for deterministic Daily Puzzle selection & streak tracking.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Computes YYYY-MM-DD for yesterday relative to `dateKey`.
 */
export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

/** The daily puzzle is for everyone, so it is never at the very easy or very hard end. */
let dailyPool: { from: number; puzzles: TacticalPuzzle[] } | null = null;
function getDailyPool(): TacticalPuzzle[] {
  if (dailyPool?.from !== CURATED_PUZZLES.length) {
    dailyPool = {
      from: CURATED_PUZZLES.length,
      puzzles: CURATED_PUZZLES.filter((p) => p.rating >= 900 && p.rating <= 1600),
    };
  }
  return dailyPool.puzzles;
}

/**
 * Deterministically selects today's Daily Puzzle from the offline curated pack using local calendar date.
 */
export function getDailyPuzzleForDate(dateKey: string = getLocalDateKey()): TacticalPuzzle {
  // Stable integer hash of YYYY-MM-DD so consecutive days step smoothly without clumping
  const [y, m, d] = dateKey.split('-').map(Number);
  const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  // 211 is prime and does not divide the pack size, so every puzzle comes up once per cycle and
  // neighbouring days differ in difficulty
  const pool = getDailyPool();
  const size = pool.length;
  return pool[(((dayNumber * 211) % size) + size) % size];
}

/** Everyone gets the same daily puzzle, which can be far above a newcomer. */
export const isDailyTooHard = (puzzle: TacticalPuzzle, stats: Pick<PuzzleStats, 'rating'>): boolean =>
  puzzle.rating > (stats.rating ?? START_PUZZLE_RATING) + 300;

/**
 * Returns the side the player solves as (after optional setupMoveUci).
 */
export function getPuzzlePlayerColor(puzzle: TacticalPuzzle): Color {
  // Read straight from the FEN: the library calls this for hundreds of puzzles at once
  const toMove = puzzle.fen.split(' ')[1] as Color;
  if (!puzzle.setupMoveUci) return toMove;
  return toMove === 'w' ? 'b' : 'w';
}

/**
 * Returns the starting Chess board ready for the player's first move (with setupMoveUci applied if present).
 */
export function createPuzzleStartPosition(puzzle: TacticalPuzzle): {
  chess: Chess;
  playerColor: Color;
  setupFrom?: Square;
  setupTo?: Square;
} {
  const chess = new Chess(puzzle.fen);
  let setupFrom: Square | undefined;
  let setupTo: Square | undefined;
  if (puzzle.setupMoveUci) {
    const m = chess.move({
      from: puzzle.setupMoveUci.slice(0, 2) as Square,
      to: puzzle.setupMoveUci.slice(2, 4) as Square,
      promotion: (puzzle.setupMoveUci[4] as PieceSymbol | undefined) ?? undefined,
    });
    if (m) {
      setupFrom = m.from;
      setupTo = m.to;
    }
  }
  return {
    chess,
    playerColor: chess.turn(),
    setupFrom,
    setupTo,
  };
}

export interface PuzzleMoveCheck {
  accepted: boolean;
  isSolved: boolean;
  san: string;
  uci: string;
  nextStepIndex: number;
  isAlternateMate: boolean;
}

/**
 * Validates a player's attempted move against the puzzle's winning line.
 * Accepts either the exact expected UCI move OR any immediate legal checkmate.
 */
export function validatePuzzleMove(
  currentFen: string,
  puzzle: TacticalPuzzle,
  stepIndex: number,
  from: Square,
  to: Square,
  promotion?: PieceSymbol,
): PuzzleMoveCheck {
  const chess = new Chess(currentFen);
  let move;
  try {
    move = chess.move({ from, to, promotion });
  } catch {
    return {
      accepted: false,
      isSolved: false,
      san: '',
      uci: from + to + (promotion ?? ''),
      nextStepIndex: stepIndex,
      isAlternateMate: false,
    };
  }
  if (!move) {
    return {
      accepted: false,
      isSolved: false,
      san: '',
      uci: from + to + (promotion ?? ''),
      nextStepIndex: stepIndex,
      isAlternateMate: false,
    };
  }

  const uci = move.from + move.to + (move.promotion ?? '');
  const expectedUci = puzzle.solutionUci[stepIndex];

  if (uci === expectedUci) {
    const nextStep = stepIndex + 1;
    return {
      accepted: true,
      isSolved: nextStep >= puzzle.solutionUci.length,
      san: move.san,
      uci,
      nextStepIndex: nextStep,
      isAlternateMate: false,
    };
  }

  // Also accept any alternative immediate legal checkmate!
  if (chess.isCheckmate()) {
    return {
      accepted: true,
      isSolved: true,
      san: move.san,
      uci,
      nextStepIndex: puzzle.solutionUci.length,
      isAlternateMate: true,
    };
  }

  return {
    accepted: false,
    isSolved: false,
    san: move.san,
    uci,
    nextStepIndex: stepIndex,
    isAlternateMate: false,
  };
}

/**
 * Computes updated PuzzleStats upon solving a puzzle (handles Daily consecutive-day streak idempotently).
 */
export function recordPuzzleSolve(
  prev: PuzzleStats,
  puzzleId: string,
  isDaily: boolean,
  todayKey: string = getLocalDateKey(),
): PuzzleStats {
  const alreadySolvedId = prev.solvedIds.includes(puzzleId);
  const solvedIds = alreadySolvedId ? prev.solvedIds : [...prev.solvedIds, puzzleId];
  const totalSolved = alreadySolvedId ? prev.totalSolved : prev.totalSolved + 1;

  if (!isDaily) {
    return {
      ...prev,
      solvedIds,
      totalSolved,
    };
  }

  // Already solved today's daily puzzle — keep streak idempotent
  if (prev.lastSolvedDailyDate === todayKey) {
    return {
      ...prev,
      solvedIds,
      totalSolved,
    };
  }

  const held = getActiveStreak(prev, todayKey);
  const nextStreak = held + 1;
  const missedDay = getPreviousDateKey(todayKey);

  return {
    ...prev,
    currentStreak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
    lastSolvedDailyDate: todayKey,
    restDay: held > 0 && prev.lastSolvedDailyDate !== missedDay ? missedDay : prev.restDay,
    solvedIds,
    totalSolved,
  };
}

/** One missed day does not break a streak, as long as the day missed before it is at least a week back. */
export function getActiveStreak(stats: PuzzleStats, todayKey: string = getLocalDateKey()): number {
  const last = stats.lastSolvedDailyDate;
  if (!last) return 0;
  const yesterday = getPreviousDateKey(todayKey);
  if (last === todayKey || last === yesterday) return stats.currentStreak;
  if (last !== getPreviousDateKey(yesterday)) return 0;
  let weekBefore = yesterday;
  for (let i = 0; i < 7; i++) weekBefore = getPreviousDateKey(weekBefore);
  return !stats.restDay || stats.restDay <= weekBefore ? stats.currentStreak : 0;
}

/** True when yesterday was missed and solving today's puzzle still saves the streak. */
export const isStreakAtRisk = (stats: PuzzleStats, todayKey: string): boolean =>
  getActiveStreak(stats, todayKey) > 0 &&
  stats.lastSolvedDailyDate !== todayKey &&
  stats.lastSolvedDailyDate !== getPreviousDateKey(todayKey);

export const MISSED_LIMIT = 200;

/** Missed puzzles, the longest waiting first. Whether they are due is up to the review plan. */
export function getMissedPuzzles(stats: PuzzleStats): TacticalPuzzle[] {
  if (stats.missedIds.length === 0) return [];
  const byId = new Map(CURATED_PUZZLES.map((p) => [p.id, p]));
  return stats.missedIds.flatMap((id) => byId.get(id) ?? []);
}

export interface PracticeFilter {
  /** Only this kind of puzzle. */
  motif?: string;
  /** Close to this strength, with some variety. */
  rating?: number;
}

/** Picks the next unsolved practice puzzle, starting over once everything that fits is solved. */
export function pickNextPracticePuzzle(
  solvedIds: string[],
  currentId?: string,
  { motif, rating }: PracticeFilter = {},
): TacticalPuzzle {
  const others = CURATED_PUZZLES.filter((p) => p.id !== currentId && (!motif || p.motif === motif));
  const pool = others.length > 0 ? others : CURATED_PUZZLES;
  const solved = new Set(solvedIds);
  const unsolved = pool.filter((p) => !solved.has(p.id));
  if (rating !== undefined) {
    const near = [...(unsolved.length > 0 ? unsolved : pool)]
      .sort((a, b) => Math.abs(a.rating - rating) - Math.abs(b.rating - rating))
      .slice(0, 12);
    return near[Math.floor(Math.random() * near.length)];
  }
  if (unsolved.length > 0) return unsolved[0];
  const after = pool.findIndex((p) => p.rating >= (CURATED_PUZZLES.find((c) => c.id === currentId)?.rating ?? 0));
  return pool[Math.max(0, after)];
}

export interface ThemeProgress {
  motif: string;
  solved: number;
  total: number;
}

/** The kinds of puzzle there are, with how many of each are solved. */
export function getThemeProgress(solvedIds: string[]): ThemeProgress[] {
  const solved = new Set(solvedIds);
  const themes = new Map<string, ThemeProgress>();
  for (const puzzle of CURATED_PUZZLES) {
    if (!(puzzle.motif in LICHESS_MOTIF_NOTES)) continue;
    const entry = themes.get(puzzle.motif) ?? { motif: puzzle.motif, solved: 0, total: 0 };
    entry.total++;
    if (solved.has(puzzle.id)) entry.solved++;
    themes.set(puzzle.motif, entry);
  }
  return [...themes.values()];
}

export const START_PUZZLE_RATING = 900;

/** Elo step after one puzzle. The first twenty move faster so the level is found quickly. */
export function nextPuzzleRating(rating: number, played: number, puzzleRating: number, won: boolean): number {
  const expected = 1 / (1 + 10 ** ((puzzleRating - rating) / 400));
  const step = (played < 20 ? 48 : 20) * ((won ? 1 : 0) - expected);
  return Math.max(300, Math.min(3000, Math.round(rating + step)));
}
