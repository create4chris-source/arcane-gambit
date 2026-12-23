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
  const vars = { '--grade': meta.color, '--callout-ms': `${VISIBLE_MS[shown.classification]}ms` } as React.CSSProperties;

  return (
    <React.Fragment key={`${shown.ply}${shown.classification}`}>
      {celebrated && headline && (
        <span aria-hidden="true" style={vars} className="grade-edge pointer-events-none absolute inset-0 z-20" />
      )}
      <div
        data-testid="move-callout"
        data-grade={shown.classification}
        role="status"
        aria-live="polite"
        className={`move-callout pointer-events-none absolute ${landedHigh ? 'bottom-2.5' : 'top-2.5'} left-1/2 z-30 w-max max-w-[calc(100%-20px)] flex items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-2 ${
          celebrated ? 'grade-shine' : ''
        }`}
        style={vars}
      >
        <span
          aria-hidden="true"
          className={`shrink-0 grid place-items-center rounded-full font-bold leading-none ${
            headline ? 'w-11 h-11 text-[20px]' : 'w-7 h-7 text-[13px]'
          } ${celebrated ? 'grade-medal' : ''}`}
          style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
        >
          {meta.symbol}
        </span>
        <span className="min-w-0">
          <span
            className={`block font-display font-bold leading-none whitespace-nowrap ${
              headline ? 'text-[22px] sm:text-[30px]' : 'text-[15px] sm:text-[17px]'
            }`}
            style={{ color: meta.color }}
          >
            {isOpponent && <span className="text-[#F4EFE6]/85 text-[0.6em]">Opponent: </span>}
            {meta.label}
          </span>
          {headline && (
            <span className="mt-1.5 block max-w-[320px] text-[12px] sm:text-[13px] leading-snug text-[#F4EFE6]">
              {shown.explanation}
            </span>
          )}
        </span>
      </div>
    </React.Fragment>
  );
};
