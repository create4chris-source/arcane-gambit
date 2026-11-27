import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import type { TacticalMotif } from './types';

const FILES = 'abcdefgh';

const PIECE_VALUE: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 100,
};

type BoardGrid = ReturnType<Chess['board']>;

const KNIGHT_OFFSETS: readonly [number, number][] = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];

const KING_OFFSETS: readonly [number, number][] = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

const BISHOP_DIRS: readonly [number, number][] = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

const ROOK_DIRS: readonly [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const QUEEN_DIRS: readonly [number, number][] = [...BISHOP_DIRS, ...ROOK_DIRS];

function sqToRC(sq: Square): { r: number; c: number } {
  // chess.js board() uses r=0 for rank 8, r=7 for rank 1; c=0 for 'a', c=7 for 'h'
  return {
    r: 8 - parseInt(sq[1], 10),
    c: FILES.indexOf(sq[0]),
  };
}

function rcToSq(r: number, c: number): Square | null {
  if (r < 0 || r > 7 || c < 0 || c > 7) return null;
  return `${FILES[c]}${8 - r}` as Square;
}

function sliderDirsFor(type: PieceSymbol): readonly [number, number][] | null {
  if (type === 'b') return BISHOP_DIRS;
  if (type === 'r') return ROOK_DIRS;
  if (type === 'q') return QUEEN_DIRS;
  return null;
}

function findKingRC(board: BoardGrid, color: Color): { r: number; c: number; sq: Square } | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (cell && cell.color === color && cell.type === 'k') {
        return { r, c, sq: cell.square };
      }
    }
  }
  return null;
}

function isStrictlyBetween(
  aR: number,
  aC: number,
  bR: number,
  bC: number,
  mR: number,
  mC: number,
): boolean {
  const dr = bR - aR;
  const dc = bC - aC;
  const stepR = Math.sign(dr);
  const stepC = Math.sign(dc);
  // Must be collinear along orthogonal or diagonal ray
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return false;

  let r = aR + stepR;
  let c = aC + stepC;
  while (r !== bR || c !== bC) {
    if (r === mR && c === mC) return true;
    r += stepR;
    c += stepC;
  }
  return false;
}

function getEnemyTargetsAttackedByPiece(
  board: BoardGrid,
  r: number,
  c: number,
  color: Color,
  type: PieceSymbol,
): { sq: Square; type: PieceSymbol; value: number }[] {
  const enemy: Color = color === 'w' ? 'b' : 'w';
  const targets: { sq: Square; type: PieceSymbol; value: number }[] = [];

  if (type === 'p') {
    const dir = color === 'w' ? -1 : 1;
    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const cell = board[nr][nc];
        if (cell && cell.color === enemy) {
          targets.push({ sq: cell.square, type: cell.type, value: PIECE_VALUE[cell.type] });
        }
      }
    }
    return targets;
  }

  if (type === 'n') {
    for (const [dr, dc] of KNIGHT_OFFSETS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const cell = board[nr][nc];
        if (cell && cell.color === enemy) {
          targets.push({ sq: cell.square, type: cell.type, value: PIECE_VALUE[cell.type] });
        }
      }
    }
    return targets;
  }

  if (type === 'k') {
    for (const [dr, dc] of KING_OFFSETS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const cell = board[nr][nc];
        if (cell && cell.color === enemy) {
          targets.push({ sq: cell.square, type: cell.type, value: PIECE_VALUE[cell.type] });
        }
      }
    }
    return targets;
  }

  const dirs = sliderDirsFor(type);
  if (!dirs) return targets;

  for (const [dr, dc] of dirs) {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const cell = board[nr][nc];
      if (cell) {
        if (cell.color === enemy) {
          targets.push({ sq: cell.square, type: cell.type, value: PIECE_VALUE[cell.type] });
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }
  return targets;
}

function sliderAttacksTargetDirectly(
  board: BoardGrid,
  sR: number,
  sC: number,
  sType: PieceSymbol,
  tR: number,
  tC: number,
): boolean {
  const dr = tR - sR;
  const dc = tC - sC;
  if (dr === 0 && dc === 0) return false;
  const isOrtho = dr === 0 || dc === 0;
  const isDiag = Math.abs(dr) === Math.abs(dc);
  if (sType === 'r' && !isOrtho) return false;
  if (sType === 'b' && !isDiag) return false;
  if (sType === 'q' && !isOrtho && !isDiag) return false;
  if (sType !== 'r' && sType !== 'b' && sType !== 'q') return false;

  const stepR = Math.sign(dr);
  const stepC = Math.sign(dc);
  let r = sR + stepR;
  let c = sC + stepC;
  while (r !== tR || c !== tC) {
    if (board[r][c]) return false;
    r += stepR;
    c += stepC;
  }
  return true;
}

function findAbsolutePinFromSlider(
  board: BoardGrid,
  sR: number,
  sC: number,
  sType: PieceSymbol,
  enemyColor: Color,
  enemyKing: { r: number; c: number; sq: Square },
): Square | null {
  const dr = enemyKing.r - sR;
  const dc = enemyKing.c - sC;
  if (dr === 0 && dc === 0) return null;
  const isOrtho = dr === 0 || dc === 0;
  const isDiag = Math.abs(dr) === Math.abs(dc);
  if (sType === 'r' && !isOrtho) return null;
  if (sType === 'b' && !isDiag) return null;
  if (sType === 'q' && !isOrtho && !isDiag) return null;
  if (sType !== 'r' && sType !== 'b' && sType !== 'q') return null;

  const stepR = Math.sign(dr);
  const stepC = Math.sign(dc);
  let r = sR + stepR;
  let c = sC + stepC;
  let pinnedSq: Square | null = null;

  while (r !== enemyKing.r || c !== enemyKing.c) {
    const cell = board[r][c];
    if (cell) {
      if (cell.color !== enemyColor) return null; // Friendly blocker breaks pin
      if (pinnedSq) return null; // Two enemy pieces -> not an immediate pin
      pinnedSq = cell.square;
    }
    r += stepR;
    c += stepC;
  }

  return pinnedSq;
}

/**
 * Lightweight post-move tactical motif detector (designed to execute inside Web Worker in <0.5ms).
 * Detects 4 high-impact patterns:
 *  1. DISCOVERED CHECK
 *  2. ROYAL FORK / FORK (DOUBLE ATTACK)
 *  3. SKEWER
 *  4. ABSOLUTE PIN
 */
export function detectTacticalMotif(
  fenBefore: string,
  moveUci: string,
  fenAfter: string,
): TacticalMotif | null {
  if (!moveUci || moveUci.length < 4) return null;
  const from = moveUci.slice(0, 2) as Square;
  const to = moveUci.slice(2, 4) as Square;

  let chessBefore: Chess;
  let chessAfter: Chess;
  try {
    chessBefore = new Chess(fenBefore);
    chessAfter = new Chess(fenAfter);
  } catch {
    return null;
  }

  // Skip checkmate/stalemate end-of-game finishers so checkmate FX remain the sole hero
  if (chessAfter.isCheckmate() || chessAfter.isDraw()) {
    return null;
  }

  const moverColor: Color = chessBefore.turn();
  const enemyColor: Color = moverColor === 'w' ? 'b' : 'w';
  const boardBefore = chessBefore.board();
  const boardAfter = chessAfter.board();

  const fromRC = sqToRC(from);
  const toRC = sqToRC(to);
  const movedPiece = boardAfter[toRC.r]?.[toRC.c];
  if (!movedPiece || movedPiece.color !== moverColor) return null;

  const enemyKingAfter = findKingRC(boardAfter, enemyColor);
  const enemyKingBefore = findKingRC(boardBefore, enemyColor);
  if (!enemyKingAfter) return null;

  // 1. DISCOVERED CHECK: Enemy King is now in check from a friendly slider that was previously blocked by `from`
  if (chessAfter.inCheck()) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cell = boardAfter[r][c];
        if (!cell || cell.color !== moverColor) continue;
        if (cell.square === to) continue; // Moving piece itself giving check is direct, not discovered
        if (cell.type !== 'b' && cell.type !== 'r' && cell.type !== 'q') continue;

        if (
          sliderAttacksTargetDirectly(boardAfter, r, c, cell.type, enemyKingAfter.r, enemyKingAfter.c) &&
          isStrictlyBetween(r, c, enemyKingAfter.r, enemyKingAfter.c, fromRC.r, fromRC.c)
        ) {
          return {
            type: 'discovered_check',
            label: 'DISCOVERED CHECK!',
            attackerSquare: cell.square,
            targetSquares: [enemyKingAfter.sq],
            movedFromSquare: from,
            movedToSquare: to,
          };
        }
      }
    }
  }

  // 2. ROYAL FORK / FORK (DOUBLE ATTACK): Moving piece attacks 2+ higher-value pieces (or King + Queen/Rook)
  const attackedTargets = getEnemyTargetsAttackedByPiece(
    boardAfter,
    toRC.r,
    toRC.c,
    moverColor,
    movedPiece.type,
  );
  if (attackedTargets.length >= 2) {
    const sorted = [...attackedTargets].sort((a, b) => b.value - a.value);
    const kingTarget = sorted.find((t) => t.type === 'k');
    const majorTarget = sorted.find((t) => t.type === 'q' || t.type === 'r');

    if (kingTarget && majorTarget) {
      return {
        type: 'royal_fork',
        label: 'ROYAL FORK!',
        attackerSquare: to,
        targetSquares: [kingTarget.sq, majorTarget.sq],
        movedFromSquare: from,
        movedToSquare: to,
      };
    }

    const attackerVal = PIECE_VALUE[movedPiece.type];
    const higherValueTargets = sorted.filter((t) => t.value > attackerVal);
    if (higherValueTargets.length >= 2) {
      return {
        type: 'fork',
        label: 'DOUBLE ATTACK!',
        attackerSquare: to,
        targetSquares: [higherValueTargets[0].sq, higherValueTargets[1].sq],
        movedFromSquare: from,
        movedToSquare: to,
      };
    }

    // Also detect King + minor piece fork (e.g. Queen/Rook checking King while attacking a Knight/Bishop)
    const minorTarget = sorted.find((t) => t.type === 'n' || t.type === 'b');
    if (kingTarget && minorTarget) {
      return {
        type: 'fork',
        label: 'DOUBLE ATTACK!',
        attackerSquare: to,
        targetSquares: [kingTarget.sq, minorTarget.sq],
        movedFromSquare: from,
        movedToSquare: to,
      };
    }
  }

  // 3. SKEWER: Moved sliding piece checks the King (or attacks the Queen) with a valuable piece trapped directly behind it
  const movedDirs = sliderDirsFor(movedPiece.type);
  if (movedDirs) {
    for (const [dr, dc] of movedDirs) {
      let nr = toRC.r + dr;
      let nc = toRC.c + dc;
      let front: { sq: Square; type: PieceSymbol; value: number } | null = null;
      let behind: { sq: Square; type: PieceSymbol; value: number } | null = null;

      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const cell = boardAfter[nr][nc];
        if (cell) {
          if (cell.color !== enemyColor) break;
          if (!front) {
            front = { sq: cell.square, type: cell.type, value: PIECE_VALUE[cell.type] };
          } else {
            behind = { sq: cell.square, type: cell.type, value: PIECE_VALUE[cell.type] };
            break;
          }
        }
        nr += dr;
        nc += dc;
      }

      if (front && behind) {
        const isKingSkewer = front.type === 'k' && behind.value >= 3;
        const isQueenSkewer =
          front.type === 'q' && behind.type !== 'k' && behind.value >= 3 && behind.value < front.value;
        if (isKingSkewer || isQueenSkewer) {
          return {
            type: 'skewer',
            label: 'SKEWER!',
            attackerSquare: to,
            targetSquares: [front.sq, behind.sq],
            movedFromSquare: from,
            movedToSquare: to,
          };
        }
      }
    }
  }

  // 4. ABSOLUTE PIN: Moved slider (or newly uncovered slider) pins an enemy piece directly against the enemy King
  if (movedDirs) {
    const pinnedSq = findAbsolutePinFromSlider(
      boardAfter,
      toRC.r,
      toRC.c,
      movedPiece.type,
      enemyColor,
      enemyKingAfter,
    );
    if (pinnedSq) {
      const pinnedCell = boardAfter[sqToRC(pinnedSq).r][sqToRC(pinnedSq).c];
      // Require pinning a non-pawn or higher-value tactical piece, or any piece pinned by a Bishop/Rook/Queen
      if (pinnedCell && pinnedCell.type !== 'k') {
        return {
          type: 'absolute_pin',
          label: 'ABSOLUTE PIN!',
          attackerSquare: to,
          targetSquares: [pinnedSq, enemyKingAfter.sq],
          movedFromSquare: from,
          movedToSquare: to,
        };
      }
    }
  }

  // Also check if moving off `from` uncovered a brand-new Absolute Pin from a friendly slider behind `from`
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = boardAfter[r][c];
      if (!cell || cell.color !== moverColor || cell.square === to) continue;
      if (cell.type !== 'b' && cell.type !== 'r' && cell.type !== 'q') continue;

      const pinnedSq = findAbsolutePinFromSlider(
        boardAfter,
        r,
        c,
        cell.type,
        enemyColor,
        enemyKingAfter,
      );
      if (!pinnedSq) continue;

      // Verify this pin did NOT already exist before the move
      const prevPinned =
        enemyKingBefore &&
        boardBefore[r][c]?.color === moverColor &&
        boardBefore[r][c]?.type === cell.type
          ? findAbsolutePinFromSlider(
              boardBefore,
              r,
              c,
              cell.type,
              enemyColor,
              enemyKingBefore,
            )
          : null;

      if (prevPinned !== pinnedSq) {
        return {
          type: 'absolute_pin',
          label: 'ABSOLUTE PIN!',
          attackerSquare: cell.square,
          targetSquares: [pinnedSq, enemyKingAfter.sq],
          movedFromSquare: from,
          movedToSquare: to,
        };
      }
    }
  }

  return null;
}

// Keep unused rcToSq clean if needed by callers
export { rcToSq };
