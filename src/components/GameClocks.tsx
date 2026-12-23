import React, { useEffect, useState } from 'react';
import type { Color } from 'chess.js';
import { formatClock } from '../chess/clock';
import { audioEngine } from '../services/audio';

const LOW_TIME_MS = 20_000;

interface ClockFaceProps {
  color: Color;
  name: string;
  running: boolean;
  version: number;
  getMs: (color: Color) => number;
  /** The last ten seconds can be heard. */
  ticks?: boolean;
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

/** A player's time, at the end of their plate. The clock that is running is gold. */
export const Clock: React.FC<ClockFaceProps> = ({ color, name, running, version, getMs, ticks }) => {
  const { text, isLow: low } = useClockText(color, running, version, getMs);
  useEffect(() => {
    if (!ticks || !running) return;
    let last = Math.ceil(getMs(color) / 1000);
    const timer = window.setInterval(() => {
      const left = Math.ceil(getMs(color) / 1000);
      if (left !== last && left > 0 && (left <= 10 || left === LOW_TIME_MS / 1000)) audioEngine.playTick(left > 10);
      last = left;
    }, 100);
    return () => window.clearInterval(timer);
  }, [ticks, running, color, getMs]);
  return (
    <span
      role="timer"
      aria-label={`${name}, time left`}
      data-testid={`clock-${color}`}
      data-running={running ? 'true' : undefined}
      className={`plate-clock shrink-0 min-w-[104px] short:min-w-[76px] h-11 px-3 short:px-2 grid place-items-center text-[26px] short:text-[22px] font-bold leading-none tabular-nums transition-colors duration-150 ${
        low ? 'mark-red' : running ? 'mark-gold' : 'well text-soft'
      }`}
    >
      {text}
    </span>
  );
};
