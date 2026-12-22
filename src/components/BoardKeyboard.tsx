import React, { useMemo, useRef, useState } from 'react';
import { Chess, type Color, type Square } from 'chess.js';
import { describePiece, stepSquare } from '../chess/describe';

interface BoardKeyboardProps {
  fen: string;
  orientation: Color;
  selectedSquare: Square | null;
  legalTargetSquares: Square[];
  /** Squares the player can see when the fog trial is on, otherwise null. */
  visibleSquares: Set<Square> | null;
  onSquareClick: (square: Square) => void;
}

/**
 * The 3D board is one picture to a screen reader. This puts 64 real buttons behind it, reachable
 * with a keyboard or a screen reader, and shows sighted keyboard users which square they are on.
 */
export const BoardKeyboard: React.FC<BoardKeyboardProps> = ({
  fen,
  orientation,
  selectedSquare,
  legalTargetSquares,
  visibleSquares,
  onSquareClick,
}) => {
  const [cursor, setCursor] = useState<Square>('e2');
  const [focused, setFocused] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const chess = useMemo(() => new Chess(fen), [fen]);

  const describe = (square: Square): string => {
    const piece = chess.get(square);
    const hidden = Boolean(visibleSquares && !visibleSquares.has(square));
    return [
      square,
      hidden ? 'hidden in the fog' : piece ? describePiece(piece) : 'empty',
      selectedSquare === square ? 'selected' : '',
      legalTargetSquares.includes(square) ? (piece && !hidden ? 'can capture' : 'can move here') : '',
    ]
      .filter(Boolean)
      .join(', ');
  };

  const ranks = orientation === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = orientation === 'w' ? 'abcdefgh' : 'hgfedcba';

  return (
    <>
      <div
        ref={gridRef}
        role="grid"
        aria-label="Chess board. Use the arrow keys to move between squares and Enter to choose one."
        data-testid="board-keyboard"
        className="sr-only"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          const next = stepSquare(cursor, e.key, orientation);
          if (!e.key.startsWith('Arrow')) return;
          e.preventDefault();
          if (!next) return;
          setCursor(next);
          gridRef.current?.querySelector<HTMLElement>(`[data-key-square="${next}"]`)?.focus();
        }}
      >
        {ranks.map((rank) => (
          <div role="row" key={rank}>
            {files.split('').map((file) => {
              const square = `${file}${rank}` as Square;
              return (
                <button
                  key={square}
                  type="button"
                  role="gridcell"
                  tabIndex={square === cursor ? 0 : -1}
                  aria-selected={selectedSquare === square}
                  aria-label={describe(square)}
                  data-key-square={square}
                  onFocus={() => setCursor(square)}
                  onClick={() => onSquareClick(square)}
                />
              );
            })}
          </div>
        ))}
      </div>
      {focused && (
        <div
          aria-hidden="true"
          data-testid="board-keyboard-cursor"
          className="pointer-events-none absolute left-2 bottom-2 z-20 px-3 py-1.5 rounded-xl bg-[#0B0D14]/92 ring-2 ring-[#D4AF37] text-[13px] font-semibold text-[#F4EFE6]"
        >
          {describe(cursor)}
        </div>
      )}
    </>
  );
};
