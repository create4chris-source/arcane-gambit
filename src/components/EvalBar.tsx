import React from 'react';
import type { Color } from 'chess.js';
import { evalToWhitePercent, formatEvalLabel } from '../chess/review';

interface EvalBarProps {
  evalCp: number;
  mateIn: number | null;
  orientation: Color;
  visible: boolean;
}

export const EvalBar: React.FC<EvalBarProps> = ({
  evalCp,
  mateIn,
  orientation,
  visible,
}) => {
  if (!visible) return null;

  const whitePct = evalToWhitePercent(evalCp, mateIn);
  const label = formatEvalLabel(evalCp, mateIn);
  const whiteAdvantage = mateIn !== null ? mateIn > 0 : evalCp >= 0;

  // When viewing from White's side, White is at the bottom (height = whitePct)
  // When flipped to Black's side, White is at the top
  const bottomWhite = orientation === 'w';
  const fillScale = bottomWhite ? whitePct / 100 : (100 - whitePct) / 100;

  return (
    <div
      className="relative flex flex-col justify-between w-6 sm:w-7 h-full rounded-md overflow-hidden border border-white/10 bg-[#1B1F2C] shrink-0 select-none"
      aria-label={`Position evaluation ${label}`}
      data-testid="eval-bar"
    >
      {/* Dynamic Fill (bottom portion) */}
      <div
        className="absolute inset-x-0 bottom-0 transition-transform duration-300 ease-out origin-bottom"
        style={{
          height: '100%',
          transform: `scaleY(${fillScale})`,
          backgroundColor: bottomWhite ? '#E8E0CE' : '#1B1F2C',
        }}
      />
      {!bottomWhite && (
        <div
          className="absolute inset-x-0 top-0 transition-transform duration-300 ease-out origin-top"
          style={{
            height: '100%',
            transform: `scaleY(${whitePct / 100})`,
            backgroundColor: '#E8E0CE',
          }}
        />
      )}

      {/* Midpoint equal-eval hairline */}
      <div className="absolute inset-x-0 top-1/2 h-[1px] bg-[#D4AF37]/45 z-10 pointer-events-none" />

      {/* Score label positioned at winning side */}
      <span
        className={`relative z-20 w-full text-center font-mono-chess text-[9px] sm:text-[10px] font-bold py-1 leading-none tracking-tighter ${
          (!whiteAdvantage && bottomWhite) || (whiteAdvantage && !bottomWhite)
            ? 'text-[#E8E0CE]'
            : 'opacity-0'
        }`}
      >
        {label}
      </span>
      <span
        className={`relative z-20 w-full text-center font-mono-chess text-[9px] sm:text-[10px] font-bold py-1 leading-none tracking-tighter ${
          (whiteAdvantage && bottomWhite) || (!whiteAdvantage && !bottomWhite)
            ? 'text-[#141824]'
            : 'opacity-0'
        }`}
      >
        {label}
      </span>
    </div>
  );
};
