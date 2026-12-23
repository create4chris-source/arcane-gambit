import React, { useMemo } from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import type { BoardColorId, ThemeId } from '../chess/types';
import { getBoardTheme } from '../services/themes';
import { ChessPieceSvg } from './ChessPieceSvg';

interface MiniBoardProps {
  fen: string;
  theme: ThemeId;
  boardColor: BoardColorId;
  orientation?: Color;
  /** Leave out to fill the parent's width. */
  size?: number;
  className?: string;
}

/** A still picture of a position, light enough to show dozens at once. */
export const MiniBoard: React.FC<MiniBoardProps> = React.memo(({ fen, theme, boardColor, orientation = 'w', size, className = '' }) => {
  const look = getBoardTheme(theme, boardColor);
  const pieces = useMemo(() => {
    const found: { type: PieceSymbol; color: Color; x: number; y: number }[] = [];
    fen
      .split(' ')[0]
      .split('/')
      .forEach((rank, row) => {
        let file = 0;
        for (const char of rank) {
          const gap = Number(char);
          if (gap) {
            file += gap;
            continue;
          }
          const color = char === char.toUpperCase() ? 'w' : 'b';
          const flipped = orientation === 'b';
          found.push({ type: char.toLowerCase() as PieceSymbol, color, x: flipped ? 7 - file : file, y: flipped ? 7 - row : row });
          file++;
        }
      });
    return found;
  }, [fen, orientation]);

  return (
    <span
      aria-hidden="true"
      className={`relative block shrink-0 aspect-square overflow-hidden ${size ? 'rounded-md' : 'w-full rounded-xl'} ${className}`}
      style={{
        width: size,
        background: `repeating-conic-gradient(${look.board2dDark} 0 25%, ${look.board2dLight} 0 50%) 0 0 / 25% 25%`,
      }}
    >
      {pieces.map((p) => (
        <span
          key={`${p.x}${p.y}`}
          className="absolute top-0 left-0 w-[12.5%] h-[12.5%]"
          style={{ transform: `translate(${p.x * 100}%, ${p.y * 100}%)` }}
        >
          <ChessPieceSvg
            type={p.type}
            color={p.color}
            fill={p.color === 'w' ? look.piece2dWhiteFill : look.piece2dBlackFill}
            stroke={p.color === 'w' ? look.piece2dWhiteStroke : look.piece2dBlackStroke}
            className="w-full h-full"
          />
        </span>
      ))}
    </span>
  );
});
MiniBoard.displayName = 'MiniBoard';
