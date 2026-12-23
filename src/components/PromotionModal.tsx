import React, { useRef } from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import type { BoardColorId, ThemeId } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { getBoardTheme } from '../services/themes';
import { ChessPieceSvg } from './ChessPieceSvg';

interface PromotionModalProps {
  open: boolean;
  color: Color;
  theme: ThemeId;
  boardColor: BoardColorId;
  anchorOrigin?: 'top' | 'bottom';
  /** The player who promotes sits across the table. */
  isAcross?: boolean;
  onChoose: (piece: PieceSymbol) => void;
  onCancel: () => void;
}

const OPTIONS: { piece: PieceSymbol; label: string }[] = [
  { piece: 'q', label: 'Queen' },
  { piece: 'r', label: 'Rook' },
  { piece: 'b', label: 'Bishop' },
  { piece: 'n', label: 'Knight' },
];

export const PromotionModal: React.FC<PromotionModalProps> = ({
  open,
  color,
  theme,
  boardColor,
  anchorOrigin = 'top',
  isAcross = false,
  onChoose,
  onCancel,
}) => {
  const { mounted, shown } = useAnimatedPresence(open, 190);
  const lastColorRef = useRef<Color>(color);
  if (open) lastColorRef.current = color;
  const activeColor = open ? color : lastColorRef.current;

  if (!mounted) return null;
  const look = getBoardTheme(theme, boardColor);

  return (
    <div
      data-state={shown ? 'open' : 'closed'}
      className={`ui-backdrop-fast fixed inset-0 z-50 flex items-center justify-center bg-black/60 ${isAcross ? 'rotate-180' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="promotion-title"
      onClick={onCancel}
    >
      <div
        data-state={shown ? 'open' : 'closed'}
        style={{ '--popover-offset-y': anchorOrigin === 'top' ? '-8px' : '8px' } as React.CSSProperties}
        className={`ui-popover ${
          anchorOrigin === 'top' ? 'origin-top' : 'origin-bottom'
        } w-full max-w-[400px] bg-tile`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="promotion-title" className="px-4 py-3 bg-tile-2 font-display text-[23px] font-bold leading-tight text-ivory">
          Turn your pawn into
        </h2>
        <div className="grid grid-cols-4">
          {OPTIONS.map(({ piece, label }, i) => (
            <button
              key={piece}
              type="button"
              autoFocus={piece === 'q'}
              data-testid={`promote-${piece}`}
              onClick={() => onChoose(piece)}
              className="min-w-0 bg-tile hover:bg-raised active:bg-raised text-ivory cursor-pointer -outline-offset-2 transition-colors duration-150"
            >
              <span className="block aspect-square p-1" style={{ background: i % 2 ? look.board2dLight : look.board2dDark }}>
                <ChessPieceSvg
                  type={piece}
                  color={activeColor}
                  fill={activeColor === 'w' ? look.piece2dWhiteFill : look.piece2dBlackFill}
                  stroke={activeColor === 'w' ? look.piece2dWhiteStroke : look.piece2dBlackStroke}
                  className="w-full h-full pointer-events-none"
                />
              </span>
              <span className="block py-2.5 text-[15px] font-semibold">{label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="w-full min-h-[56px] bg-raised hover:bg-slate text-[16px] font-semibold text-ivory cursor-pointer -outline-offset-2"
        >
          Take the move back
        </button>
      </div>
    </div>
  );
};
