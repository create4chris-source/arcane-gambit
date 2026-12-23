import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import { PIECE_LINE, PIECE_SHAPES } from '../chess/pieceShapes';

interface ChessPieceSvgProps {
  type: PieceSymbol;
  color: Color;
  fill: string;
  stroke: string;
  className?: string;
  /** Crops the empty edge when the figure is used as an icon. */
  viewBox?: string;
}

/** One chess figure, sharp at any size. */
export const ChessPieceSvg: React.FC<ChessPieceSvgProps> = ({
  type,
  fill,
  stroke,
  className = 'w-[84%] h-[84%] drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)] pointer-events-none select-none',
  viewBox = '0 0 45 45',
}) => {
  return (
    <svg viewBox={viewBox} className={className} aria-hidden="true">
      <g fill={fill} stroke={stroke} strokeWidth={PIECE_LINE} strokeLinecap="round" strokeLinejoin="round">
        {PIECE_SHAPES[type].map(([d, kind]) => (
          <path key={d} d={d} fill={kind === 'line' ? 'none' : kind === 'dot' ? stroke : undefined} />
        ))}
      </g>
    </svg>
  );
};
