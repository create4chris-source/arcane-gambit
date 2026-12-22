/** What the app and the leaderboard server have to agree on. */
export const BOARD_IDS = ['three', 'five', 'survival', 'rating'] as const;
export type BoardId = (typeof BOARD_IDS)[number];
export type BoardScores = Partial<Record<BoardId, number>>;

export interface BoardRow {
  id: string;
  name: string;
  score: number;
}

export interface WeeklyBoards {
  /** Monday of the week shown, as YYYY-MM-DD in UTC. */
  week: string;
  boards: Record<BoardId, BoardRow[]>;
  /** Everyone on each board, including those below the rows sent. */
  counts: Record<BoardId, number>;
  /** The top three of the week before. */
  last: Record<BoardId, BoardRow[]>;
}

export const BOARD_ROWS = 100;
/** Rated puzzles needed in a week before the puzzle rating is listed. */
export const RATED_FOR_BOARD = 5;

const DAY = 86_400_000;

/** The Monday, in UTC, of the week a moment falls in. */
export function weekOf(now: number): string {
  const days = Math.floor(now / DAY);
  // Day 0 was a Thursday
  return new Date((days - ((days + 3) % 7)) * DAY).toISOString().slice(0, 10);
}
export const weekBefore = (week: string): string => weekOf(Date.parse(week) - DAY);
export const weekEnd = (week: string): number => Date.parse(week) + 7 * DAY;

/** More than anyone could solve in the time, so a higher number is made up. */
const HIGHEST: Record<BoardId, number> = { three: 90, five: 140, survival: 400, rating: 3000 };

export function isPossibleScore(board: BoardId, score: unknown): score is number {
  return Number.isInteger(score) && (score as number) >= (board === 'rating' ? 300 : 1) && (score as number) <= HIGHEST[board];
}

export const NICKNAME_MAX = 16;
/** Rude anywhere in a name. */
const RUDE = /fuck|bitch|nigger|nigga|faggot|whore|penis|vagina|dildo|hitler|pussy|asshole|motherf|olosho|ashawo/;
/** Rude only as a word of its own: Nwankwo, Ashitu, Onazi and Mumuni are ordinary names. */
const RUDE_WORDS = /^(shit|cunt|slut|porn|nazi|nazis|wank|wanker|rapist|mumu)$/;
const POSING = /^(admin|administrator|moderator|official|arcanegambit|you|anonymous)$/;

export type NicknameProblem = 'short' | 'long' | 'letters' | 'private' | 'rude';

/** Why a nickname cannot go on a public board, or null if it can. */
export function nicknameProblem(name: string): NicknameProblem | null {
  const text = tidyNickname(name);
  const length = [...text].length;
  if (length < 2) return 'short';
  if (length > NICKNAME_MAX) return 'long';
  if (!/^[\p{L}\p{M}\p{N} ._'-]+$/u.test(text) || !/\p{L}/u.test(text)) return 'letters';
  // Phone numbers and web addresses do not belong on a public list
  if ((text.match(/\p{N}/gu)?.length ?? 0) > 5 || /www\.|\.(com|net|org|ng|io|co)\b/i.test(text)) return 'private';
  const words = text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[013457]/g, (d) => 'oi.eas.t'[Number(d)])
    .replace(/\p{M}/gu, '')
    .split(/[^\p{L}]+/u);
  const plain = words.join('');
  return RUDE.test(plain) || POSING.test(plain) || words.some((w) => RUDE_WORDS.test(w)) ? 'rude' : null;
}

export const tidyNickname = (name: string): string => name.normalize('NFC').replace(/\s+/g, ' ').trim();

/** A phone proves who it is with a secret only it holds. The boards show nothing but this scrambled form. */
export async function playerIdOf(secret: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`arcane-board:${secret}`));
  return Array.from(new Uint8Array(digest).slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const isBoardSecret = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f]{32}$/.test(value);
