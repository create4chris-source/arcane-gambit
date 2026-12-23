import React from 'react';
import type { Color } from 'chess.js';
import type { MaterialState } from '../chess/material';
import { useClockText } from './GameClocks';
import { CapturedSilhouette } from './OpponentStrip';

interface TablePlayerProps {
  color: Color;
  name: string;
  /** Upside down, for the player across the table. */
  isAcross: boolean;
  isTurn: boolean;
  material: MaterialState;
  clock: { running: Color | null; version: number; getMs: (color: Color) => number } | null;
}

const Time: React.FC<{ color: Color; name: string; clock: NonNullable<TablePlayerProps['clock']> }> = ({ color, name, clock }) => {
  const { text, isLow } = useClockText(color, clock.running === color, clock.version, clock.getMs);
  return (
    <span
      role="timer"
      aria-label={`${name}, time left`}
      data-testid={`clock-${color}`}
      data-running={clock.running === color ? 'true' : undefined}
      className={`shrink-0 tabular-nums text-[26px] font-bold leading-none ${isLow ? 'text-[#FCA5A5]' : 'text-[#F4EFE6]'}`}
    >
      {text}
    </span>
  );
};

/** One player's own strip when the phone lies flat between two people. */
export const TablePlayer: React.FC<TablePlayerProps> = ({ color, name, isAcross, isTurn, material, clock }) => {
  const captured = color === 'w' ? material.capturedByWhite : material.capturedByBlack;
  const lead = color === 'w' ? material.advantage : -material.advantage;
  return (
    <div
      data-testid={`table-player-${color}`}
      className={`w-full max-w-2xl mx-auto min-h-[60px] px-4 py-2 rounded-2xl flex items-center gap-3 transition-colors duration-200 ${
        isAcross ? 'rotate-180' : ''
      } ${isTurn ? 'bg-[#2A3249] ring-2 ring-[#D4AF37]' : 'bg-[#141824]'}`}
    >
      <span
        aria-hidden="true"
        className={`w-5 h-5 shrink-0 rounded-full ring-1 ring-white/40 ${color === 'w' ? 'bg-[#F4EFE6]' : 'bg-[#0B0D14]'}`}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-semibold leading-tight text-[#F4EFE6]">{name}</span>
        <span className="mt-0.5 flex items-center gap-1.5 min-h-[18px] text-[13px] text-[#C8CFDC]">
          <span className={isTurn ? 'font-medium text-[#F0D27A]' : ''}>{isTurn ? 'Your move' : 'Waiting'}</span>
          {captured.length > 0 && (
            <span className="flex items-center overflow-hidden pl-1" aria-label={`Captured ${captured.length}`}>
              {captured.map((piece, i) => (
                <CapturedSilhouette key={`${piece}-${i}`} piece={piece} fill={color === 'w' ? '#8E99B2' : '#E8E0CE'} />
              ))}
            </span>
          )}
          {lead > 0 && <span className="tabular-nums font-semibold text-[#F0D27A]">+{lead}</span>}
        </span>
      </span>
      {clock && <Time color={color} name={name} clock={clock} />}
    </div>
  );
};
