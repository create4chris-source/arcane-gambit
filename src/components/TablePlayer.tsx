import { PieceArt } from './Art';
import React from 'react';
import type { Color } from 'chess.js';
import type { MaterialState } from '../chess/material';
import { useClockText } from './GameClocks';
import { CapturedSilhouette } from './PlayerPlate';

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
      className={`shrink-0 tabular-nums text-[34px] font-bold leading-none ${isLow ? 'mark-red px-2 py-1.5 rounded-xl' : 'text-ivory'}`}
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
      className={`slab game-row min-h-[76px] px-4 py-2 flex items-center gap-3 ${
        isAcross ? 'rotate-180' : ''
      } ${isTurn ? 'lit' : ''}`}
    >
      <span
        aria-hidden="true"
        className="shrink-0 -my-2"
      >
        <PieceArt type="k" color={color} className="w-16 h-16" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[20px] font-bold leading-tight text-ivory">{name}</span>
        <span className="mt-0.5 flex items-center gap-1.5 min-h-[18px] text-[16px] text-soft">
          <span className={isTurn ? 'font-semibold' : ''}>{isTurn ? 'Your move' : 'Waiting'}</span>
          {captured.length > 0 && (
            <span className="flex items-center overflow-hidden pl-1" aria-label={`Captured ${captured.length}`}>
              {captured.map((piece, i) => (
                <CapturedSilhouette key={`${piece}-${i}`} piece={piece} fill={isTurn ? '#EEF3FF' : color === 'w' ? '#6F86C4' : '#DCE5FA'} />
              ))}
            </span>
          )}
          {lead > 0 && <span className="tabular-nums font-semibold text-ivory">+{lead}</span>}
        </span>
      </span>
      {clock && <Time color={color} name={name} clock={clock} />}
    </div>
  );
};
