import React, { useMemo } from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import type { BoardColorId, ThemeId } from '../chess/types';
import { boardBackground, classicColor, flatBoard } from '../services/boardArt';
import { BoardPiece, useClassicBoard } from './Art';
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
  const classic = useClassicBoard();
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
      className={`mini-board ${classic ? 'is-classic' : ''} relative block shrink-0 aspect-square ${size ? 'overflow-hidden' : ''} ${size ? '' : 'w-full'} ${className}`}
      style={size ? { width: size, ...flatBoard(theme, classic ? classicColor(boardColor) : boardColor) } : boardBackground(theme, boardColor, classic)}
    >
      {pieces.map((p) => (
        <span
          key={`${p.x}${p.y}`}
          className="absolute top-0 left-0 w-[12.5%] h-[12.5%]"
          style={{ transform: `translate(${p.x * 100}%, ${p.y * 100}%)` }}
        >
          {/* Small diagrams need flat figures to stay readable */}
          {size ? (
            <ChessPieceSvg
              type={p.type}
              color={p.color}
              fill={p.color === 'w' ? '#FFFFFF' : '#0A1230'}
              stroke={p.color === 'w' ? '#0A1230' : '#F0C659'}
              className="w-full h-full"
            />
          ) : (
            <span className="on-board block">
              <BoardPiece type={p.type} color={p.color} />
            </span>
          )}
        </span>
      ))}
    </span>
  );
});
MiniBoard.displayName = 'MiniBoard';
