import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';

interface PromotionModalProps {
  color: Color;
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
  color,
  onChoose,
  onCancel,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Choose Pawn Promotion Piece"
    >
      <div className="w-full max-w-xs rounded-2xl bg-[#141824] border border-[#D4AF37]/40 p-5 shadow-2xl text-center">
        <h3 className="font-display text-lg text-[#F3EFE6]">Promote Pawn</h3>
        <p className="text-xs text-[#A9B1C2] mt-1">Select a piece to crown your promotion</p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {OPTIONS.map((opt) => (
            <button
              key={opt.piece}
              type="button"
              onClick={() => onChoose(opt.piece)}
              className="flex flex-col items-center justify-center min-h-[76px] rounded-xl bg-[#1A1F2E] hover:bg-[#252C42] border border-white/10 hover:border-[#D4AF37]/60 text-[#F3EFE6] transition-colors cursor-pointer"
            >
              <span className="text-3xl leading-none">
                {color === 'w' ? opt.glyphW : opt.glyphB}
              </span>
              <span className="text-xs font-medium mt-1.5">{opt.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-3 w-full min-h-[40px] rounded-xl text-xs text-[#A9B1C2] hover:text-white cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
