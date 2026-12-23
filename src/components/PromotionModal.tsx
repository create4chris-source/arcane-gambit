import React, { useRef } from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import type { BoardColorId, ThemeId } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { BoardPiece } from './Art';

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
        } sheet !rounded-[26px] p-3 w-[calc(100%-24px)] max-w-[400px]`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="promotion-title" className="px-2 pt-1 pb-3 font-display text-[23px] font-bold leading-tight text-ivory">
          Turn your pawn into
        </h2>
        <div className="grid grid-cols-4 gap-2">
          {OPTIONS.map(({ piece, label }) => (
            <button
              key={piece}
              type="button"
              autoFocus={piece === 'q'}
              data-testid={`promote-${piece}`}
              onClick={() => onChoose(piece)}
              className="slab slab-press min-w-0 text-ivory cursor-pointer"
            >
              <span className={`block m-1.5 rounded-[13px] aspect-square overflow-hidden ${activeColor === 'w' ? 'mark-blue' : 'mark-pale'}`}>
                <BoardPiece type={piece} color={activeColor} />
              </span>
              <span className="block py-2.5 text-[15px] font-semibold">{label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="stone mt-3.5 w-full min-h-[52px] text-[16px] font-semibold text-ivory cursor-pointer"
        >
          Take the move back
        </button>
      </div>
    </div>
  );
};
