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
    title: 'Citadel Back-Rank',
    motif: 'Back-Rank Mate',
    rating: 820,
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    solutionUci: ['d1d8'],
    explanation: 'Rd8# delivers an immediate back-rank checkmate — the Black pawns on f7, g7, and h7 seal their own King in.',
  },
  {
    id: 'puz-02-shadow-back-rank',
    title: 'Shadow Corridor',
    motif: 'Back-Rank Mate',
    rating: 860,
    fen: '6k1/5ppp/8/8/4r3/8/5PPP/6K1 b - - 0 1',
    solutionUci: ['e4e1'],
    explanation: 'Re1# punishes White’s unguarded first rank, trapping the King behind its own pawns.',
  },
  {
    id: 'puz-03-arabian-corner',
    title: 'Arabian Corner Mate',
    motif: 'Arabian Mate',
    rating: 920,
    fen: '7k/2R5/5N2/8/8/8/6PP/6K1 w - - 0 1',
    solutionUci: ['c7h7'],
    explanation: 'Rh7# completes the classic Arabian Mate: the Knight on f6 defends h7 while cutting off the g8 escape square.',
  },
  {
    id: 'puz-04-scholars-strike',
    title: 'Lantern Gambit Strike',
    motif: 'Mate in 1',
    rating: 950,
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    solutionUci: ['h5f7'],
    explanation: 'Qxf7# hits the weakest square around Black’s King, supported cleanly by the c4 Bishop.',
  },
  {
    id: 'puz-05-twin-rook-battery',
    title: 'Twin Rook Battery',
    motif: 'Mate in 2',
    rating: 1040,
    fen: '3r2k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1',
    solutionUci: ['e2e8', 'd8e8', 'e1e8'],
    explanation: 'Re8+! deflects Black’s sole defender on the back rank, letting the second Rook recapture on e8 with checkmate.',
  },
  {
    id: 'puz-06-obsidian-battery',
    title: 'Obsidian Rook Battery',
    motif: 'Mate in 2',
    rating: 1080,
    fen: '4r1k1/4rppp/8/8/8/8/5PPP/3R2K1 b - - 0 1',
    solutionUci: ['e7e1', 'd1e1', 'e8e1'],
    explanation: 'Re1+! forces White’s Rook to capture, clearing the way for Rxe1# on the first rank.',
  },
  {
    id: 'puz-07-royal-cavalry',
    title: 'The Royal Cavalry',
    motif: 'Knight Fork',
    rating: 1120,
    fen: '4k3/5q2/8/8/4N3/8/8/6K1 w - - 0 1',
    solutionUci: ['e4d6', 'e8d7', 'd6f7'],
    explanation: 'Nd6+! forks both Black’s King on e8 and Queen on f7 simultaneously; once the King steps out of check, White wins the Queen.',
  },
  {
    id: 'puz-08-midnight-fork',
    title: 'Midnight Knight Fork',
    motif: 'Knight Fork',
    rating: 1160,
    fen: '6k1/5ppp/8/4n3/8/8/5PPP/2Q1K3 b - - 0 1',
    solutionUci: ['e5d3', 'e1d2', 'd3c1'],
    explanation: 'Nd3+! springs a decisive royal fork on the e1 King and c1 Queen, winning the Queen next move.',
  },
  {
    id: 'puz-09-opera-house',
    title: 'The Opera House Finish',
    motif: 'Queen Sacrifice · Mate in 2',
    rating: 1210,
    fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16',
    solutionUci: ['b3b8', 'd7b8', 'd1d8'],
    explanation: 'Paul Morphy’s immortal finish: Qb8+! sacrifices the Queen to deflect the Knight, allowing Rd8# backed by the g5 Bishop.',
  },
  {
    id: 'puz-10-bishop-skewer',
    title: 'Diagonal Skewer',
    motif: 'Bishop Skewer',
    rating: 1240,
    fen: '6k1/4bppp/1p6/8/3K4/8/6PP/6R1 b - - 0 1',
    solutionUci: ['e7c5', 'd4d3', 'c5g1'],
    explanation: 'Bc5+! (protected by the b6 pawn) skewers White’s King and Rook along the a7–g1 diagonal, winning the Rook.',
  },
  {
    id: 'puz-11-discovered-crown',
    title: 'Discovered Radiance',
    motif: 'Discovered Attack',
    rating: 1280,
    fen: '4k3/5ppp/8/4q3/4B3/8/5PPP/4R1K1 w - - 0 1',
    solutionUci: ['e4c6', 'e8d8', 'e1e5'],
    explanation: 'Bc6+! unleashes a discovered attack along the e-file while forcing the King to respond to check, winning the Queen on e5.',
  },
  {
    id: 'puz-12-file-skewer',
    title: 'Eighth-Rank Skewer',
    motif: 'Rook Skewer',
    rating: 1310,
    fen: 'q3k3/5pp1/8/8/8/8/5PP1/6KR w - - 0 1',
    solutionUci: ['h1h8', 'e8e7', 'h8a8'],
    explanation: 'Rh8+! forces Black’s King off the eighth rank, skewering and capturing the undefended Queen on a8.',
  },
  {
    id: 'puz-13-smothered-crown',
    title: 'Smothered Crown',
    motif: 'Smothered Mate · Mate in 2',
    rating: 1360,
    fen: '5r1k/6pp/7N/8/8/1Q6/6PP/6K1 w - - 0 1',
    solutionUci: ['b3g8', 'f8g8', 'h6f7'],
    explanation: 'Qg8+! sacrifices the Queen to lure the Rook onto g8, boxing in the King for a classic Nf7# smothered mate.',
  },
  {
    id: 'puz-14-dark-smother',
    title: 'Velvet Suffocation',
    motif: 'Smothered Mate · Mate in 2',
    rating: 1410,
    fen: '6k1/5ppp/8/8/8/7n/5qPP/5R1K b - - 0 1',
    solutionUci: ['f2g1', 'f1g1', 'h3f2'],
    explanation: 'Qg1+! forces Rxg1 (the h3 Knight protects g1), sealing the h1 King inside for Nf2# smothered mate.',
  },
  {
    id: 'puz-15-anastasia-corridor',
    title: 'Anastasia’s Corridor',
    motif: 'Anastasia’s Mate · Mate in 2',
    rating: 1460,
    fen: '5rk1/4Nppp/8/4R2Q/8/8/5PPP/6K1 w - - 0 1',
    solutionUci: ['h5h7', 'g8h7', 'e5h5'],
    explanation: 'Qxh7+! drags the King onto the open h-file; Rh5# completes Anastasia’s Mate while the e7 Knight seals g8 and g6.',
  },
  {
    id: 'puz-16-anastasia-mirror',
    title: 'Nocturne Anastasia',
    motif: 'Anastasia’s Mate · Mate in 2',
    rating: 1510,
    fen: '6k1/5ppp/8/8/4r2q/8/4nPPP/5RK1 b - - 0 1',
    solutionUci: ['h4h2', 'g1h2', 'e4h4'],
    explanation: 'Qxh2+! sacrifices the Queen to pull White’s King to h2 so Rh4# mates alongside the e2 Knight.',
  },
  {
    id: 'puz-17-bodens-cross',
    title: 'Boden’s Criss-Cross',
    motif: 'Boden’s Mate · Mate in 2',
    rating: 1570,
    fen: '2kr4/pp1p1ppp/2p5/8/5B2/2Q5/PPP2PPP/2KR1B2 w - - 0 1',
    solutionUci: ['c3c6', 'b7c6', 'f1a6'],
    explanation: 'Qxc6+! rips open the a6–c8 diagonal with a Queen sacrifice, allowing Ba6# to criss-cross with the f4 Bishop.',
  },
  {
    id: 'puz-18-absolute-pin',
    title: 'Royal Pin Execution',
    motif: 'Absolute Pin',
    rating: 1620,
    fen: '4k3/5ppp/2q5/8/P7/8/5PPP/5BK1 w - - 0 1',
    solutionUci: ['f1b5', 'c6b5', 'a4b5'],
    explanation: 'Bb5! (supported by the a4 pawn) pins the Black Queen directly to the e8 King, winning the Queen for a Bishop.',
  },
  {
    id: 'puz-19-legals-trap',
    title: 'Légal’s Immortal Trap',
    motif: 'Queen Sacrifice · Mate in 3',
    rating: 1680,
    fen: 'r2qkb1r/ppp2ppp/2np4/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5',
    solutionUci: ['f3e5', 'g4d1', 'c4f7', 'e8e7', 'c3d5'],
    explanation: 'Nxe5! boldly offers the Queen. After Bxd1, Bxf7+ Ke7 Nd5# weaves a classic minor-piece mating net.',
  },
  {
    id: 'puz-20-underpromotion-fork',
    title: 'Cavalry Underpromotion',
    motif: 'Underpromotion Fork',
    rating: 1760,
    fen: '8/3q1P1k/8/8/8/8/8/6K1 w - - 0 1',
    solutionUci: ['f7f8n', 'h7g7', 'f8d7'],
    explanation: 'f8=N+! Underpromoting to a Knight delivers an instant royal fork on h7 and d7 — promoting to a Queen would lose the pawn!',
  },
  {
    id: 'puz-21-reti-double-check',
    title: 'Cathedral Double Check',
    motif: 'Queen Sacrifice · Mate in 3',
    rating: 1850,
    fen: '4kb2/pp2pppp/8/8/8/3Q4/PPPB1PPP/3R2K1 w - - 0 1',
    solutionUci: ['d3d8', 'e8d8', 'd2a5', 'd8c8', 'd1d8'],
    explanation: 'Qd8+! sacrifices the Queen to drag the King onto the d-file, unleashing Ba5++ double check and a decisive Rd8#.',
  },
  {
    id: 'puz-22-deflection-overloaded',
    title: 'Overloaded Monarch',
    motif: 'Deflection · Mate in 2',
    rating: 1920,
    fen: '3r2k1/3q1ppp/8/1Q6/8/8/5PPP/4R1K1 w - - 0 1',
    solutionUci: ['b5d7', 'd8d7', 'e1e8'],
    explanation: 'Qxd7! deflects Black’s overloaded Rook off the back rank; after Rxd7, Re8# delivers instant checkmate.',
  },
  {
    id: 'puz-23-gilded-clearance',
    title: 'Gilded Clearance',
    motif: 'Rook Sacrifice · Mate in 2',
    rating: 2010,
    fen: '5rk1/5ppR/8/5QN1/8/8/5PPP/6K1 w - - 0 1',
    solutionUci: ['h7h8', 'g8h8', 'f5h7'],
    explanation: 'Rh8+! sacrifices the Rook to vacate the h7 square, forcing Kxh8 and allowing Qh7# supported by the g5 Knight.',
  },
  {
    id: 'puz-24-philidor-legacy',
    title: 'Philidor’s Immortal Legacy',
    motif: '4-Move Smothered Mate',
    rating: 2150,
    fen: 'r6k/6pp/8/6N1/1B6/1Q6/6PP/6K1 w - - 0 1',
    solutionUci: ['g5f7', 'h8g8', 'f7h6', 'g8h8', 'b3g8', 'a8g8', 'h6f7'],
    explanation: 'The complete 4-move Philidor Legacy: Nf7+ Kg8 Nh6++ (double check, f8 covered by Bb4!) Kh8 Qg8+! Rxg8 Nf7#.',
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
