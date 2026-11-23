import type { Chess, PieceSymbol } from 'chess.js';

// PeSTO-inspired tapered middlegame & endgame piece values + Piece-Square Tables (from White's perspective, index 0 = a8 .. 63 = h1)

export const PIECE_VALUE_MG: Record<PieceSymbol, number> = {
  p: 82,
  n: 337,
  b: 365,
  r: 477,
  q: 1025,
  k: 0,
};

export const PIECE_VALUE_EG: Record<PieceSymbol, number> = {
  p: 94,
  n: 281,
  b: 297,
  r: 512,
  q: 936,
  k: 0,
};

export const MATERIAL_SIMPLE: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const PHASE_WEIGHT: Record<PieceSymbol, number> = {
  p: 0,
  n: 1,
  b: 1,
  r: 2,
  q: 4,
  k: 0,
};

// Piece-square tables indexed 0..63 where row 0 = rank 8, row 7 = rank 1 (White perspective)
const PST_MG: Record<PieceSymbol, number[]> = {
  p: [
    0,   0,   0,   0,   0,   0,   0,   0,
    98, 134,  61,  95,  68, 126,  34, -11,
    -6,   7,  26,  31,  65,  56,  25, -20,
    -14,  13,   6,  21,  23,  12,  17, -23,
    -27,  -2,  -5,  12,  17,   6,  10, -25,
    -26,  -4,  -4, -10,   3,   3,  33, -12,
    -35,  -1, -20, -23, -15,  24,  38, -22,
    0,   0,   0,   0,   0,   0,   0,   0,
  ],
  n: [
    -167, -89, -34, -49,  61, -97, -15, -107,
    -73, -41,  72,  36,  23,  62,   7,  -17,
    -47,  60,  37,  65,  84, 129,  73,   44,
    -9,  17,  19,  53,  37,  69,  18,   22,
    -13,   4,  16,  13,  28,  19,  21,   -8,
    -23,  -9,  12,  10,  19,  17,  25,  -16,
    -29, -53, -12,  -3,  -1,  18, -14,  -19,
    -105, -21, -58, -33, -17, -28, -19,  -23,
  ],
  b: [
    -29,   4, -82, -37, -25, -42,   7,  -8,
    -26,  16, -18, -13,  30,  59,  18, -47,
    -16,  37,  43,  40,  35,  50,  37,  -2,
    -4,   5,  19,  50,  37,  37,   7,  -2,
    -6,  13,  13,  26,  34,  12,  10,   4,
    0,  15,  15,  15,  14,  27,  18,  10,
    4,  15,  16,   0,   7,  21,  33,   1,
    -33,  -3, -14, -21, -13, -12, -39, -21,
  ],
  r: [
    32,  42,  32,  51,  63,   9,  31,  43,
    27,  32,  58,  62,  80,  67,  26,  44,
    -5,  19,  26,  36,  17,  45,  61,  16,
    -24, -11,   7,  26,  24,  35,  -8, -20,
    -36, -26, -12,  -1,   9,  -7,   6, -23,
    -45, -25, -16, -17,   3,   0,  -5, -33,
    -44, -16, -20,  -9,  -1,  11,  -6, -71,
    -19, -13,   1,  17,  16,   7, -37, -26,
  ],
  q: [
    -28,   0,  29,  12,  59,  44,  43,  45,
    -24, -39,  -5,   1, -16,  57,  28,  54,
    -13, -17,   7,   8,  29,  56,  47,  57,
    -27, -27, -16, -16,  -1,  17,  -2,   1,
    -9, -26,  -9, -10,  -2,  -4,   3,  -3,
    -14,   2, -11,  -2,  -5,   2,  14,   5,
    -35,  -8,  11,   2,   8,  15,  -3,   1,
    -1, -18,  -9,  10, -15, -25, -31, -50,
  ],
  k: [
    -65,  23,  16, -15, -56, -34,   2,  13,
    29,  -1, -20,  -7,  -8,  -4, -38, -29,
    -9,  24,   2, -16, -20,   6,  22, -22,
    -17, -20, -12, -27, -30, -25, -14, -36,
    -49,  -1, -27, -39, -46, -44, -33, -51,
    -14, -14, -22, -46, -44, -30, -15, -27,
    1,   7,  -8, -64, -43, -16,   9,   8,
    -15,  36,  12, -54,   8, -28,  24,  14,
  ],
};

const PST_EG: Record<PieceSymbol, number[]> = {
  p: [
    0,   0,   0,   0,   0,   0,   0,   0,
    178, 173, 158, 134, 147, 132, 165, 187,
    94, 100,  85,  67,  56,  53,  82,  84,
    32,  24,  13,   5,  -2,   4,  17,  17,
    13,   9,  -3,  -7,  -7,  -8,   3,  -1,
    4,   7,  -6,   1,   0,  -5,  -1,  -8,
    13,   8,   8,  10,  13,   0,   2,  -7,
    0,   0,   0,   0,   0,   0,   0,   0,
  ],
  n: [
    -58, -38, -13, -28, -31, -27, -63, -99,
    -25,  -8, -25,  -2,  -9, -25, -24, -52,
    -24, -20,  10,   9,  -1,  -9, -19, -41,
    -17,   3,  22,  22,  22,  11,   8, -18,
    -18,  -6,  16,  25,  16,  17,   4, -18,
    -23,  -3,  -1,  15,  10,  -3, -20, -22,
    -42, -20, -10,  -5,  -2, -20, -23, -44,
    -29, -51, -23, -15, -22, -18, -50, -64,
  ],
  b: [
    -14, -21, -11,  -8,  -7,  -9, -17, -24,
    -8,  -4,   7, -12,  -3, -13,  -4, -14,
    2,  -8,   0,  -1,  -2,   6,   0,   4,
    -3,   9,  12,   9,  14,  10,   3,   2,
    -6,   3,  13,  19,   7,  10,  -3,  -9,
    -12,  -3,   8,  10,  13,   3,  -7, -15,
    -14, -18,  -7,  -1,   4,  -9, -15, -27,
    -23,  -9, -23,  -5,  -9, -16,  -5, -17,
  ],
  r: [
    13,  10,  18,  15,  12,  12,   8,   5,
    11,  13,  13,  11,  -3,   3,   8,   3,
    7,   7,   7,   5,   4,  -3,  -5,  -3,
    4,   3,  13,   1,   2,   1,  -1,   2,
    3,   5,   8,   4,  -5,  -6,  -8, -11,
    -4,   0,  -5,  -1,  -7, -12,  -8, -16,
    -6,  -6,   0,   2,  -9,  -9, -11,  -3,
    -9,   2,   3,  -1,  -5, -13,   4, -20,
  ],
  q: [
    -9,  22,  22,  27,  27,  19,  10,  20,
    -17,  20,  32,  41,  58,  25,  30,   0,
    -20,   6,   9,  49,  47,  35,  19,   9,
    3,  22,  24,  45,  57,  40,  57,  36,
    -18,  28,  19,  47,  31,  34,  39,  23,
    -16, -27,  15,   6,   9,  17,  10,   5,
    -22, -23, -30, -16, -16, -23, -36, -32,
    -33, -28, -22, -43,  -5, -32, -20, -41,
  ],
  k: [
    -74, -35, -18, -18, -11,  15,   4, -17,
    -12,  17,  14,  17,  17,  38,  23,  11,
    10,  17,  23,  15,  20,  45,  44,  13,
    -8,  22,  24,  27,  26,  33,  26,   3,
    -18,  -4,  21,  24,  27,  23,   9, -11,
    -19,  -3,  11,  21,  23,  16,   7,  -9,
    -27, -11,   4,  13,  14,   4,  -5, -17,
    -53, -34, -21, -11, -28, -14, -24, -43,
  ],
};

/**
 * Evaluates a board position and returns score in centipawns from the SIDE TO MOVE's perspective.
 * Includes tapered MG/EG PSTs, bishop pair, rook open files, pawn structure, king safety & endgame king centralization.
 */
export function evaluateBoard(chess: Chess, aggression = 0.65): number {
  const board = chess.board();
  let mgScore = 0;
  let egScore = 0;
  let phase = 0;

  let wBishops = 0;
  let bBishops = 0;
  let wKingRow = 7;
  let wKingCol = 4;
  let bKingRow = 0;
  let bKingCol = 4;

  const wPawnFiles = [0, 0, 0, 0, 0, 0, 0, 0];
  const bPawnFiles = [0, 0, 0, 0, 0, 0, 0, 0];
  const wRooks: number[] = [];
  const bRooks: number[] = [];
  const wPawns: { r: number; c: number }[] = [];
  const bPawns: { r: number; c: number }[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      const t = sq.type;
      phase += PHASE_WEIGHT[t];
      const idxW = r * 8 + c;
      const idxB = (7 - r) * 8 + c;

      if (sq.color === 'w') {
        mgScore += PIECE_VALUE_MG[t] + PST_MG[t][idxW];
        egScore += PIECE_VALUE_EG[t] + PST_EG[t][idxW];
        if (t === 'b') wBishops++;
        else if (t === 'p') {
          wPawnFiles[c]++;
          wPawns.push({ r, c });
        } else if (t === 'r') {
          wRooks.push(c);
        } else if (t === 'k') {
          wKingRow = r;
          wKingCol = c;
        }
      } else {
        mgScore -= PIECE_VALUE_MG[t] + PST_MG[t][idxB];
        egScore -= PIECE_VALUE_EG[t] + PST_EG[t][idxB];
        if (t === 'b') bBishops++;
        else if (t === 'p') {
          bPawnFiles[c]++;
          bPawns.push({ r, c });
        } else if (t === 'r') {
          bRooks.push(c);
        } else if (t === 'k') {
          bKingRow = r;
          bKingCol = c;
        }
      }
    }
  }

  // Bishop pair bonus
  if (wBishops >= 2) {
    mgScore += 28;
    egScore += 45;
  }
  if (bBishops >= 2) {
    mgScore -= 28;
    egScore -= 45;
  }

  // Pawn structure: doubled & isolated penalties + passed pawn bonuses
  for (let f = 0; f < 8; f++) {
    if (wPawnFiles[f] > 1) {
      mgScore -= (wPawnFiles[f] - 1) * 14;
      egScore -= (wPawnFiles[f] - 1) * 18;
    }
    if (bPawnFiles[f] > 1) {
      mgScore += (bPawnFiles[f] - 1) * 14;
      egScore += (bPawnFiles[f] - 1) * 18;
    }
    const wAdj = (f > 0 ? wPawnFiles[f - 1] : 0) + (f < 7 ? wPawnFiles[f + 1] : 0);
    if (wPawnFiles[f] > 0 && wAdj === 0) {
      mgScore -= 12;
      egScore -= 16;
    }
    const bAdj = (f > 0 ? bPawnFiles[f - 1] : 0) + (f < 7 ? bPawnFiles[f + 1] : 0);
    if (bPawnFiles[f] > 0 && bAdj === 0) {
      mgScore += 12;
      egScore += 16;
    }
  }

  // Passed pawns
  for (const p of wPawns) {
    let passed = true;
    for (const bp of bPawns) {
      if (Math.abs(bp.c - p.c) <= 1 && bp.r < p.r) {
        passed = false;
        break;
      }
    }
    if (passed) {
      const rankAdv = 7 - p.r; // 1..6
      mgScore += rankAdv * 8;
      egScore += rankAdv * rankAdv * 6;
    }
  }
  for (const p of bPawns) {
    let passed = true;
    for (const wp of wPawns) {
      if (Math.abs(wp.c - p.c) <= 1 && wp.r > p.r) {
        passed = false;
        break;
      }
    }
    if (passed) {
      const rankAdv = p.r; // 1..6
      mgScore -= rankAdv * 8;
      egScore -= rankAdv * rankAdv * 6;
    }
  }

  // Rooks on open / semi-open files
  for (const f of wRooks) {
    if (wPawnFiles[f] === 0 && bPawnFiles[f] === 0) {
      mgScore += 22;
      egScore += 12;
    } else if (wPawnFiles[f] === 0) {
      mgScore += 11;
      egScore += 6;
    }
  }
  for (const f of bRooks) {
    if (bPawnFiles[f] === 0 && wPawnFiles[f] === 0) {
      mgScore -= 22;
      egScore -= 12;
    } else if (bPawnFiles[f] === 0) {
      mgScore -= 11;
      egScore -= 6;
    }
  }

  // Middlegame King Safety (pawn shield in front of castled king)
  if (wKingRow >= 6) {
    const startF = Math.max(0, wKingCol - 1);
    const endF = Math.min(7, wKingCol + 1);
    for (let f = startF; f <= endF; f++) {
      if (wPawnFiles[f] === 0) mgScore -= Math.round(18 * aggression);
    }
  }
  if (bKingRow <= 1) {
    const startF = Math.max(0, bKingCol - 1);
    const endF = Math.min(7, bKingCol + 1);
    for (let f = startF; f <= endF; f++) {
      if (bPawnFiles[f] === 0) mgScore += Math.round(18 * aggression);
    }
  }

  // Endgame king centralization bonus (distance from center d4/e4/d5/e5)
  const wKingDistCenter = Math.abs(wKingRow - 3.5) + Math.abs(wKingCol - 3.5);
  const bKingDistCenter = Math.abs(bKingRow - 3.5) + Math.abs(bKingCol - 3.5);
  egScore += Math.round((bKingDistCenter - wKingDistCenter) * 7);

  // Small tempo bonus
  const turn = chess.turn();
  const tempo = turn === 'w' ? 10 : -10;

  const clampedPhase = Math.min(phase, 24);
  const tapered = Math.round((mgScore * clampedPhase + egScore * (24 - clampedPhase)) / 24) + tempo;

  return turn === 'w' ? tapered : -tapered;
}

/**
 * Simple material balance from White's perspective in centipawns (positive = White up material)
 */
export function getMaterialBalance(chess: Chess): number {
  let score = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq || sq.type === 'k') continue;
      const val = MATERIAL_SIMPLE[sq.type];
      score += sq.color === 'w' ? val : -val;
    }
  }
  return score;
}
