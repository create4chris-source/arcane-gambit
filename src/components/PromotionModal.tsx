import React, { useRef } from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';

interface PromotionModalProps {
  open: boolean;
  color: Color;
  anchorOrigin?: 'top' | 'bottom';
  /** The player who promotes sits across the table. */
  isAcross?: boolean;
  onChoose: (piece: PieceSymbol) => void;
  onCancel: () => void;
}

const OPTIONS: { piece: PieceSymbol; label: string; glyphW: string; glyphB: string }[] = [
  { piece: 'q', label: 'Queen', glyphW: '♕', glyphB: '♛' },
  { piece: 'r', label: 'Rook', glyphW: '♖', glyphB: '♜' },
  { piece: 'b', label: 'Bishop', glyphW: '♗', glyphB: '♝' },
  { piece: 'n', label: 'Knight', glyphW: '♘', glyphB: '♞' },
];

export const PromotionModal: React.FC<PromotionModalProps> = ({
  open,
  color,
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
      className={`ui-backdrop-fast fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 ${isAcross ? 'rotate-180' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Choose Pawn Promotion Piece"
      onClick={onCancel}
    >
      <div
        data-state={shown ? 'open' : 'closed'}
        style={
          {
            '--popover-offset-y': anchorOrigin === 'top' ? '-8px' : '8px',
          } as React.CSSProperties
        }
        className={`ui-popover ${
          anchorOrigin === 'top' ? 'origin-top' : 'origin-bottom'
        } w-full max-w-xs rounded-2xl bg-[#141824] border border-[#D4AF37]/40 p-5 shadow-2xl text-center`}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-lg text-[#F3EFE6]">Promote Pawn</h3>
        <p className="text-xs text-[#A9B1C2] mt-1">Select a piece to crown your promotion</p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {OPTIONS.map((opt) => (
            <button
              key={opt.piece}
              type="button"
              onClick={() => onChoose(opt.piece)}
              className="ui-press flex flex-col items-center justify-center min-h-[76px] rounded-xl bg-[#1A1F2E] hover:bg-[#252C42] border border-white/10 hover:border-[#D4AF37]/60 text-[#F3EFE6] cursor-pointer"
            >
              <span className="text-3xl leading-none">
                {activeColor === 'w' ? opt.glyphW : opt.glyphB}
              </span>
              <span className="text-xs font-medium mt-1.5">{opt.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="ui-press mt-3 w-full min-h-[48px] rounded-xl text-xs text-[#A9B1C2] hover:text-white cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
