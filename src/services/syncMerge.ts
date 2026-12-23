import { MISSED_LIMIT, START_PUZZLE_RATING } from '../chess/puzzles';
import type { MatchSummary, PlayerProfile } from '../chess/types';
import { isKnown, mergePlans } from '../chess/spacing';
import { mergeToday } from '../chess/todayRecord';
import { mergeStandings, normalizeStanding } from './leaderboard';

const HISTORY_LIMIT = 40;

/** Just enough of a finished game to count it on another phone. */
export interface GameStub {
  id: string;
  at: string;
  /** Games against bots move the rating and the win count. Others are only listed. */
  counts: boolean;
  elo: number;
  result: MatchSummary['result'];
}

export interface PhoneSave {
  device: string;
  savedAt: number;
  profile: PlayerProfile;
  games: GameStub[];
}

export const toStub = (m: MatchSummary): GameStub => ({
  id: m.id,
  at: m.dateIso,
  counts: m.mode === 'bot' || m.mode === 'tower',
  elo: m.eloDelta,
  result: m.result,
});

const union = <T>(a: T[], b: T[]): T[] => [...new Set([...a, ...b])];

/** Keeps, for each key, whichever record is better. */
function best<T>(a: Record<string, T>, b: Record<string, T>, score: (value: T) => number): Record<string, T> {
  const merged = { ...a };
  for (const [key, value] of Object.entries(b)) {
    if (!(key in merged) || score(value) > score(merged[key])) merged[key] = value;
  }
  return merged;
}

/** The phone used last knows best which missed puzzles have been fixed since. */
function mergeMissed(a: PhoneSave, b: PhoneSave): string[] {
  const [recent, older] = b.savedAt > a.savedAt ? [b, a] : [a, b];
  const solved = new Set(recent.profile.puzzleStats.solvedIds);
  const plan = mergePlans(a.profile.reviewPlan, b.profile.reviewPlan);
  const extra = (older.profile.puzzleStats.missedIds ?? []).filter((id) => plan[id] || !solved.has(id));
  return union(extra, recent.profile.puzzleStats.missedIds ?? [])
    .filter((id) => !isKnown(plan[id]))
    .slice(-MISSED_LIMIT);
}

function mergeTwo(base: PhoneSave, other: PhoneSave, joining: boolean): PhoneSave {
  const known = new Set(base.games.map((g) => g.id));
  // Once a list is full its older games have dropped off, though they were counted
  const oldest = base.games.length >= HISTORY_LIMIT ? base.games.map((g) => g.at).sort()[0] : '';
  const extra = other.games.filter((g) => !known.has(g.id) && g.at > oldest);
  const counted = extra.filter((g) => g.counts);
  const a = base.profile;
  const b = other.profile;
  const eloShift = joining ? 0 : counted.reduce((sum, g) => sum + g.elo, 0);
  const tally = (result: GameStub['result']) => counted.filter((g) => g.result === result).length;
  const solvedIds = union(a.puzzleStats.solvedIds, b.puzzleStats.solvedIds);
  const lastDaily = (p: PlayerProfile) => p.puzzleStats.lastSolvedDailyDate ?? '';
  const recentPuzzler = lastDaily(b) > lastDaily(a) ? b : a;
  const rivals = best(
    Object.fromEntries(a.rivals.map((r) => [r.id, r])),
    Object.fromEntries(b.rivals.map((r) => [r.id, r])),
    (r) => r.gamesPlayed,
  );
  return {
    device: base.device,
    savedAt: Math.max(base.savedAt, other.savedAt),
    games: [...base.games, ...extra].sort((x, y) => (x.at < y.at ? 1 : -1)).slice(0, HISTORY_LIMIT),
    profile: {
      ...a,
      displayName: a.displayName === 'You' ? b.displayName : a.displayName,
      elo: Math.max(200, a.elo + eloShift),
      eloHistory: eloShift
        ? [...a.eloHistory.slice(-29), { dateIso: new Date().toISOString(), elo: Math.max(200, a.elo + eloShift) }]
        : a.eloHistory,
      unlockedBadges: union(a.unlockedBadges, b.unlockedBadges),
      unlockedProfileBorders: union(a.unlockedProfileBorders, b.unlockedProfileBorders),
      gamesPlayed: a.gamesPlayed + counted.length,
      levelChosen: Boolean(a.levelChosen || b.levelChosen),
      wins: a.wins + tally('win'),
      draws: a.draws + tally('draw'),
      losses: a.losses + tally('loss'),
      puzzleStats: {
        currentStreak: Math.max(
          recentPuzzler.puzzleStats.currentStreak,
          lastDaily(a) === lastDaily(b) ? Math.max(a.puzzleStats.currentStreak, b.puzzleStats.currentStreak) : 0,
        ),
        bestStreak: Math.max(a.puzzleStats.bestStreak, b.puzzleStats.bestStreak),
        lastSolvedDailyDate: recentPuzzler.puzzleStats.lastSolvedDailyDate,
        solvedIds,
        totalSolved: Math.max(a.puzzleStats.totalSolved, b.puzzleStats.totalSolved, solvedIds.length),
        // Another phone may still run a version without these
        ...((b.puzzleStats.rated ?? 0) > (a.puzzleStats.rated ?? 0)
          ? { rating: b.puzzleStats.rating, rated: b.puzzleStats.rated }
          : { rating: a.puzzleStats.rating ?? START_PUZZLE_RATING, rated: a.puzzleStats.rated ?? 0 }),
        missedIds: mergeMissed(base, other),
        restDay: recentPuzzler.puzzleStats.restDay ?? null,
        rushBest: {
          three: Math.max(a.puzzleStats.rushBest?.three ?? 0, b.puzzleStats.rushBest?.three ?? 0),
          five: Math.max(a.puzzleStats.rushBest?.five ?? 0, b.puzzleStats.rushBest?.five ?? 0),
          survival: Math.max(a.puzzleStats.rushBest?.survival ?? 0, b.puzzleStats.rushBest?.survival ?? 0),
        },
      },
      board: mergeStandings(normalizeStanding(a.board), normalizeStanding(b.board)),
      visionBest: Math.max(a.visionBest ?? 0, b.visionBest ?? 0),
      towerProgress: {
        highestUnlockedFloor: Math.max(a.towerProgress.highestUnlockedFloor, b.towerProgress.highestUnlockedFloor),
        clearedFloors: union(a.towerProgress.clearedFloors, b.towerProgress.clearedFloors),
        trialClearedFloors: union(a.towerProgress.trialClearedFloors, b.towerProgress.trialClearedFloors),
        unlockedFinishes: union(a.towerProgress.unlockedFinishes, b.towerProgress.unlockedFinishes),
        campaignCompleted: a.towerProgress.campaignCompleted || b.towerProgress.campaignCompleted,
      },
      rivals: Object.values(rivals),
      dojoProgress: best(a.dojoProgress, b.dojoProgress, (r) => r.stars * 1000 - r.bestMoves),
      grimoireProgress: best(a.grimoireProgress, b.grimoireProgress, (r) => Number(r.learned) + Number(r.mastered) * 2 + Number(Boolean(r.flawless)) * 4),
      grandPrixTrophies: Math.max(a.grandPrixTrophies, b.grandPrixTrophies),
      practicedMistakes: union(a.practicedMistakes, b.practicedMistakes),
      reviewPlan: mergePlans(a.reviewPlan, b.reviewPlan),
      today: mergeToday(a.today, b.today),
      rulesRead: Boolean(a.rulesRead || b.rulesRead),
    },
  };
}

/**
 * Combines what several phones saved. The one with the most games leads, and games it has not seen
 * are added to its rating and totals, so the order of syncing does not matter. Settings stay
 * as they are on this phone. When a phone `joining` had its own rating, the leading one is kept.
 */
export function mergeSaves(mine: PhoneSave, others: PhoneSave[], joining = false): PhoneSave {
  const byLead = [mine, ...others].sort(
    (a, b) => b.profile.gamesPlayed - a.profile.gamesPlayed || b.savedAt - a.savedAt || (a.device < b.device ? -1 : 1),
  );
  const merged = byLead.slice(1).reduce((lead, next) => mergeTwo(lead, next, joining), byLead[0]);
  return {
    ...merged,
    device: mine.device,
    profile: { ...merged.profile, preferences: mine.profile.preferences, profileBorder: mine.profile.profileBorder },
  };
}
