import React from 'react';
import type { Color } from 'chess.js';
import { evalToWhitePercent, formatEvalLabel } from '../chess/review';

interface EvalBarProps {
  evalCp: number;
  mateIn: number | null;
  orientation: Color;
  visible: boolean;
  /** Lies flat above the board, for narrow screens. */
  horizontal?: boolean;
  /** The king is already mated, so there is nothing left to count down. */
  isMate?: boolean;
}

export const EvalBar: React.FC<EvalBarProps> = ({
  evalCp,
  mateIn,
  orientation,
  visible,
  horizontal = false,
  isMate = false,
}) => {
  if (!visible) return null;

  const whitePct = evalToWhitePercent(evalCp, mateIn);
  const label = isMate ? (horizontal ? 'Mate' : '#') : formatEvalLabel(evalCp, mateIn);
  const whiteAdvantage = mateIn !== null ? mateIn > 0 : evalCp >= 0;

  // When viewing from White's side, White occupies the bottom portion (scaleY = whitePct / 100)
  // When flipped to Black's side, White occupies the top portion
  const bottomWhite = orientation === 'w';
  const whiteScale = Math.max(0.04, Math.min(0.96, whitePct / 100));

  if (horizontal) {
    return (
      <div
        data-eval
        className="relative game-row h-5 my-1 rounded-full shrink-0 overflow-hidden bg-[#101b40] shadow-[inset_0_1px_3px_rgba(0,0,0,0.7),0_1px_0_rgba(150,178,245,0.2)] select-none"
        aria-label={`Position evaluation ${label}`}
        data-testid="eval-bar-wide"
      >
        <div
          className={`absolute inset-0 bg-ivory transition-transform duration-[420ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            bottomWhite ? 'origin-left' : 'origin-right'
          }`}
          style={{ transform: `scaleX(${whiteScale})` }}
        />
        <div className="absolute inset-y-0 left-1/2 w-0.5 -ml-px bg-gold" />
        <span
          className={`absolute inset-y-0 flex items-center px-2 tabular-nums text-[14px] font-bold ${
            whiteAdvantage === bottomWhite ? 'left-0' : 'right-0'
          } ${whiteAdvantage ? 'text-void' : 'text-ivory'}`}
        >
          {label}
        </span>
      </div>
    );
  }

  return (
    <div
      className="relative flex flex-col justify-between w-7 mr-1 h-[calc(100%-16px)] self-center rounded-full overflow-hidden bg-[#101b40] shrink-0 select-none"
      aria-label={`Position evaluation ${label}`}
      data-testid="eval-bar"
    >
      {/* Dynamic White Evaluation Column (GPU-only scaleY) */}
      <div
        className={`absolute inset-x-0 ${
          bottomWhite ? 'bottom-0 origin-bottom' : 'top-0 origin-top'
        } h-full will-change-transform transition-transform duration-[420ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none`}
        style={{
          transform: `scaleY(${whiteScale})`,
          background: 'linear-gradient(90deg,#f7f9ff,#cbd6f0)',
        }}
      />

      {/* Midpoint equal-eval hairline */}
      <div className="absolute inset-x-0 top-1/2 h-0.5 -mt-px bg-gold z-10 pointer-events-none" />

      {/* Top Score Readout */}
      <span
        className={`relative z-20 w-full text-center tabular-nums text-[13px] font-bold py-2 px-0.5 leading-none tracking-tight transition-opacity duration-[200ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${
          !whiteAdvantage && bottomWhite
            ? 'text-ivory opacity-100'
            : whiteAdvantage && !bottomWhite
              ? 'text-void opacity-100'
              : 'opacity-0'
        }`}
      >
        {label}
      </span>

      {/* Bottom Score Readout */}
      <span
        className={`relative z-20 w-full text-center tabular-nums text-[13px] font-bold py-2 px-0.5 leading-none tracking-tight transition-opacity duration-[200ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${
          whiteAdvantage && bottomWhite
            ? 'text-void opacity-100'
            : !whiteAdvantage && !bottomWhite
              ? 'text-ivory opacity-100'
              : 'opacity-0'
        }`}
      >
        {label}
      </span>
    </div>
  );
};
