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
      className={`ui-backdrop-fast fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 ${isAcross ? 'rotate-180' : ''}`}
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
        } w-full max-w-[360px] rounded-3xl bg-[#141824] ring-1 ring-[#D4AF37]/40 p-4 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="promotion-title" className="text-center text-[18px] font-bold text-[#F4EFE6]">
          Turn your pawn into
        </h2>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {OPTIONS.map(({ piece, label }) => (
            <button
              key={piece}
              type="button"
              autoFocus={piece === 'q'}
              data-testid={`promote-${piece}`}
              onClick={() => onChoose(piece)}
              className="ui-press min-w-0 rounded-xl overflow-hidden bg-[#1B2133] hover:bg-[#232B42] text-[#F4EFE6] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <span className="block aspect-square p-1" style={{ background: activeColor === 'w' ? look.board2dDark : look.board2dLight }}>
                <ChessPieceSvg
                  type={piece}
                  color={activeColor}
                  fill={activeColor === 'w' ? look.piece2dWhiteFill : look.piece2dBlackFill}
                  stroke={activeColor === 'w' ? look.piece2dWhiteStroke : look.piece2dBlackStroke}
                  className="w-full h-full pointer-events-none"
                />
              </span>
              <span className="block py-2 text-[14px] font-semibold">{label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="ui-press mt-2 w-full min-h-[44px] rounded-xl text-[14px] font-medium text-[#9AA3B5] hover:text-[#F4EFE6] cursor-pointer"
        >
          Take the move back
        </button>
      </div>
    </div>
  );
};
