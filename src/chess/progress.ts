import { getTotalDojoStars } from './dojo';
import { getMasteredTrapCount } from './grimoire';
import { getOwnAccuracy } from './review';
import type { MatchSummary, PlayerProfile } from './types';

export interface Achievement {
  id: string;
  name: string;
  detail: string;
  have: number;
  need: number;
}

/** Worked out from saved progress, so older players get theirs at once. */
export function getAchievements(profile: PlayerProfile, history: MatchSummary[]): Achievement[] {
  const { puzzleStats: puzzles, towerProgress: tower } = profile;
  const peak = Math.max(profile.elo, ...profile.eloHistory.map((h) => h.elo));
  const ownMoves = history.flatMap((m) =>
    m.mode === 'analysis' ? [] : m.moves.filter((move) => move.color === m.playerColor),
  );
  const list: [string, string, string, number, number][] = [
    ['first_win', 'First win', 'Beat any bot', profile.wins, 1],
    ['ten_wins', 'Ten wins', 'Win 10 games against bots', profile.wins, 10],
    ['fifty_games', 'Fifty games', 'Play 50 rated games', profile.gamesPlayed, 50],
    ['brilliant', 'Brilliant mind', 'Play a brilliant move', ownMoves.filter((m) => m.classification === 'brilliant').length, 1],
    ['clean_game', 'Clean game', 'Finish a game with 90% accuracy', Math.max(0, ...history.filter((m) => m.totalPlies >= 20 && m.mode !== 'analysis').map((m) => Math.round(getOwnAccuracy(m) ?? 0))), 90],
    ['rating_1200', 'Rated 1200', 'Reach a rating of 1200', peak, 1200],
    ['rating_1600', 'Rated 1600', 'Reach a rating of 1600', peak, 1600],
    ['streak_7', 'Seven-day streak', 'Solve the daily puzzle 7 days running', puzzles.bestStreak, 7],
    ['puzzles_100', 'Hundred puzzles', 'Solve 100 puzzles', puzzles.solvedIds.length, 100],
    ['rush_15', 'Quick eyes', 'Score 15 in a timed Puzzle Rush', Math.max(puzzles.rushBest.three, puzzles.rushBest.five), 15],
    ['survivor', 'Survivor', 'Score 25 in Survival', puzzles.rushBest.survival, 25],
    ['vision_20', 'Board vision', 'Find 20 squares in 30 seconds', profile.visionBest, 20],
    ['openings_10', 'Well prepared', 'Master 10 openings or attacks', getMasteredTrapCount(profile.grimoireProgress), 10],
    ['endgames_30', 'Endgame player', 'Earn 30 endgame stars', getTotalDojoStars(profile.dojoProgress), 30],
    ['tower', 'Top of the Tower', 'Clear all six floors', tower.clearedFloors.length, 6],
    ['champion', 'Champion', 'Win a tournament', profile.grandPrixTrophies, 1],
  ];
  return list.map(([id, name, detail, have, need]) => ({ id, name, detail, have: Math.min(have, need), need }));
}

export interface OpeningRecord {
  name: string;
  games: number;
  wins: number;
  draws: number;
  losses: number;
}

export interface GameStats {
  games: number;
  accuracy: number | null;
  asWhite: { games: number; points: number };
  asBlack: { games: number; points: number };
  openings: OpeningRecord[];
}

const POINTS = { win: 1, draw: 0.5, loss: 0 } as const;

/** What the saved games say about the player. Free-board sessions and imports are left out. */
export function getGameStats(history: MatchSummary[]): GameStats {
  const own = history.filter((m) => m.mode !== 'analysis' && m.mode !== 'pass_and_play');
  const side = (color: 'w' | 'b') => {
    const games = own.filter((m) => m.playerColor === color);
    return { games: games.length, points: games.reduce((sum, m) => sum + POINTS[m.result], 0) };
  };
  const graded = own.filter((m) => m.totalPlies >= 10).flatMap((m) => getOwnAccuracy(m) ?? []);
  const openings = new Map<string, OpeningRecord>();
  for (const match of own) {
    if (!match.openingName) continue;
    // "Sicilian Defense: Najdorf" and other lines of one opening are counted together
    const name = match.openingName.split(/[:,(]/)[0].trim();
    const entry = openings.get(name) ?? { name, games: 0, wins: 0, draws: 0, losses: 0 };
    entry.games++;
    if (match.result === 'win') entry.wins++;
    else if (match.result === 'draw') entry.draws++;
    else entry.losses++;
    openings.set(name, entry);
  }
  return {
    games: own.length,
    accuracy: graded.length
      ? Math.round(graded.reduce((sum, accuracy) => sum + accuracy, 0) / graded.length)
      : null,
    asWhite: side('w'),
    asBlack: side('b'),
    openings: [...openings.values()].sort((a, b) => b.games - a.games).slice(0, 6),
  };
}
