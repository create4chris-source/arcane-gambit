import type { HumanLevel } from './maia/pick';
import type { BotTier, MatchSummary } from './types';

export const BOT_TIERS: BotTier[] = [
  {
    id: 'novice',
    tier: 1,
    name: 'Pip the Apprentice',
    title: 'Novice Apprentice',
    elo: 450,
    eloLabel: '~450 Elo',
    depth: 1,
    timeBudgetMs: 180,
    useQuiescence: false,
    useOpeningBook: false,
    blunderChance: 0.28,
    engine: { moveTimeMs: 250, human: { depth: 2, candidates: 14, temperatureCp: 260 } },
    noiseCp: 220,
    aggression: 0.4,
    description: 'Learns by lantern light. Plays natural single-move ideas but often overlooks two-move tactics.',
    accentColor: '#96AF8B',
    badgeName: 'Candlelight Initiate',
  },
  {
    id: 'tactician',
    tier: 2,
    name: 'Bramwell Stonehand',
    title: 'Courtyard Tactician',
    elo: 900,
    eloLabel: '~900 Elo',
    depth: 2,
    timeBudgetMs: 280,
    useQuiescence: false,
    useOpeningBook: true,
    blunderChance: 0.14,
    engine: { moveTimeMs: 300, human: { depth: 2, candidates: 12, temperatureCp: 150 } },
    noiseCp: 115,
    aggression: 0.55,
    description: 'Develops swiftly and spots immediate captures, though deeper combinations can slip past his guard.',
    accentColor: '#A88865',
    badgeName: 'Stone Courtyard Crest',
  },
  {
    id: 'scholar',
    tier: 3,
    name: 'Seraphina Veil',
    title: 'Guild Scholar',
    elo: 1350,
    eloLabel: '~1350 Elo',
    depth: 3,
    timeBudgetMs: 420,
    useQuiescence: true,
    useOpeningBook: true,
    blunderChance: 0.05,
    engine: { moveTimeMs: 400, human: { depth: 3, candidates: 10, temperatureCp: 100 } },
    noiseCp: 50,
    aggression: 0.5,
    description: 'Well-versed in classical openings and disciplined structure. Reliably punishes hanging pieces.',
    accentColor: '#5C8BB0',
    badgeName: 'Sigil of the Guild',
  },
  {
    id: 'enchanter',
    tier: 4,
    name: 'Lord Malakor Vance',
    title: 'High Enchanter',
    elo: 1750,
    eloLabel: '~1750 Elo',
    depth: 4,
    timeBudgetMs: 680,
    useQuiescence: true,
    useOpeningBook: true,
    blunderChance: 0.015,
    engine: { moveTimeMs: 500, human: { depth: 5, candidates: 8, temperatureCp: 62 } },
    noiseCp: 20,
    aggression: 0.72,
    description: 'Calculates sharp tactical lines with quiescence precision and converts endgame advantages cleanly.',
    accentColor: '#D4AF37',
    badgeName: 'Enchanter’s Seal',
  },
  {
    id: 'master',
    tier: 5,
    name: 'Archivist Lyra Thorne',
    title: 'Arcane Master',
    elo: 2150,
    eloLabel: '~2150 Elo',
    depth: 5,
    timeBudgetMs: 1100,
    useQuiescence: true,
    useOpeningBook: true,
    blunderChance: 0,
    engine: { moveTimeMs: 700, human: { depth: 7, candidates: 6, temperatureCp: 48 } },
    noiseCp: 6,
    aggression: 0.85,
    description: 'Relentless positional pressure. Small inaccuracies pile up until the position gives way.',
    accentColor: '#1BADA6',
    badgeName: 'Crown of the Archivist',
  },
  {
    id: 'archmage',
    tier: 6,
    name: 'Aurelius the Eternal',
    title: 'Grandmaster Archmage',
    elo: 2550,
    eloLabel: '~2500+ Elo',
    depth: 7,
    timeBudgetMs: 1800,
    useQuiescence: true,
    useOpeningBook: true,
    blunderChance: 0,
    engine: { moveTimeMs: 900 },
    noiseCp: 0,
    aggression: 1.0,
    description: 'Stockfish at full strength. Sees tactics long before they reach the board and does not forgive a loose piece.',
    accentColor: '#E58F2A',
    badgeName: 'Archmage Sovereign',
  },
];

export interface LastBotGame {
  /** Rating of the bot. */
  elo: number;
  result: MatchSummary['result'];
  /** Games lost in a row to a bot of this rating. */
  losses: number;
}

/** After this many losses in a row to the same bot it is time for an easier one. */
export const TOO_MANY_LOSSES = 3;

/** The newest game against a bot. The list starts with the latest game. */
export function lastBotGame(history: Pick<MatchSummary, 'mode' | 'botId' | 'botElo' | 'result'>[]): LastBotGame | null {
  const games = history.filter((m) => m.botId && (m.mode === 'bot' || m.mode === 'tower'));
  if (games.length === 0) return null;
  const [{ botElo: elo, result }] = games;
  const end = games.findIndex((m) => m.result !== 'loss' || m.botElo !== elo);
  return { elo, result, losses: end === -1 ? games.length : end };
}

/** A fair next opponent: the bot nearest the player's rating, but after a loss never a stronger one, and after several an easier one. */
export function suggestBotId(elo: number, last: LastBotGame | null = null): string {
  const allowed = BOT_TIERS.filter(
    (bot) => last?.result !== 'loss' || (last.losses >= TOO_MANY_LOSSES ? bot.elo < last.elo : bot.elo <= last.elo),
  );
  if (allowed.length === 0) return BOT_TIERS[0].id;
  return allowed.reduce((best, bot) => (Math.abs(bot.elo - elo) < Math.abs(best.elo - elo) ? bot : best)).id;
}

export const MATCH_MIN = 250;
export const MATCH_MAX = 2500;
export const matchBotId = (elo: number): string =>
  `match-${Math.round(Math.max(MATCH_MIN, Math.min(MATCH_MAX, elo)) / 50) * 50}`;
export const isMatchBot = (id: string): boolean => id.startsWith('match-');

/** How the settings of a bot of exactly this strength lie between those of the named bots. */
const LADDER = [
  { elo: 250, depth: 1, candidates: 24, temperatureCp: 430, blunderChance: 0.42, noiseCp: 320 },
  ...BOT_TIERS.slice(0, 5).map((b) => ({ elo: b.elo, blunderChance: b.blunderChance, noiseCp: b.noiseCp, ...b.engine.human! })),
  { elo: 2500, depth: 9, candidates: 4, temperatureCp: 34, blunderChance: 0, noiseCp: 0 },
];

function createMatchBot(elo: number): BotTier {
  const above = Math.max(1, LADDER.findIndex((step) => step.elo >= elo));
  const [low, high] = [LADDER[above - 1], LADDER[above]];
  const part = (elo - low.elo) / (high.elo - low.elo);
  const between = (key: 'depth' | 'candidates' | 'blunderChance' | 'noiseCp') => low[key] + (high[key] - low[key]) * part;
  const nearest = BOT_TIERS.reduce((best, bot) => (Math.abs(bot.elo - elo) < Math.abs(best.elo - elo) ? bot : best));
  return {
    ...nearest,
    id: `match-${elo}`,
    name: 'Sparring partner',
    title: 'Sparring partner',
    elo,
    eloLabel: `~${elo} Elo`,
    blunderChance: between('blunderChance'),
    noiseCp: between('noiseCp'),
    engine: {
      moveTimeMs: nearest.engine.moveTimeMs,
      human: {
        depth: Math.round(between('depth')),
        candidates: Math.round(between('candidates')),
        // Strength follows the ratio between temperatures, not the difference
        temperatureCp: low.temperatureCp * (high.temperatureCp / low.temperatureCp) ** part,
      },
    },
    description: 'Plays at exactly the level you set. A partner close to your own rating gives the most useful games.',
  };
}

/**
 * Bots that play the moves people play. Their ratings are not those of the people the networks learned from:
 * they come from matches against the bots above (scripts/bot-match.ts).
 */
const HUMAN_BOTS: { maia: HumanLevel; elo: number; name: string; description: string }[] = [
  {
    maia: 1100,
    elo: 1250,
    name: 'Casual player',
    description: 'Plays the way casual players do on Lichess: natural moves, familiar openings and the mistakes real people make.',
  },
  {
    maia: 1500,
    elo: 1500,
    name: 'Regular player',
    description: 'Learned from the games of players who know their openings and see simple tactics, but still slip under pressure.',
  },
  {
    maia: 1900,
    elo: 1750,
    name: 'Club player',
    description: 'Learned from strong amateur games. Rarely gives a piece away, so you have to win with a plan.',
  },
];

export const HUMAN_TIERS: BotTier[] = HUMAN_BOTS.map((bot) => ({
  ...createMatchBot(bot.elo),
  ...bot,
  id: `human-${bot.maia}`,
  title: bot.name,
}));
export const isHumanBot = (id: string): boolean => HUMAN_TIERS.some((bot) => bot.id === id);

export function getBotById(id: string | null | undefined): BotTier {
  if (id && isMatchBot(id)) return createMatchBot(Number(matchBotId(Number(id.slice(6)) || 1000).slice(6)));
  return BOT_TIERS.find((b) => b.id === id) ?? HUMAN_TIERS.find((b) => b.id === id) ?? BOT_TIERS[2];
}
