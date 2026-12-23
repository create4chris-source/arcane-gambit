import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from './icons';
import type { EvaluatedMove } from '../chess/types';

interface MoveStripProps {
  moves: EvaluatedMove[];
  /** The move being looked at, or null for the live position. */
  ply: number | null;
  onLook: (ply: number | null) => void;
}

const ARROW =
  'w-11 shrink-0 self-stretch flex items-center justify-center text-ivory  disabled:text-slate disabled:hover:bg-transparent cursor-pointer disabled:cursor-default -outline-offset-2';

/** The moves so far on one line. Tap one to look back at it without leaving the game. */
export const MoveStrip: React.FC<MoveStripProps> = ({ moves, ply, onLook }) => {
  const at = ply ?? moves.length;
  const activeRef = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rail = railRef.current;
    const active = activeRef.current;
    if (rail && active) rail.scrollTo({ left: active.offsetLeft - (rail.clientWidth - active.clientWidth) / 2, behavior: 'smooth' });
  }, [at]);
  const look = (next: number) => onLook(next >= moves.length ? null : Math.max(0, next));
  return (
    <div className="move-strip lg:hidden short:hidden w-full max-w-[var(--column)] mx-auto shrink-0 h-10 flex items-center bg-void" data-testid="move-strip">
      <button type="button" className={ARROW} disabled={at === 0} onClick={() => look(at - 1)} aria-label="Look one move back">
        <ChevronLeft className="w-6 h-6" />
      </button>
      <div ref={railRef} className="relative flex-1 min-w-0 flex items-center overflow-x-auto no-scrollbar">
        {moves.map((move, i) => (
          <React.Fragment key={move.ply}>
            {i % 2 === 0 && <span className="pl-2.5 pr-0.5 text-[14px] tabular-nums text-mute">{i / 2 + 1}.</span>}
            <button
              ref={i + 1 === at ? activeRef : undefined}
              type="button"
              onClick={() => look(i + 1)}
              aria-current={i + 1 === at ? 'true' : undefined}
              className={`group min-w-[44px] h-10 grid place-items-center text-[15px] font-semibold tabular-nums whitespace-nowrap cursor-pointer -outline-offset-2 text-soft`}
            >
              <span className={`px-2 py-1.5 rounded-[10px] leading-none ${i + 1 === at ? 'lit' : ''}`}>{move.san}</span>
            </button>
          </React.Fragment>
        ))}
      </div>
      {ply !== null && (
        <button
          type="button"
          onClick={() => onLook(null)}
          className="shrink-0 min-h-[40px] px-2 text-[14px] font-semibold text-gold-hi cursor-pointer -outline-offset-2"
        >
          Back to game
        </button>
      )}
      <button type="button" className={ARROW} disabled={ply === null} onClick={() => look(at + 1)} aria-label="Look one move forward">
        <ChevronRight className="w-6 h-6" />
      </button>
    </div>
  );
};
