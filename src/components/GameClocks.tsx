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

/** A player's time, at the end of their plate. The clock that is running is the light square. */
export const Clock: React.FC<ClockFaceProps> = ({ color, name, running, version, getMs }) => {
  const { text, isLow: low } = useClockText(color, running, version, getMs);
  return (
    <span
      role="timer"
      aria-label={`${name}, time left`}
      data-testid={`clock-${color}`}
      data-running={running ? 'true' : undefined}
      className={`shrink-0 self-stretch min-w-[104px] short:min-w-[76px] px-3 short:px-2 grid place-items-center text-[26px] short:text-[22px] font-bold leading-none tabular-nums transition-colors duration-150 ${
        low ? 'bg-danger text-ivory' : running ? 'bg-sand text-void' : 'bg-tile-2 text-mute'
      }`}
    >
      {text}
    </span>
  );
};
