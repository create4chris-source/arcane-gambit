import { Chess, type Color, type Square } from 'chess.js';
import type {
  DojoCoachGuide,
  DojoDrillId,
  DojoDrillRecord,
  DojoOverlaySquare,
  DojoProgress,
  EndgameDrill,
  RuleOfSquareBounds,
} from './types';
import { EXTRA_ENDGAME_DRILLS } from './endgameLessons';

const FILES = 'abcdefgh';

const ALL_DRILLS: EndgameDrill[] = [
  {
    id: 'dojo-kq-mate',
    order: 1,
    title: 'King & Queen Checkmate',
    subtitle: 'Force checkmate in 14 moves or fewer without stalemating.',
    category: 'Checkmate',
    difficulty: 'Fundamentals',
    fen: '8/8/8/4k3/8/8/3Q4/4K3 w - - 0 1',
    playerColor: 'w',
    objective: 'checkmate',
    objectiveLabel: 'Mate in ≤ 14',
    maxMoves: 14,
    starThresholds: [9, 11, 14],
    openingTip:
      'Keep your Queen a knight-jump from the enemy King to shrink its cage, then march your King in for mate.',
  },
  {
    id: 'dojo-kr-box',
    order: 2,
    title: 'King & Rook Box Mate',
    subtitle: 'Cut off the King along ranks and files, then drive it to the edge.',
    category: 'Checkmate',
    difficulty: 'Fundamentals',
    fen: '8/8/4k3/8/8/8/1R6/4K3 w - - 0 1',
    playerColor: 'w',
    objective: 'checkmate',
    objectiveLabel: 'Mate in ≤ 24',
    maxMoves: 24,
    starThresholds: [17, 20, 24],
    openingTip:
      'Use your Rook to slice the board in half, then step your King into opposition before delivering a rank check.',
  },
  {
    id: 'dojo-opposition',
    order: 3,
    title: 'Pawn Promotion & Opposition',
    subtitle: 'Lead with your King, seize direct opposition, and escort the pawn home.',
    category: 'Pawn Endgame',
    difficulty: 'Fundamentals',
    fen: '4k3/8/8/8/8/3K4/4P3/8 w - - 0 1',
    playerColor: 'w',
    objective: 'promote_safely',
    objectiveLabel: 'Promote Safely',
    maxMoves: 22,
    starThresholds: [13, 17, 22],
    openingTip:
      'Leave the pawn at home and walk your King in front of it. Pushing to e4 now throws the win away.',
  },
  {
    id: 'dojo-rule-of-square',
    order: 4,
    title: 'Rule of the Square Race',
    subtitle: 'Read the glowing square border to judge whether the enemy King can catch your pawn.',
    category: 'Pawn Endgame',
    difficulty: 'Fundamentals',
    fen: '8/8/8/8/1P4k1/8/8/4K3 w - - 0 1',
    playerColor: 'w',
    objective: 'promote_safely',
    objectiveLabel: 'Outrun & Promote',
    maxMoves: 10,
    starThresholds: [5, 7, 10],
    openingTip:
      'The enemy King sits outside the glowing square — push your b-pawn immediately every turn to promote untouched!',
  },
  {
    id: 'dojo-lucena',
    order: 5,
    title: 'Lucena Position — The Bridge',
    subtitle: 'Push the King one file away, lift your Rook to the 4th rank, and build the bridge.',
    category: 'Rook Endgame',
    difficulty: 'Master',
    fen: '3K4/3P1k2/8/8/8/8/2r5/4R3 w - - 0 1',
    playerColor: 'w',
    objective: 'promote_safely',
    objectiveLabel: 'Build Bridge & Promote',
    maxMoves: 16,
    starThresholds: [11, 13, 16],
    openingTip:
      'Check with Rf1+ first to push the King away. After Kg7, play Rf4! so the Rook can later step in on d4 and block the checks.',
  },
  {
    id: 'dojo-philidor',
    order: 6,
    title: 'Philidor Defense',
    subtitle: 'Hold a pawn-down Rook endgame to a draw by guarding the 6th rank, then checking from behind.',
    category: 'Rook Endgame',
    difficulty: 'Master',
    fen: 'r3k3/8/8/4P3/4K3/8/8/1R6 b - - 0 1',
    playerColor: 'b',
    objective: 'hold_draw',
    objectiveLabel: 'Hold Draw (12 moves)',
    maxMoves: 12,
    starThresholds: [12, 12, 12],
    openingTip:
      'Place your Rook on the 6th rank (Ra6!) to bar the White King; once the pawn pushes to e6, drop to the 1st rank for checks.',
  },
  {
    id: 'dojo-zugzwang',
    order: 7,
    title: 'Zugzwang Trap',
    subtitle: 'Force the enemy King into Zugzwang so every legal move abandons its pawn.',
    category: 'Pawn Endgame',
    difficulty: 'Intermediate',
    fen: '8/3k4/3p4/1K1P4/8/8/8/8 w - - 0 1',
    playerColor: 'w',
    objective: 'win_pawn_or_promote',
    objectiveLabel: 'Win the d6 Pawn',
    maxMoves: 12,
    starThresholds: [5, 8, 12],
    openingTip:
      'Step your King toward b6 and c6/c7 to strip away every waiting move until Black must abandon the d6 pawn.',
  },
  {
    id: 'dojo-two-bishops',
    order: 8,
    title: 'Two Bishops Checkmate',
    subtitle: 'Link both Bishops on adjacent diagonals to herd the lone King into a corner.',
    category: 'Checkmate',
    difficulty: 'Master',
    fen: '8/8/8/4k3/8/8/2BB4/4K3 w - - 0 1',
    playerColor: 'w',
    objective: 'checkmate',
    objectiveLabel: 'Mate in ≤ 30',
    maxMoves: 30,
    starThresholds: [20, 25, 30],
    openingTip:
      'Place your Bishops side-by-side to form an impassable diagonal wall, then bring your King up to herd the enemy King into a corner.',
  },
  ...EXTRA_ENDGAME_DRILLS,
];

const CATEGORY_ORDER: EndgameDrill['category'][] = [
  'Checkmate',
  'Pawn Endgame',
  'Rook Endgame',
  'Queen Endgame',
  'Bishop Endgame',
];
const DIFFICULTY_ORDER: EndgameDrill['difficulty'][] = ['Fundamentals', 'Intermediate', 'Master'];

/** Every drill, grouped by category and easiest first, numbered in the order it is shown. */
export const ENDGAME_DOJO_DRILLS: EndgameDrill[] = [...ALL_DRILLS]
  .sort(
    (a, b) =>
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
      DIFFICULTY_ORDER.indexOf(a.difficulty) - DIFFICULTY_ORDER.indexOf(b.difficulty) ||
      a.order - b.order,
  )
  .map((drill, i) => ({ ...drill, order: i + 1 }));

export const MAX_DOJO_STARS = ENDGAME_DOJO_DRILLS.length * 3;

export function getDojoDrillById(id: string): EndgameDrill {
  return ENDGAME_DOJO_DRILLS.find((d) => d.id === id) ?? ENDGAME_DOJO_DRILLS[0];
}

export function getNextDojoDrill(currentId: DojoDrillId): EndgameDrill | null {
  const idx = ENDGAME_DOJO_DRILLS.findIndex((d) => d.id === currentId);
  if (idx < 0 || idx >= ENDGAME_DOJO_DRILLS.length - 1) return null;
  return ENDGAME_DOJO_DRILLS[idx + 1];
}

export function getTotalDojoStars(progress: DojoProgress): number {
  let sum = 0;
  for (const drill of ENDGAME_DOJO_DRILLS) {
    const rec = progress[drill.id];
    if (rec && rec.stars >= 1 && rec.stars <= 3) {
      sum += rec.stars;
    }
  }
  return sum;
}

export function normalizeDojoProgress(raw: unknown): DojoProgress {
  if (!raw || typeof raw !== 'object') return {};
  const result: DojoProgress = {};
  const validIds = new Set<string>(ENDGAME_DOJO_DRILLS.map((d) => d.id));
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!validIds.has(key) || !value || typeof value !== 'object') continue;
    const rec = value as Partial<DojoDrillRecord>;
    const stars = rec.stars === 3 ? 3 : rec.stars === 2 ? 2 : rec.stars === 1 ? 1 : null;
    if (!stars) continue;
    result[key] = {
      stars,
      bestMoves:
        typeof rec.bestMoves === 'number' && Number.isFinite(rec.bestMoves) && rec.bestMoves > 0
          ? Math.round(rec.bestMoves)
          : 1,
      completions:
        typeof rec.completions === 'number' && Number.isFinite(rec.completions) && rec.completions > 0
          ? Math.round(rec.completions)
          : 1,
      lastCompletedIso:
        typeof rec.lastCompletedIso === 'string' && rec.lastCompletedIso.length > 0
          ? rec.lastCompletedIso
          : new Date().toISOString(),
    };
  }
  return result;
}

export function recordDojoCompletion(
  prev: DojoProgress,
  drillId: DojoDrillId,
  stars: 1 | 2 | 3,
  movesUsed: number,
  nowIso: string = new Date().toISOString(),
): DojoProgress {
  const existing = prev[drillId];
  const safeMoves = Math.max(1, Math.round(movesUsed));
  const bestStars: 1 | 2 | 3 = existing
    ? (Math.max(existing.stars, stars) as 1 | 2 | 3)
    : stars;
  const bestMoves = existing ? Math.min(existing.bestMoves, safeMoves) : safeMoves;
  return {
    ...prev,
    [drillId]: {
      stars: bestStars,
      bestMoves,
      completions: (existing?.completions ?? 0) + 1,
      lastCompletedIso: nowIso,
    },
  };
}

function sqToCoords(sq: Square): { file: number; rank: number } {
  return {
    file: FILES.indexOf(sq[0]),
    rank: parseInt(sq[1], 10) - 1,
  };
}

function coordsToSq(file: number, rank: number): Square | null {
  if (file < 0 || file > 7 || rank < 0 || rank > 7) return null;
  return `${FILES[file]}${rank + 1}` as Square;
}

function findPieces(
  chess: Chess,
  color: Color,
  type?: 'k' | 'q' | 'r' | 'b' | 'n' | 'p',
): Square[] {
  const board = chess.board();
  const out: Square[] = [];
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const cell = board[r][f];
      if (!cell) continue;
      if (cell.color === color && (!type || cell.type === type)) {
        out.push(cell.square);
      }
    }
  }
  return out;
}

/**
 * Exact FIDE "Rule of the Square" calculation for a passed pawn.
 * Accounts for initial 2-square boost on the starting rank and side-to-move tempo.
 */
export function computeRuleOfSquare(fen: string, pawnColor: Color): RuleOfSquareBounds | null {
  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return null;
  }

  const pawns = findPieces(chess, pawnColor, 'p');
  const enemyColor: Color = pawnColor === 'w' ? 'b' : 'w';
  const enemyKings = findPieces(chess, enemyColor, 'k');
  if (pawns.length === 0 || enemyKings.length === 0) return null;

  // Pick the most advanced pawn of pawnColor
  let bestPawn = pawns[0];
  for (const sq of pawns) {
    const rBest = sqToCoords(bestPawn).rank;
    const rCur = sqToCoords(sq).rank;
    if (pawnColor === 'w' ? rCur > rBest : rCur < rBest) {
      bestPawn = sq;
    }
  }

  const enemyKingSq = enemyKings[0];
  const p = sqToCoords(bestPawn);
  const ek = sqToCoords(enemyKingSq);
  const promoRank = pawnColor === 'w' ? 7 : 0;
  const queenSquare = coordsToSq(p.file, promoRank)!;

  // Steps the pawn needs to reach the promotion square (starting-rank pawns save 1 step via double push)
  const rawSteps = Math.abs(promoRank - p.rank);
  const onStartRank = (pawnColor === 'w' && p.rank === 1) || (pawnColor === 'b' && p.rank === 6);
  const effectiveSteps = onStartRank ? rawSteps - 1 : rawSteps;

  // Square extends horizontally toward the enemy King's side (or right if aligned)
  const dirX = ek.file >= p.file ? 1 : -1;
  const edgeFile = Math.max(0, Math.min(7, p.file + dirX * effectiveSteps));
  const minFile = Math.min(p.file, edgeFile);
  const maxFile = Math.max(p.file, edgeFile);

  const effectivePawnRank = onStartRank ? (pawnColor === 'w' ? 2 : 5) : p.rank;
  const minRank = Math.min(effectivePawnRank, promoRank);
  const maxRank = Math.max(effectivePawnRank, promoRank);

  // Enemy King catches the pawn if its Chebyshev distance to the promotion square
  // is <= effectiveSteps (pawn's turn) or <= effectiveSteps + 1 (defender's turn).
  const distFile = Math.abs(ek.file - p.file);
  const distPromoRank = Math.abs(promoRank - ek.rank);
  const kingDist = Math.max(distFile, distPromoRank);
  const defenderToMove = chess.turn() === enemyColor;
  const kingInside = kingDist <= effectiveSteps + (defenderToMove ? 1 : 0);

  return {
    pawnSquare: bestPawn,
    queenSquare,
    minFile,
    maxFile,
    minRank,
    maxRank,
    kingInside,
    enemyKingSquare: enemyKingSq,
  };
}

function dedupeSquares(list: DojoOverlaySquare[]): DojoOverlaySquare[] {
  const seen = new Set<string>();
  const out: DojoOverlaySquare[] = [];
  for (const item of list) {
    if (!seen.has(item.square)) {
      seen.add(item.square);
      out.push(item);
    }
  }
  return out;
}

/**
 * Dynamically calculates illuminated Coach Overlay key squares and a crisp
 * 1-sentence tactical tip tailored to the live position in each drill.
 */
export function computeDojoCoachGuide(
  drill: EndgameDrill,
  fen: string,
  playerMovesPlayed: number,
): DojoCoachGuide {
  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return { squares: [], ruleOfSquare: null, tip: drill.openingTip };
  }

  const pColor = drill.playerColor;
  const eColor: Color = pColor === 'w' ? 'b' : 'w';
  const myKingSq = findPieces(chess, pColor, 'k')[0];
  const enemyKingSq = findPieces(chess, eColor, 'k')[0];
  const squares: DojoOverlaySquare[] = [];

  if (!myKingSq || !enemyKingSq) {
    return { squares: [], ruleOfSquare: null, tip: drill.openingTip };
  }

  const mk = sqToCoords(myKingSq);
  const ek = sqToCoords(enemyKingSq);

  if (drill.coach) {
    const { squares: keySquares, tip } = drill.coach(chess, playerMovesPlayed);
    return {
      squares: dedupeSquares(keySquares),
      ruleOfSquare: null,
      tip: playerMovesPlayed === 0 ? drill.openingTip : tip,
    };
  }

  switch (drill.id) {
    case 'dojo-kq-mate': {
      const queenSq = findPieces(chess, pColor, 'q')[0];
      const onEdge = ek.file === 0 || ek.file === 7 || ek.rank === 0 || ek.rank === 7;
      const onCorner = (ek.file === 0 || ek.file === 7) && (ek.rank === 0 || ek.rank === 7);

      // Highlight king approach square (opposition 2 squares from enemy King toward center)
      const oppFile = ek.file === 0 ? 2 : ek.file === 7 ? 5 : ek.file;
      const oppRank = ek.rank === 0 ? 2 : ek.rank === 7 ? 5 : ek.rank;
      const kingTarget = coordsToSq(oppFile, oppRank);
      if (kingTarget && kingTarget !== myKingSq) {
        squares.push({ square: kingTarget, tone: 'emerald', label: 'King' });
      }

      // Highlight a knight-jump cutoff square for the Queen toward the center
      const qFile = ek.file <= 3 ? Math.min(7, ek.file + 1) : Math.max(0, ek.file - 1);
      const qRank = ek.rank <= 3 ? Math.min(7, ek.rank + 2) : Math.max(0, ek.rank - 2);
      const knightJumpSq = coordsToSq(qFile, qRank);
      if (knightJumpSq && knightJumpSq !== queenSq) {
        squares.push({ square: knightJumpSq, tone: 'cyan', label: 'Box' });
      }

      const kingDist = Math.max(Math.abs(mk.file - ek.file), Math.abs(mk.rank - ek.rank));
      let tip: string;
      if (playerMovesPlayed === 0) {
        tip = drill.openingTip;
      } else if (onCorner && kingDist > 2) {
        tip = 'Careful of stalemate — leave the cornered King one escape square while marching your King closer!';
      } else if (onEdge && kingDist <= 2) {
        tip = 'Your King is right in position — deliver checkmate with your Queen defended by your King!';
      } else if (onEdge) {
        tip = 'The enemy King is trapped on the edge — hold the cutoff line and march your King directly toward it.';
      } else {
        tip = 'Place your Queen a knight-jump away from the enemy King to steadily shrink its cage toward the edge.';
      }
      return { squares: dedupeSquares(squares), ruleOfSquare: null, tip };
    }

    case 'dojo-kr-box': {
      const rookSq = findPieces(chess, pColor, 'r')[0];
      const onEdge = ek.file === 0 || ek.file === 7 || ek.rank === 0 || ek.rank === 7;
      const kingDist = Math.max(Math.abs(mk.file - ek.file), Math.abs(mk.rank - ek.rank));
      const directOpp =
        (mk.file === ek.file && Math.abs(mk.rank - ek.rank) === 2) ||
        (mk.rank === ek.rank && Math.abs(mk.file - ek.file) === 2);

      // Highlight the Rook cutoff rank just below/above the enemy King
      const cutoffRank = ek.rank >= 4 ? ek.rank - 1 : ek.rank + 1;
      for (const f of [0, 3, 7]) {
        const sq = coordsToSq(f, cutoffRank);
        if (sq && sq !== enemyKingSq && sq !== myKingSq) {
          squares.push({ square: sq, tone: 'cyan' });
        }
      }

      // Highlight opposition square for White King
      const oppSq = coordsToSq(ek.file, ek.rank >= 4 ? Math.max(0, ek.rank - 2) : Math.min(7, ek.rank + 2));
      if (oppSq && oppSq !== myKingSq) {
        squares.push({ square: oppSq, tone: 'gold', label: 'Opp' });
      }

      let tip: string;
      if (playerMovesPlayed === 0) {
        tip = drill.openingTip;
      } else if (onEdge && directOpp) {
        tip = 'Direct opposition on the edge — deliver a Rook check along the edge rank or file for checkmate!';
      } else if (directOpp) {
        tip = 'You have direct opposition — give a Rook check now to force the enemy King back one rank.';
      } else if (kingDist > 3 && rookSq) {
        tip = 'Keep the enemy King cut off with your Rook and bring your King closer to seize opposition.';
      } else {
        tip = 'Step your King opposite the enemy King (or play a quiet Rook waiting move) to tighten the box.';
      }
      return { squares: dedupeSquares(squares), ruleOfSquare: null, tip };
    }

    case 'dojo-opposition': {
      const pawnSq = findPieces(chess, pColor, 'p')[0];
      const promoSq = pawnSq ? coordsToSq(sqToCoords(pawnSq).file, 7) : ('e8' as Square);
      if (promoSq) {
        squares.push({ square: promoSq, tone: 'gold', label: 'Queen' });
      }

      // Highlight direct opposition square 2 ranks in front of enemy King
      const oppSq = coordsToSq(ek.file, Math.max(0, ek.rank - 2));
      if (oppSq && oppSq !== pawnSq) {
        squares.push({ square: oppSq, tone: 'cyan', label: 'Opp' });
      }

      // Highlight key squares 2 ranks ahead of pawn if pawn is on ranks 1-4, else 1 rank ahead
      if (pawnSq) {
        const pc = sqToCoords(pawnSq);
        const keyRank = Math.min(7, pc.rank + (pc.rank <= 3 ? 2 : 1));
        for (const df of [-1, 0, 1]) {
          const ks = coordsToSq(pc.file + df, keyRank);
          if (ks && ks !== enemyKingSq) {
            squares.push({ square: ks, tone: 'emerald' });
          }
        }
      }

      const kingAheadOfPawn = pawnSq ? mk.rank > sqToCoords(pawnSq).rank : true;
      const hasOpp = mk.file === ek.file && ek.rank - mk.rank === 2;
      let tip: string;
      if (playerMovesPlayed === 0) {
        tip = drill.openingTip;
      } else if (!pawnSq) {
        tip = 'Your pawn promoted — finish cleanly!';
      } else if (!kingAheadOfPawn) {
        tip = 'Advance your King in front of the pawn first — pushing the pawn too early lets Black block and draw.';
      } else if (hasOpp && mk.rank >= 5) {
        tip = 'Your King controls the key 6th-rank squares — escort the pawn forward to e8!';
      } else if (hasOpp) {
        tip = 'Direct opposition seized! Outflank sideways when Black’s King yields, then advance your pawn.';
      } else {
        tip = 'Step onto the glowing key squares ahead of your pawn to force Black’s King aside.';
      }
      return { squares: dedupeSquares(squares), ruleOfSquare: null, tip };
    }

    case 'dojo-rule-of-square': {
      const ros = computeRuleOfSquare(fen, pColor);
      if (ros) {
        squares.push({ square: ros.queenSquare, tone: ros.kingInside ? 'amber' : 'emerald', label: 'Queen' });
        if (ros.pawnSquare) {
          const pc = sqToCoords(ros.pawnSquare);
          const nextSq = coordsToSq(pc.file, Math.min(7, pc.rank + 1));
          if (nextSq) {
            squares.push({ square: nextSq, tone: 'gold' });
          }
        }
      }
      let tip: string;
      if (!ros) {
        tip = 'Your passed pawn reached the back rank — convert the win!';
      } else if (!ros.kingInside) {
        tip = `Enemy King (${ros.enemyKingSquare}) is OUTSIDE the glowing square — push your pawn every move to promote untouched!`;
      } else {
        tip = `Enemy King (${ros.enemyKingSquare}) stepped INSIDE the glowing square — it can now catch your pawn! Undo or reset to keep tempo.`;
      }
      return { squares: dedupeSquares(squares), ruleOfSquare: ros, tip };
    }

    case 'dojo-lucena': {
      const rookSq = findPieces(chess, pColor, 'r')[0];
      const pawnSq = findPieces(chess, pColor, 'p')[0];
      const rookOn4th = rookSq ? sqToCoords(rookSq).rank === 3 : false;
      const kingPushedAway = ek.file >= 6;

      // Key Lucena squares: promotion square d8, 4th-rank bridge e4 & d4, King shelter c7/c6/d5
      squares.push({ square: 'd8', tone: 'gold', label: 'Queen' });
      if (!rookOn4th) {
        squares.push(
          kingPushedAway
            ? { square: 'f4', tone: 'cyan', label: 'Bridge' }
            : { square: 'f1', tone: 'cyan', label: 'Check' },
        );
        squares.push({ square: 'd4', tone: 'emerald' });
      } else {
        squares.push({ square: 'd4', tone: 'cyan', label: 'Shield' });
        if (mk.rank >= 6) {
          squares.push({ square: 'c7', tone: 'emerald' });
          squares.push({ square: 'c6', tone: 'emerald' });
        } else {
          squares.push({ square: 'd5', tone: 'emerald' });
        }
      }

      let tip: string;
      if (playerMovesPlayed === 0) {
        tip = drill.openingTip;
      } else if (!pawnSq) {
        tip = 'Promotion achieved — clean conversion!';
      } else if (!rookOn4th && mk.rank === 7 && kingPushedAway) {
        tip = 'The King is cut off. Lift your Rook to f4 before your own King steps out.';
      } else if (rookOn4th && mk.rank === 7) {
        tip = 'The bridge is ready. Step out with Ke7 and walk toward d6 while Black gives checks.';
      } else if (rookOn4th) {
        tip = 'Walk down toward the 5th rank, always next to the pawn. When a check comes on the d-file, block it with Rd4.';
      } else {
        tip = 'Your King must leave d8 so the pawn can queen. Check Black’s King away from the e-file first.';
      }
      return { squares: dedupeSquares(squares), ruleOfSquare: null, tip };
    }

    case 'dojo-philidor': {
      const whitePawns = findPieces(chess, 'w', 'p');
      const whitePawnSq = whitePawns[0];
      const myRookSq = findPieces(chess, 'b', 'r')[0];
      const pawnRank = whitePawnSq ? sqToCoords(whitePawnSq).rank : 0; // rank index 0..7 (rank 6 = index 5)
      const myRookRank = myRookSq ? sqToCoords(myRookSq).rank : -1;

      let tip: string;
      if (!whitePawnSq) {
        tip = 'You eliminated White’s extra pawn — this endgame is an effortless draw!';
      } else if (pawnRank < 5) {
        // Phase 1: Hold the 6th rank!
        squares.push({ square: 'a6', tone: 'cyan', label: '6th' });
        squares.push({ square: 'e6', tone: 'emerald' });
        squares.push({ square: 'h6', tone: 'cyan' });
        if (myRookRank === 5) {
          tip = 'Textbook 6th-rank blockade! Wait patiently along the 6th rank until White pushes e6.';
        } else {
          tip = 'Move your Rook to the 6th rank (a6/b6) immediately to keep White’s King from advancing!';
        }
      } else {
        // Phase 2: Pawn reached 6th rank -> switch to 1st rank for rear checks!
        squares.push({ square: 'a1', tone: 'gold', label: 'Check' });
        squares.push({ square: 'e1', tone: 'cyan' });
        squares.push({ square: 'h1', tone: 'gold' });
        if (myRookRank === 0) {
          tip = 'Rook is behind the enemy King on the 1st rank — keep checking whenever White’s King lacks shelter!';
        } else {
          tip = 'White pushed to the 6th rank! Drop your Rook immediately to the 1st rank (a1) for endless rear checks.';
        }
      }
      return { squares: dedupeSquares(squares), ruleOfSquare: null, tip };
    }

    case 'dojo-zugzwang': {
      const enemyPawnSq = findPieces(chess, 'b', 'p')[0];
      if (enemyPawnSq) {
        squares.push({ square: enemyPawnSq, tone: 'amber', label: 'Target' });
      }
      squares.push({ square: 'b6', tone: 'cyan' });
      squares.push({ square: 'c6', tone: 'gold', label: 'Zug' });
      squares.push({ square: 'c7', tone: 'emerald' });

      let tip: string;
      if (playerMovesPlayed === 0) {
        tip = drill.openingTip;
      } else if (!enemyPawnSq) {
        tip = 'You broke the defense and captured the enemy pawn — Zugzwang complete!';
      } else if (mk.file <= 1 && mk.rank <= 4) {
        tip = 'Step up to b6 to seize control of c7 and force Black’s King onto the back rank.';
      } else if (myKingSq === 'b6' || myKingSq === 'b7') {
        tip = 'Close in via c6 or c7 — once Black runs out of King squares near d6, the pawn falls!';
      } else {
        tip = 'Attack d6 from c6/c7 so Black’s King has no waiting move and must step away from its pawn.';
      }
      return { squares: dedupeSquares(squares), ruleOfSquare: null, tip };
    }

    case 'dojo-two-bishops': {
      // Closest corner to enemy King
      const cornerFile = ek.file <= 3 ? 0 : 7;
      const cornerRank = ek.rank <= 3 ? 0 : 7;
      const targetCorner = coordsToSq(cornerFile, cornerRank);
      if (targetCorner) {
        squares.push({ square: targetCorner, tone: 'gold', label: 'Corner' });
      }
      // Highlight center/barrier squares next to enemy King
      const b1 = coordsToSq(Math.max(0, Math.min(7, ek.file + (ek.file <= 3 ? 1 : -1))), ek.rank);
      const b2 = coordsToSq(ek.file, Math.max(0, Math.min(7, ek.rank + (ek.rank <= 3 ? 1 : -1))));
      if (b1 && b1 !== myKingSq) squares.push({ square: b1, tone: 'cyan' });
      if (b2 && b2 !== myKingSq) squares.push({ square: b2, tone: 'emerald' });

      const inCornerZone =
        (ek.file <= 1 || ek.file >= 6) && (ek.rank <= 1 || ek.rank >= 6);
      const onEdge = ek.file === 0 || ek.file === 7 || ek.rank === 0 || ek.rank === 7;
      let tip: string;
      if (playerMovesPlayed === 0) {
        tip = drill.openingTip;
      } else if (inCornerZone) {
        tip = `Enemy King is near the ${targetCorner} corner — position your King 2 squares away and coordinate both Bishops for mate!`;
      } else if (onEdge) {
        tip = `Great edge trap! Use your Bishops and King together to walk the enemy King toward ${targetCorner}.`;
      } else {
        tip = 'Centralize both Bishops on side-by-side diagonals and march your King forward to push Black to the edge.';
      }
      return { squares: dedupeSquares(squares), ruleOfSquare: null, tip };
    }

    default:
      return { squares: [], ruleOfSquare: null, tip: drill.openingTip };
  }
}

/**
 * Tells the player when a move gave away the result the drill asks for.
 * `evalCp` is the engine score from White's side with the player to move.
 */
export function findDojoSlip(drill: EndgameDrill, evalCp: number): string | null {
  const own = drill.playerColor === 'w' ? evalCp : -evalCp;
  if (drill.objective === 'hold_draw') {
    return own < -400 ? 'That move loses against best play. Undo it and look for the drawing move.' : null;
  }
  if (own < -400) return 'That move turns the game around, and you are now losing. Undo and look again.';
  return own < 150 ? 'That move lets the win slip. With best play this is now a draw. Undo and look again.' : null;
}

export interface DojoEvaluationResult {
  status: 'playing' | 'won' | 'failed';
  reason?: string;
  stars?: 1 | 2 | 3;
}

function calcStarsByMoves(drill: EndgameDrill, movesUsed: number): 1 | 2 | 3 {
  const [threeMax, twoMax] = drill.starThresholds;
  if (movesUsed <= threeMax) return 3;
  if (movesUsed <= twoMax) return 2;
  return 1;
}

/**
 * Evaluates whether an active Endgame Dojo drill has been mastered or failed.
 */
export function evaluateDojoState(
  drill: EndgameDrill,
  chess: Chess,
  playerMovesPlayed: number,
): DojoEvaluationResult {
  const pColor = drill.playerColor;
  const eColor: Color = pColor === 'w' ? 'b' : 'w';

  // 1. Check immediate game-over states
  if (chess.isCheckmate()) {
    const winner: Color = chess.turn() === 'w' ? 'b' : 'w';
    if (winner === pColor) {
      return {
        status: 'won',
        reason: `Checkmate delivered in ${playerMovesPlayed} move${playerMovesPlayed === 1 ? '' : 's'}!`,
        stars: calcStarsByMoves(drill, playerMovesPlayed),
      };
    }
    return {
      status: 'failed',
      reason: 'You were checkmated by the Grandmaster — try a tighter defense!',
    };
  }

  if (chess.isDraw()) {
    if (drill.objective === 'hold_draw') {
      return {
        status: 'won',
        reason: chess.isStalemate()
          ? 'Stalemate! You saved half a point.'
          : 'Draw secured. That is exactly the result you wanted.',
        stars: 3,
      };
    }
    return {
      status: 'failed',
      reason: chess.isStalemate()
        ? 'Stalemate! Leave the enemy King a legal square until the mating blow.'
        : 'The game ended in a draw. Reset and look for the win.',
    };
  }

  // 2. Objective-specific completion checks
  if (drill.objective === 'promote_safely') {
    const myQueens = findPieces(chess, pColor, 'q');
    const myRooks = findPieces(chess, pColor, 'r');
    const myPawns = findPieces(chess, pColor, 'p');

    // If player promoted a pawn AND it is now player's turn again (survived the GM reply safely!)
    const initialRookCount = drill.id === 'dojo-lucena' ? 1 : 0;
    const promotedPieceExists =
      myQueens.length > 0 || myRooks.length > initialRookCount;

    if (promotedPieceExists && chess.turn() === pColor) {
      return {
        status: 'won',
        reason: `Decisive promotion secured in ${playerMovesPlayed} moves!`,
        stars: calcStarsByMoves(drill, playerMovesPlayed),
      };
    }

    // If player lost their only pawn before promoting
    if (myPawns.length === 0 && !promotedPieceExists) {
      return {
        status: 'failed',
        reason: 'Your passed pawn was captured — rewind or reset to keep control!',
      };
    }
  }

  if (drill.objective === 'win_pawn_or_promote') {
    const myPawns = findPieces(chess, pColor, 'p');
    const myQueens = findPieces(chess, pColor, 'q');
    const enemyPawns = findPieces(chess, eColor, 'p');

    if ((myQueens.length > 0 || (enemyPawns.length === 0 && myPawns.length > 0)) && chess.turn() === pColor) {
      return {
        status: 'won',
        reason: `Zugzwang sprang! Enemy pawn captured in ${playerMovesPlayed} moves.`,
        stars: calcStarsByMoves(drill, playerMovesPlayed),
      };
    }
    if (myPawns.length === 0 && myQueens.length === 0) {
      return {
        status: 'failed',
        reason: 'Your pawn was lost — keep it guarded while forcing Zugzwang!',
      };
    }
  }

  if (drill.objective === 'hold_draw') {
    const enemyPawns = findPieces(chess, eColor, 'p');
    const enemyQueens = findPieces(chess, eColor, 'q');
    const myRooks = findPieces(chess, pColor, 'r');

    // The pawn that could win the game is gone, and no Rook is left unanswered
    const enemyRooks = findPieces(chess, eColor, 'r');
    if (
      enemyPawns.length === 0 &&
      enemyQueens.length === 0 &&
      enemyRooks.length <= myRooks.length &&
      chess.turn() === pColor
    ) {
      return {
        status: 'won',
        reason: 'The last dangerous pawn is gone. The draw is safe.',
        stars: 3,
      };
    }

    // Failed if the opponent got a new Queen and no Queen of our own is there or about to appear
    const startQueens = findPieces(new Chess(drill.fen), eColor, 'q').length;
    const ownQueenComing =
      findPieces(chess, pColor, 'q').length > 0 ||
      chess.moves({ verbose: true }).some((m) => m.promotion === 'q');
    if (enemyQueens.length > startQueens && chess.turn() === pColor && !ownQueenComing) {
      return {
        status: 'failed',
        reason: 'The pawn promoted. Undo or reset and look for the move that stops it earlier.',
      };
    }

    // Survived the full move count
    if (playerMovesPlayed >= drill.maxMoves && chess.turn() === pColor) {
      return {
        status: 'won',
        reason: `You held for ${playerMovesPlayed} moves against the Grandmaster!`,
        stars: 3,
      };
    }
  }

  if (drill.objective === 'win_piece' && chess.turn() === pColor) {
    const enemyPieces = (['q', 'r', 'b', 'n'] as const).flatMap((t) => findPieces(chess, eColor, t));
    const myMajors = [...findPieces(chess, pColor, 'q'), ...findPieces(chess, pColor, 'r')];
    if (myMajors.length === 0) {
      return { status: 'failed', reason: 'You lost your last heavy piece. Reset and try again.' };
    }
    if (enemyPieces.length === 0) {
      return {
        status: 'won',
        reason: `Rook won in ${playerMovesPlayed} moves. The rest is easy.`,
        stars: calcStarsByMoves(drill, playerMovesPlayed),
      };
    }
  }

  if (drill.objective === 'stop_pawn' && chess.turn() === pColor) {
    if (findPieces(chess, pColor, 'q').length === 0) {
      return { status: 'failed', reason: 'Your Queen is gone, and the win went with it. Reset and try again.' };
    }
    const enemyLeft = findPieces(chess, eColor).length;
    if (enemyLeft === 1) {
      return {
        status: 'won',
        reason: `Pawn stopped in ${playerMovesPlayed} moves. Queen against bare King is a win.`,
        stars: calcStarsByMoves(drill, playerMovesPlayed),
      };
    }
  }

  // 3. Move limit check for winning drills
  if (drill.objective !== 'hold_draw' && playerMovesPlayed >= drill.maxMoves && chess.turn() === pColor) {
    return {
      status: 'failed',
      reason: `Move limit (${drill.maxMoves}) reached — tighten your technique and try again!`,
    };
  }

  return { status: 'playing' };
}
