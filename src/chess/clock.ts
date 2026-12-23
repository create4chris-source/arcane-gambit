import type { Color } from 'chess.js';

export type TimeControlId =
  | 'none'
  | '1+0'
  | '2+1'
  | '3+0'
  | '3+2'
  | '5+0'
  | '5+3'
  | '10+0'
  | '15+10'
  | '30+0';

export interface TimeControl {
  id: TimeControlId;
  label: string;
  baseMs: number;
  incrementMs: number;
}

export const TIME_CONTROLS: TimeControl[] = [
  { id: 'none', label: 'No clock', baseMs: 0, incrementMs: 0 },
  { id: '1+0', label: '1 min', baseMs: 60_000, incrementMs: 0 },
  { id: '2+1', label: '2 + 1', baseMs: 120_000, incrementMs: 1000 },
  { id: '3+0', label: '3 min', baseMs: 180_000, incrementMs: 0 },
  { id: '3+2', label: '3 + 2', baseMs: 180_000, incrementMs: 2000 },
  { id: '5+0', label: '5 min', baseMs: 300_000, incrementMs: 0 },
  { id: '5+3', label: '5 + 3', baseMs: 300_000, incrementMs: 3000 },
  { id: '10+0', label: '10 min', baseMs: 600_000, incrementMs: 0 },
  { id: '15+10', label: '15 + 10', baseMs: 900_000, incrementMs: 10_000 },
  { id: '30+0', label: '30 min', baseMs: 1_800_000, incrementMs: 0 },
];

export interface ClockTimes {
  w: number;
  b: number;
}

/** Null for "no clock" and for anything unknown, such as an old or damaged save. */
export function getTimeControl(id: unknown): TimeControl | null {
  return TIME_CONTROLS.find((t) => t.id === id && t.baseMs > 0) ?? null;
}

/** Slow enough to be asked "are you sure?" about a move. Games without a clock always are. */
export const hasTimeToThink = (id: TimeControlId): boolean => (getTimeControl(id)?.baseMs ?? Infinity) >= 600_000;

/** Each side's first move is free, so nobody loses time before the game has really begun. */
export const isClockRunning = (plies: number): boolean => plies >= 2;

export function formatClock(ms: number): string {
  const left = Math.max(0, ms);
  if (left < 10_000) return `0:0${(Math.floor(left / 100) / 10).toFixed(1)}`;
  const seconds = Math.ceil(left / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** A player whose opponent runs out of time only wins if they have pieces that could give mate. */
export function canWinOnTime(fen: string, color: Color): boolean {
  const own = fen
    .split(' ')[0]
    .replace(/[^a-zA-Z]/g, '')
    .split('')
    .filter((p) => (p === p.toUpperCase()) === (color === 'w'))
    .map((p) => p.toLowerCase())
    .filter((p) => p !== 'k');
  return !(own.length === 0 || (own.length === 1 && (own[0] === 'n' || own[0] === 'b')));
}
