import React, { useEffect, useState } from 'react';
import type { Color } from 'chess.js';
import { formatClock } from '../chess/clock';

const LOW_TIME_MS = 20_000;

interface ClockFaceProps {
  color: Color;
  name: string;
  running: boolean;
  version: number;
  getMs: (color: Color) => number;
}

/** Ticks on its own so the rest of the screen does not redraw ten times a second. */
export function useClockText(color: Color, running: boolean, version: number, getMs: (color: Color) => number) {
  const [text, setText] = useState(() => formatClock(getMs(color)));
  const [low, setLow] = useState(false);

  useEffect(() => {
    const update = () => {
      const ms = getMs(color);
      setText(formatClock(ms));
      setLow(ms < LOW_TIME_MS);
    };
    update();
    if (!running) return;
    const timer = window.setInterval(update, 100);
    return () => window.clearInterval(timer);
  }, [color, running, version, getMs]);
  return { text, isLow: low };
}

const ClockFace: React.FC<ClockFaceProps> = ({ color, name, running, version, getMs }) => {
  const { text, isLow: low } = useClockText(color, running, version, getMs);
  return (
    <div
      data-testid={`clock-${color}`}
      data-running={running ? 'true' : undefined}
      className={`min-w-0 flex items-center justify-between gap-2 min-h-[36px] px-3 rounded-xl ring-1 ${
        running
          ? low
            ? 'bg-[#CA3431]/25 ring-[#F87171]/70 text-[#FECACA]'
            : 'bg-[#1E2436] ring-[#D4AF37]/60 text-[#F4EFE6]'
          : 'bg-[#141824] ring-white/[0.08] text-[#9AA3B5]'
      }`}
    >
      <span className="min-w-0 flex items-center gap-1.5 text-[13px] font-medium">
        <span
          aria-hidden="true"
          className={`w-3 h-3 shrink-0 rounded-full ring-1 ring-white/40 ${color === 'w' ? 'bg-[#F4EFE6]' : 'bg-[#0B0D14]'}`}
        />
        <span className="truncate">{name}</span>
      </span>
      <span
        role="timer"
        aria-label={`${name}, time left`}
        className="tabular-nums text-[17px] font-bold shrink-0"
      >
        {text}
      </span>
    </div>
  );
};

interface GameClocksProps {
  whiteName: string;
  blackName: string;
  orientation: Color;
  running: Color | null;
  version: number;
  getMs: (color: Color) => number;
}

export const GameClocks: React.FC<GameClocksProps> = ({
  whiteName,
  blackName,
  orientation,
  running,
  version,
  getMs,
}) => (
  <div className="w-full max-w-2xl mx-auto grid grid-cols-2 short:grid-cols-1 gap-1.5" data-testid="game-clocks">
    {([orientation === 'w' ? 'b' : 'w', orientation] as const).map((color) => (
      <ClockFace
        key={color}
        color={color}
        name={color === 'w' ? whiteName : blackName}
        running={running === color}
        version={version}
        getMs={getMs}
      />
    ))}
  </div>
);
