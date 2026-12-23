import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { EvaluatedMove } from '../chess/types';

interface MoveStripProps {
  moves: EvaluatedMove[];
  /** The move being looked at, or null for the live position. */
  ply: number | null;
  onLook: (ply: number | null) => void;
}

const ARROW =
  'w-11 h-9 shrink-0 flex items-center justify-center text-[#C8CFDC] hover:text-[#F4EFE6] disabled:text-white/20 cursor-pointer disabled:cursor-default';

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
  if (moves.length === 0) return null;
  const look = (next: number) => onLook(next >= moves.length ? null : Math.max(0, next));
  return (
    <div className="lg:hidden short:hidden flex items-center rounded-xl bg-[#10131D]" data-testid="move-strip">
      <button type="button" className={ARROW} disabled={at === 0} onClick={() => look(at - 1)} aria-label="Look one move back">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <div ref={railRef} className="relative flex-1 min-w-0 flex items-center overflow-x-auto no-scrollbar">
        {moves.map((move, i) => (
          <React.Fragment key={move.ply}>
            {i % 2 === 0 && <span className="pl-2 pr-0.5 text-[12px] tabular-nums text-[#8B94A7]">{i / 2 + 1}.</span>}
            <button
              ref={i + 1 === at ? activeRef : undefined}
              type="button"
              onClick={() => look(i + 1)}
              aria-current={i + 1 === at ? 'true' : undefined}
              className={`min-h-[36px] px-1.5 rounded-md text-[14px] font-semibold tabular-nums whitespace-nowrap cursor-pointer ${
                i + 1 === at ? 'bg-[#2A3249] text-[#F0D27A]' : 'text-[#C8CFDC]'
              }`}
            >
              {move.san}
            </button>
          </React.Fragment>
        ))}
      </div>
      {ply !== null && (
        <button
          type="button"
          onClick={() => onLook(null)}
          className="shrink-0 min-h-[36px] px-2 text-[13px] font-semibold text-[#F0D27A] cursor-pointer"
        >
          Back to game
        </button>
      )}
      <button type="button" className={ARROW} disabled={ply === null} onClick={() => look(at + 1)} aria-label="Look one move forward">
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};
