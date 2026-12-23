import React, { useEffect, useRef, useState } from 'react';
import { CLASSIFICATION_META, type EvaluatedMove, type MoveClassification } from '../chess/types';

const VISIBLE_MS: Record<MoveClassification, number> = {
  brilliant: 3000,
  great: 2500,
  best: 1800,
  excellent: 1700,
  good: 1300,
  book: 1300,
  inaccuracy: 1900,
  mistake: 2300,
  blunder: 2700,
};
/** These get the medal. */
const CELEBRATED = new Set<MoveClassification>(['brilliant', 'great', 'best', 'excellent']);
const HEADLINE = new Set<MoveClassification>(['brilliant', 'great', 'mistake', 'blunder']);

interface MoveCalloutProps {
  latestMove: EvaluatedMove | null;
  /** False while reviewing, in the menu or under fog, where the callout would be noise or a leak. */
  enabled: boolean;
  /** Set in games with one human: the opponent's routine moves are then left out. */
  humanColor: 'w' | 'b' | null;
  orientation: 'w' | 'b';
}

/** The live verdict on a move, shown over the board the moment the engine has graded it. */
export const MoveCallout: React.FC<MoveCalloutProps> = ({ latestMove, enabled, humanColor, orientation }) => {
  const [shown, setShown] = useState<EvaluatedMove | null>(null);
  const awaiting = useRef('');

  useEffect(() => {
    if (!latestMove || !enabled) {
      awaiting.current = '';
      setShown(null);
      return;
    }
    const key = `${latestMove.ply}|${latestMove.fenAfter}`;
    if (latestMove.pending) {
      awaiting.current = key;
      setShown(null);
      return;
    }
    // Only moves graded while we watched; resuming or undoing must not replay an old verdict
    if (awaiting.current !== key) {
      if (shown && shown.fenAfter !== latestMove.fenAfter) setShown(null);
      return;
    }
    awaiting.current = '';
    const isOpponent = humanColor !== null && latestMove.color !== humanColor;
    if (latestMove.isCheckmate || (isOpponent && !HEADLINE.has(latestMove.classification))) return;
    setShown(latestMove);
  }, [latestMove, enabled, humanColor, shown]);

  useEffect(() => {
    if (!shown) return;
    const timer = window.setTimeout(
      () => setShown(null),
      VISIBLE_MS[shown.classification] + 400, // plus the CSS --verdict-delay
    );
    return () => window.clearTimeout(timer);
  }, [shown]);

  if (!shown) return null;
  // Never over the square the piece landed on
  const landedHigh = Number(shown.to[1]) > 4 === (orientation === 'w');
  const meta = CLASSIFICATION_META[shown.classification];
  const headline = HEADLINE.has(shown.classification);
  const isOpponent = humanColor !== null && shown.color !== humanColor;

  const celebrated = CELEBRATED.has(shown.classification) && !isOpponent;
  const vars = { '--callout-ms': `${VISIBLE_MS[shown.classification]}ms` } as React.CSSProperties;

  return (
    <React.Fragment key={`${shown.ply}${shown.classification}`}>
      <div
        data-testid="move-callout"
        data-grade={shown.classification}
        role="status"
        aria-live="polite"
        className={`move-callout pointer-events-none absolute ${landedHigh ? 'bottom-0' : 'top-0'} left-1/2 z-30 w-max max-w-full flex items-stretch overflow-hidden`}
        style={vars}
      >
        <span
          aria-hidden="true"
          className={`shrink-0 grid place-items-center font-bold leading-none ${headline ? 'w-14 min-h-14 text-[26px]' : 'w-11 min-h-11 text-[20px]'}`}
          style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
        >
          <span className={celebrated ? 'grade-medal' : ''}>{meta.symbol}</span>
        </span>
        <span
          className={`px-4 self-center font-display font-bold leading-none whitespace-nowrap ${headline ? 'text-[26px]' : 'text-[19px]'}`}
          style={{ color: meta.color }}
        >
          {isOpponent && <span className="text-ivory text-[0.7em]">Opponent: </span>}
          {meta.label}
        </span>
      </div>
    </React.Fragment>
  );
};
