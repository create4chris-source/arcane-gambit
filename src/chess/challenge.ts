/** A Puzzle Rush a friend can repeat with the very same puzzles. The link carries everything. */
import { CURATED_PUZZLES } from './puzzles';
import { RUSH_MODES } from './rush';
import type { RushMode } from './types';

export interface RushChallenge {
  mode: RushMode;
  seed: string;
  /** Number of puzzles in the sender's app. A different number would mean different puzzles. */
  pack: string;
  score: number;
  name: string;
}

const LINK = /#rush=(three|five|survival)\.([a-z0-9]{8})\.([a-z0-9]{1,6})\.(\d{1,3})\.([A-Za-z0-9_-]{0,120})$/;
const PLAYED_KEY = 'arcane_gambit_v1_rush_seeds';

export const packSize = (): string => CURATED_PUZZLES.length.toString(36);

export function createSeed(): string {
  const letters = 'abcdefghijklmnopqrstuvwxyz012345';
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => letters[b % 32]).join('');
}

/** The same number for the same words, spread evenly between 0 and 1. */
export function seededNumber(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const cleanName = (name: string) =>
  [...name.replace(/[^\p{L}\p{M}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 20).join('');

export function challengeHash({ mode, seed, pack, score, name }: RushChallenge): string {
  const bytes = new TextEncoder().encode(cleanName(name));
  const text = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `#rush=${mode}.${seed}.${pack}.${score}.${text}`;
}

export function readChallenge(hash: string): RushChallenge | null {
  const match = hash.match(LINK);
  if (!match) return null;
  const [, mode, seed, pack, score, text] = match;
  let name = '';
  try {
    const raw = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    name = cleanName(new TextDecoder().decode(Uint8Array.from(raw, (c) => c.charCodeAt(0))));
  } catch {
    // a damaged name does not spoil the challenge
  }
  return { mode: mode as RushMode, seed, pack, score: Number(score), name: name || 'Your friend' };
}

export function challengeText(mode: RushMode, score: number, rival: { name: string; score: number } | null): string {
  const where = mode === 'survival' ? 'in Puzzle Rush Survival' : `in ${RUSH_MODES.find((m) => m.id === mode)!.name} of Puzzle Rush`;
  const mine = `I solved ${score} ${score === 1 ? 'puzzle' : 'puzzles'} ${where}`;
  return rival ? `${mine}, against your ${rival.score}.` : `${mine}. You get the same puzzles, so beat that:`;
}

const readPlayed = (): string[] => {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(PLAYED_KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
};
/** Knowing the puzzles would be an unfair start, so only the first run through a set counts. */
export const hasPlayedSeed = (seed: string): boolean => readPlayed().includes(seed);
export function markSeedPlayed(seed: string): void {
  try {
    localStorage.setItem(PLAYED_KEY, JSON.stringify([...readPlayed().filter((s) => s !== seed), seed].slice(-200)));
  } catch {
    // private windows may refuse to store anything
  }
}
