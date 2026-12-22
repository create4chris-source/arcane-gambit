import type { Color } from 'chess.js';
import { splitDue } from './spacing';
import type { MatchSummary, ReviewPlan, TacticalPuzzle } from './types';

const MAX_MISTAKES = 60;
/** Below this the game was lost whatever was played, so the position teaches little. */
const HOPELESS_CP = -700;

/** Which side was the person holding this phone, or null when it was both. */
function getOwnColor(summary: MatchSummary): Color | null {
  if (summary.mode === 'pass_and_play') return 'w';
  if (summary.mode === 'analysis') return summary.id.startsWith('import_') ? summary.playerColor : null;
  return summary.playerColor;
}

/** Turns the player's own mistakes and blunders into positions to solve, newest game first. */
export function collectMistakes(history: MatchSummary[]): TacticalPuzzle[] {
  const found = new Map<string, TacticalPuzzle>();
  for (const summary of [...history].sort((a, b) => b.dateIso.localeCompare(a.dateIso))) {
    const own = getOwnColor(summary);
    if (!own) continue;
    summary.moves.forEach((move, i) => {
      if (found.size >= MAX_MISTAKES || move.color !== own || move.pending) return;
      if (move.classification !== 'mistake' && move.classification !== 'blunder') return;
      if (!move.bestMoveUci || move.bestMoveUci === move.uci) return;
      if (move.evalBeforeCp * (own === 'w' ? 1 : -1) < HOPELESS_CP) return;
      const id = `mistake_${move.fenBefore.split(' ').slice(0, 4).join('_')}`;
      if (found.has(id)) return;
      const previous = summary.moves[i - 1];
      found.set(id, {
        id,
        title: `You played ${move.san}`,
        motif: `${summary.botName}, move ${Math.ceil(move.ply / 2)}`,
        rating: 0,
        fen: previous ? previous.fenBefore : move.fenBefore,
        setupMoveUci: previous?.uci,
        solutionUci: [move.bestMoveUci],
        explanation: `${move.bestMoveSan ?? 'The best move'} was the strongest move here. In the game you played ${move.san}. ${move.explanation}`,
        mistake: { uci: move.uci, san: move.san },
      });
    });
  }
  return [...found.values()];
}

/** Mistakes to work on now: the ones never fixed, and fixed ones that have come back. */
export function getDueMistakes(
  mistakes: TacticalPuzzle[],
  fixedIds: string[],
  plan: ReviewPlan,
  today: string,
): { due: TacticalPuzzle[]; later: number } {
  const fixed = new Set(fixedIds);
  // Mistakes fixed before there was a plan stay fixed
  return splitDue(mistakes.filter((m) => !fixed.has(m.id) || plan[m.id]), plan, today);
}
