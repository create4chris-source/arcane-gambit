import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import { MATERIAL_SIMPLE } from './evaluation';
import type { ThreatInfo } from './types';

const FILES = 'abcdefgh';

function rcToSq(r: number, c: number): Square {
  return (FILES[c] + String(8 - r)) as Square;
}

function sqToRc(sq: Square): [number, number] {
  const c = sq.charCodeAt(0) - 97;
  const r = 8 - parseInt(sq[1], 10);
  return [r, c];
}

const KNIGHT_OFFSETS = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2],
  [1, -2], [1, 2], [2, -1], [2, 1],
];

const BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const KING_OFFSETS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

/**
 * Returns all squares occupied by pieces of `byColor` that attack or defend `targetSq`.
 */
export function getAttackersOfSquare(chess: Chess, targetSq: Square, byColor: Color): Square[] {
  const board = chess.board();
  const [tr, tc] = sqToRc(targetSq);
  const attackers: Square[] = [];

  // 1. Pawn attacks
  const pawnDir = byColor === 'w' ? 1 : -1; // White pawns sit at r+1 and attack r
  const pr = tr + pawnDir;
  if (pr >= 0 && pr < 8) {
    for (const dc of [-1, 1]) {
      const pc = tc + dc;
      if (pc >= 0 && pc < 8) {
        const p = board[pr][pc];
        if (p && p.color === byColor && p.type === 'p') {
          attackers.push(rcToSq(pr, pc));
        }
      }
    }
  }

  // 2. Knight attacks
  for (const [dr, dc] of KNIGHT_OFFSETS) {
    const nr = tr + dr;
    const nc = tc + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[nr][nc];
      if (p && p.color === byColor && p.type === 'n') {
        attackers.push(rcToSq(nr, nc));
      }
    }
  }

  // 3. King attacks
  for (const [dr, dc] of KING_OFFSETS) {
    const kr = tr + dr;
    const kc = tc + dc;
    if (kr >= 0 && kr < 8 && kc >= 0 && kc < 8) {
      const p = board[kr][kc];
      if (p && p.color === byColor && p.type === 'k') {
        attackers.push(rcToSq(kr, kc));
      }
    }
  }

  // 4. Diagonal sliders (Bishop / Queen)
  for (const [dr, dc] of BISHOP_DIRS) {
    let r = tr + dr;
    let c = tc + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === 'b' || p.type === 'q')) {
          attackers.push(rcToSq(r, c));
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // 5. Orthogonal sliders (Rook / Queen)
  for (const [dr, dc] of ROOK_DIRS) {
    let r = tr + dr;
    let c = tc + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === 'r' || p.type === 'q')) {
          attackers.push(rcToSq(r, c));
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return attackers;
}

/**
 * Tactical Threat Radar: finds undefended/hanging pieces, pieces attacked by cheaper pieces, and checked king.
 */
export function computeThreatRadar(fen: string): ThreatInfo {
  const chess = new Chess(fen);
  const board = chess.board();
  const hangingSquares: Square[] = [];
  const attackedValuableSquares: Square[] = [];
  const attackersBySquare: Partial<Record<Square, Square[]>> = {};
  let checkedKingSquare: Square | null = null;
  const turn = chess.turn();
  const inCheck = chess.isCheck();

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const sq = rcToSq(r, c);
      const enemyColor: Color = piece.color === 'w' ? 'b' : 'w';

      if (piece.type === 'k') {
        if (inCheck && piece.color === turn) {
          checkedKingSquare = sq;
        }
        continue;
      }

      const enemyAttackers = getAttackersOfSquare(chess, sq, enemyColor);
      if (enemyAttackers.length === 0) continue;

      attackersBySquare[sq] = enemyAttackers;
      const friendlyDefenders = getAttackersOfSquare(chess, sq, piece.color);

      if (friendlyDefenders.length === 0) {
        hangingSquares.push(sq);
      } else {
        // Check if attacked by a strictly lower-value piece
        const pieceVal = MATERIAL_SIMPLE[piece.type as PieceSymbol];
        const minAttackerVal = Math.min(
          ...enemyAttackers.map((aSq) => {
            const ap = chess.get(aSq);
            return ap ? MATERIAL_SIMPLE[ap.type] : 99999;
          }),
        );
        if (minAttackerVal < pieceVal) {
          attackedValuableSquares.push(sq);
        }
      }
    }
  }

  return {
    hangingSquares,
    attackedValuableSquares,
    checkedKingSquare,
    attackersBySquare,
  };
}
