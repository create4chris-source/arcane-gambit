import { getLocalDateKey } from './puzzles';
import type { PlayerProfile } from './types';

/** What the player did today. */
export interface TodayRecord {
  date: string;
  mistakes: number;
  puzzles: number;
  lessons: number;
  games: number;
}
export type TodayKind = Exclude<keyof TodayRecord, 'date'>;
export const EMPTY_TODAY: TodayRecord = { date: '', mistakes: 0, puzzles: 0, lessons: 0, games: 0 };
export const TODAY_PUZZLES = 3;

export const readToday = (record: TodayRecord | undefined, today: string): TodayRecord =>
  record?.date === today ? record : { ...EMPTY_TODAY, date: today };

/** Counts something towards today's plan. */
export function noteToday(profile: PlayerProfile, kind: TodayKind, today = getLocalDateKey()): PlayerProfile {
  const record = readToday(profile.today, today);
  return { ...profile, today: { ...record, [kind]: record[kind] + 1 } };
}

export function mergeToday(a: TodayRecord = EMPTY_TODAY, b: TodayRecord = EMPTY_TODAY): TodayRecord {
  if (a.date !== b.date) return a.date > b.date ? a : b;
  return {
    date: a.date,
    mistakes: Math.max(a.mistakes, b.mistakes),
    puzzles: Math.max(a.puzzles, b.puzzles),
    lessons: Math.max(a.lessons, b.lessons),
    games: Math.max(a.games, b.games),
  };
}

export function normalizeToday(raw: unknown): TodayRecord {
  if (!raw || typeof raw !== 'object') return EMPTY_TODAY;
  const r = raw as Partial<TodayRecord>;
  const n = (v: unknown) => (typeof v === 'number' && v > 0 ? Math.floor(v) : 0);
  return { date: typeof r.date === 'string' ? r.date : '', mistakes: n(r.mistakes), puzzles: n(r.puzzles), lessons: n(r.lessons), games: n(r.games) };
}
