import React, { useEffect, useRef, useState } from 'react';
import { CLASSIFICATION_META, type EvaluatedMove, type MoveClassification } from '../chess/types';

const VISIBLE_MS: Record<MoveClassification, number> = {
  brilliant: 3000,
  great: 2500,
  best: 1700,
  excellent: 1500,
  good: 1300,
  book: 1300,
  inaccuracy: 1900,
  mistake: 2300,
  blunder: 2700,
};
const HEADLINE = new Set<MoveClassification>(['brilliant', 'great', 'mistake', 'blunder']);

interface MoveCalloutProps {
  latestMove: EvaluatedMove | null;
  /** False while reviewing, in the menu or under fog, where the callout would be noise or a leak. */
  enabled: boolean;
  /** Set in games with one human: the opponent's routine moves are then left out. */
  humanColor: 'w' | 'b' | null;
}

/** The live verdict on a move, shown over the board the moment the engine has graded it. */
export const MoveCallout: React.FC<MoveCalloutProps> = ({ latestMove, enabled, humanColor }) => {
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
  const meta = CLASSIFICATION_META[shown.classification];
  const headline = HEADLINE.has(shown.classification);
  const isOpponent = humanColor !== null && shown.color !== humanColor;

  return (
    <div
      key={`${shown.ply}${shown.classification}`}
      data-testid="move-callout"
      data-grade={shown.classification}
      role="status"
      aria-live="polite"
      className="move-callout pointer-events-none absolute top-2.5 left-1/2 z-30 w-max max-w-[calc(100%-20px)] flex flex-col items-center text-center rounded-2xl px-4 py-2"
      style={
        {
          '--grade': meta.color,
          '--callout-ms': `${VISIBLE_MS[shown.classification]}ms`,
        } as React.CSSProperties
      }
    >
      <span
        className={`font-display font-bold leading-none whitespace-nowrap flex items-center gap-2 ${
          headline ? 'text-[24px] sm:text-[32px]' : 'text-[15px] sm:text-[17px]'
        }`}
        style={{ color: meta.color }}
      >
        {isOpponent && <span className="text-[#F4EFE6]/85 text-[0.6em]">Opponent:</span>}
        {meta.label}
        <span aria-hidden="true">{meta.symbol}</span>
      </span>
      {headline && (
        <span className="mt-1.5 max-w-[340px] text-[12px] sm:text-[13px] leading-snug text-[#F4EFE6]">
          {shown.explanation}
        </span>
      )}
    </div>
  );
};
