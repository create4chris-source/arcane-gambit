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
        className="relative w-full h-[18px] rounded-md overflow-hidden bg-[#1B2133] select-none"
        aria-label={`Position evaluation ${label}`}
        data-testid="eval-bar-wide"
      >
        <div
          className={`absolute inset-0 bg-[#EDE5D3] transition-transform duration-[420ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            bottomWhite ? 'origin-left' : 'origin-right'
          }`}
          style={{ transform: `scaleX(${whiteScale})` }}
        />
        <div className="absolute inset-y-0 left-1/2 w-px bg-[#D4AF37]" />
        <span
          className={`absolute inset-y-0 flex items-center px-2 tabular-nums text-[12px] font-bold ${
            whiteAdvantage === bottomWhite ? 'left-0' : 'right-0'
          } ${whiteAdvantage ? 'text-[#0B0D14]' : 'text-[#F4EFE6]'}`}
        >
          {label}
        </span>
      </div>
    );
  }

  return (
    <div
      className="relative flex flex-col justify-between w-7 sm:w-8 h-full rounded-xl overflow-hidden bg-[#141824] ring-1 ring-white/[0.08] shadow-[0_8px_22px_rgba(0,0,0,0.45)] shrink-0 select-none"
      aria-label={`Position evaluation ${label}`}
      data-testid="eval-bar"
    >
      {/* Dynamic White Evaluation Column (GPU-only scaleY with spring-damped ease-out-quint) */}
      <div
        className={`absolute inset-x-0 ${
          bottomWhite ? 'bottom-0 origin-bottom' : 'top-0 origin-top'
        } h-full will-change-transform transition-transform duration-[420ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none`}
        style={{
          transform: `scaleY(${whiteScale})`,
          background: 'linear-gradient(180deg, #F4EFE6 0%, #DFD5BF 100%)',
        }}
      />

      {/* Midpoint equal-eval hairline */}
      <div className="absolute inset-x-0 top-1/2 h-[1px] bg-[#D4AF37]/60 z-10 pointer-events-none" />

      {/* Top Score Readout (tabular Inter) */}
      <span
        className={`relative z-20 w-full text-center tabular-nums text-[10px] font-bold py-1.5 px-0.5 leading-none tracking-tight transition-opacity duration-[200ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${
          !whiteAdvantage && bottomWhite
            ? 'text-[#F4EFE6] opacity-100'
            : whiteAdvantage && !bottomWhite
              ? 'text-[#0B0D14] opacity-100'
              : 'opacity-0'
        }`}
      >
        {label}
      </span>

      {/* Bottom Score Readout (tabular Inter) */}
      <span
        className={`relative z-20 w-full text-center tabular-nums text-[10px] font-bold py-1.5 px-0.5 leading-none tracking-tight transition-opacity duration-[200ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${
          whiteAdvantage && bottomWhite
            ? 'text-[#0B0D14] opacity-100'
            : !whiteAdvantage && !bottomWhite
              ? 'text-[#F4EFE6] opacity-100'
              : 'opacity-0'
        }`}
      >
        {label}
      </span>
    </div>
  );
};
