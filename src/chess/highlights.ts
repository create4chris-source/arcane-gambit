import { Chess } from 'chess.js';
import { detectTacticalMotif } from './motifs';
import {
  CLASSIFICATION_META,
  type EvaluatedMove,
  type TacticalMotif,
} from './types';

export type HighlightCategory =
  | 'checkmate'
  | 'brilliant'
  | 'royal_fork'
  | 'queen_capture'
  | 'great'
  | 'blunder'
  | 'final_check'
  | 'turning_point';

export interface HighlightMoment {
  ply: number;
  moveNumber: number;
  move: EvaluatedMove;
  category: HighlightCategory;
  priority: number;
  badgeSymbol: string;
  badgeLabel: string;
  badgeColor: string;
  badgeBg: string;
  badgeTextColor: string;
  subtitle: string;
  motif: TacticalMotif | null;
}

function isLikelyQueenSacrifice(move: EvaluatedMove): boolean {
  if (move.piece !== 'q') return false;
  if (move.explanation.toLowerCase().includes('sacrific')) return true;
  try {
    const chess = new Chess(move.fenAfter);
    const enemy = move.color === 'w' ? 'b' : 'w';
    return chess.isAttacked(move.to, enemy);
  } catch {
    return false;
  }
}

function buildSubtitle(
  move: EvaluatedMove,
  category: HighlightCategory,
  motif: TacticalMotif | null,
): string {
  const n = Math.ceil(move.ply / 2);

  switch (category) {
    case 'checkmate':
      return `Move ${n}: checkmate with ${move.san}`;
    case 'brilliant':
      if (isLikelyQueenSacrifice(move)) {
        return `Move ${n}: the queen sacrifice`;
      }
      if (motif?.type === 'royal_fork') {
        return `Move ${n}: a brilliant fork (${move.san})`;
      }
      if (move.captured === 'q') {
        return `Move ${n}: a brilliant way to win the queen (${move.san})`;
      }
      return `Move ${n}: a brilliant move (${move.san})`;
    case 'royal_fork':
      return `Move ${n}: king and queen forked (${move.san})`;
    case 'queen_capture':
      return `Move ${n}: the queen is taken (${move.san})`;
    case 'great':
      if (move.isCheck) {
        return `Move ${n}: a great check (${move.san})`;
      }
      return `Move ${n}: a great move (${move.san})`;
    case 'blunder':
      if (move.captured) {
        return `Move ${n}: a bad capture (${move.san})`;
      }
      return `Move ${n}: the big mistake (${move.san})`;
    case 'final_check':
      return `Move ${n}: the last check (${move.san})`;
    case 'turning_point':
    default:
      if (move.promotion) {
        return `Move ${n}: a pawn promotes (${move.san})`;
      }
      if (move.captured) {
        return `Move ${n}: the capture that decided it (${move.san})`;
      }
      if (move.isCheck) {
        return `Move ${n}: an important check (${move.san})`;
      }
      return `Move ${n}: the turning point (${move.san})`;
  }
}

function getBadgeVisuals(
  move: EvaluatedMove,
  category: HighlightCategory,
): {
  badgeSymbol: string;
  badgeLabel: string;
  badgeColor: string;
  badgeBg: string;
  badgeTextColor: string;
} {
  if (category === 'checkmate') {
    return {
      badgeSymbol: '#',
      badgeLabel: 'Checkmate',
      badgeColor: '#F5DC87',
      badgeBg: '#D4AF37',
      badgeTextColor: '#0B0D14',
    };
  }
  if (category === 'royal_fork') {
    return {
      badgeSymbol: '!!',
      badgeLabel: 'Fork',
      badgeColor: '#5CF6EE',
      badgeBg: '#1BADA6',
      badgeTextColor: '#0B0D14',
    };
  }
  if (category === 'queen_capture' && move.classification !== 'blunder' && move.classification !== 'brilliant') {
    return {
      badgeSymbol: '♛',
      badgeLabel: 'Queen taken',
      badgeColor: '#F5DC87',
      badgeBg: '#D4AF37',
      badgeTextColor: '#0B0D14',
    };
  }
  const meta = CLASSIFICATION_META[move.classification];
  return {
    badgeSymbol: meta.symbol,
    badgeLabel: meta.label,
    badgeColor: meta.color,
    badgeBg: meta.bgColor,
    badgeTextColor: meta.textColor,
  };
}

/**
 * Automatically scans a completed match's move history and extracts up to the top 6
 * dramatic turning points (Brilliant `!!`, Great `!`, Queen capture, Royal Fork,
 * Blunder `??`, and the final Checkmate/Check), ordered chronologically so the
 * Highlight Reel builds naturally toward the climax.
 */
export function extractHighlightMoments(
  moves: EvaluatedMove[],
  maxMoments = 6,
): HighlightMoment[] {
  if (!moves || moves.length === 0 || maxMoments <= 0) return [];

  const lastIdx = moves.length - 1;
  const candidates: HighlightMoment[] = [];

  for (let i = 0; i < moves.length; i++) {
    const move = moves[i];
    const isFinalMove = i === lastIdx;
    const motif = detectTacticalMotif(move.fenBefore, move.uci, move.fenAfter);
    const isRoyalFork = motif?.type === 'royal_fork';
    const isQueenCapture = move.captured === 'q';
    const isBrilliant = move.classification === 'brilliant';
    const isGreat = move.classification === 'great';
    const isBlunder = move.classification === 'blunder';
    const isFinalCheck = isFinalMove && move.isCheck && !move.isCheckmate;

    let category: HighlightCategory | null = null;
    let priority = 0;

    if (move.isCheckmate) {
      category = 'checkmate';
      priority = 1000;
    } else if (isBrilliant) {
      category = 'brilliant';
      priority = 920 + (isQueenCapture ? 30 : 0) + (isRoyalFork ? 25 : 0);
    } else if (isRoyalFork) {
      category = 'royal_fork';
      priority = 880;
    } else if (isQueenCapture) {
      category = 'queen_capture';
      priority = 840 + (isBlunder ? 15 : 0);
    } else if (isGreat) {
      category = 'great';
      priority = 760 + Math.min(40, Math.abs(move.evalAfterCp - move.evalBeforeCp) / 25);
    } else if (isBlunder) {
      category = 'blunder';
      priority = 700 + Math.min(80, move.cpLoss / 15);
    } else if (isFinalCheck) {
      category = 'final_check';
      priority = 680;
    }

    if (!category) continue;

    const visuals = getBadgeVisuals(move, category);
    candidates.push({
      ply: move.ply,
      moveNumber: Math.ceil(move.ply / 2),
      move,
      category,
      priority,
      ...visuals,
      subtitle: buildSubtitle(move, category, motif),
      motif,
    });
  }

  // Fallback for very short / quiet games with no major classification spikes:
  // pick up to 3 most dramatic moves (eval swing, promotions, captures, final move).
  if (candidates.length === 0) {
    const fallbackPool = moves.map((move, idx) => {
      const swing = Math.abs(move.evalAfterCp - move.evalBeforeCp);
      const isFinal = idx === lastIdx;
      const score =
        (isFinal ? 500 : 0) +
        (move.promotion ? 250 : 0) +
        (move.captured ? 160 : 0) +
        (move.isCheck ? 140 : 0) +
        Math.min(200, swing / 5);
      const motif = detectTacticalMotif(move.fenBefore, move.uci, move.fenAfter);
      const visuals = getBadgeVisuals(move, 'turning_point');
      return {
        ply: move.ply,
        moveNumber: Math.ceil(move.ply / 2),
        move,
        category: 'turning_point' as HighlightCategory,
        priority: score,
        ...visuals,
        subtitle: buildSubtitle(move, 'turning_point', motif),
        motif,
      };
    });

    const chosen = [...fallbackPool]
      .sort((a, b) => b.priority - a.priority || b.ply - a.ply)
      .slice(0, Math.min(3, maxMoments))
      .sort((a, b) => a.ply - b.ply);
    return chosen;
  }

  // Select top `maxMoments` by priority (preserving final checkmate/check if present),
  // then sort chronologically ascending so the reel plays in natural game order.
  const selected = [...candidates]
    .sort((a, b) => b.priority - a.priority || a.ply - b.ply)
    .slice(0, maxMoments)
    .sort((a, b) => a.ply - b.ply);

  return selected;
}
