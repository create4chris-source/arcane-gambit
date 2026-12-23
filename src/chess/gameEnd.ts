import type { Chess, Color } from 'chess.js';
import { isHumanBot, isMatchBot } from './bots';
import { recordGrandPrixRound } from './grandPrix';
import { calculateNewElo } from './review';
import { noteToday } from './todayRecord';
import { recordTowerVictory } from './tower';
import type { BotTier, MatchSummary, PlayerProfile } from './types';

type Result = MatchSummary['result'];

/** How the game on the board ended. `winner` is null for a draw, and also while nothing has been decided. */
export function readBoardEnd(chess: Chess): { winner: Color | null; reason: string } {
  if (chess.isCheckmate()) return { winner: chess.turn() === 'w' ? 'b' : 'w', reason: 'Checkmate' };
  if (chess.isStalemate()) return { winner: null, reason: 'Stalemate' };
  if (chess.isThreefoldRepetition()) return { winner: null, reason: 'The same position came up three times' };
  if (chess.isInsufficientMaterial()) return { winner: null, reason: 'Not enough pieces to win' };
  if (chess.isDraw()) return { winner: null, reason: '50 moves without a capture or pawn move' };
  return { winner: null, reason: 'Draw' };
}

export interface BotGame {
  mode: 'bot' | 'tower';
  bot: BotTier;
  result: Result;
  /** False after Rewind, suggestions or a start of one's own. */
  isRated: boolean;
  towerFloor: number;
  towerTrial: boolean;
  /** Round of the tournament this game belongs to. */
  round: number | null;
  /** The player left the game behind instead of ending it. */
  isAbandoned?: boolean;
}

/** What the end screen shows about a finished game against a bot. */
export type BotGameGains = Pick<
  MatchSummary,
  | 'eloBefore'
  | 'eloAfter'
  | 'eloDelta'
  | 'newlyUnlockedFloor'
  | 'newlyUnlockedFinish'
  | 'newlyUnlockedCampaignBadge'
  | 'newlyUnlockedProfileBorder'
  | 'grandPrixRound'
  | 'grandPrixRank'
  | 'grandPrixWonTournament'
  | 'grandPrixTrophiesTotal'
>;

/** Same shape for games that change nothing. */
export const noGains = (profile: PlayerProfile): BotGameGains => ({
  eloBefore: profile.elo,
  eloAfter: profile.elo,
  eloDelta: 0,
  newlyUnlockedFloor: null,
  newlyUnlockedFinish: null,
  newlyUnlockedCampaignBadge: false,
  newlyUnlockedProfileBorder: null,
  grandPrixRound: null,
  grandPrixRank: null,
  grandPrixWonTournament: false,
  grandPrixTrophiesTotal: profile.grandPrixTrophies,
});

/** Books a finished game against a bot: rating, record, beaten bots, Tower and tournament. */
export function settleBotGame(profile: PlayerProfile, game: BotGame): { profile: PlayerProfile; gains: BotGameGains } {
  const { bot, result } = game;
  const gains = noGains(profile);
  const next: PlayerProfile = { ...(game.isAbandoned ? profile : noteToday(profile, 'games')) };

  if (game.isRated) {
    const { newElo, delta } = calculateNewElo(profile.elo, bot.elo, result, profile.gamesPlayed);
    gains.eloAfter = newElo;
    gains.eloDelta = delta;
  }
  next.elo = gains.eloAfter;
  next.eloHistory = [...profile.eloHistory.slice(-29), { dateIso: new Date().toISOString(), elo: next.elo }];
  next.gamesPlayed = profile.gamesPlayed + 1;
  next.wins = profile.wins + (result === 'win' ? 1 : 0);
  next.draws = profile.draws + (result === 'draw' ? 1 : 0);
  next.losses = profile.losses + (result === 'loss' ? 1 : 0);

  if (result === 'win' && !isMatchBot(bot.id) && !isHumanBot(bot.id) && !profile.unlockedBadges.includes(bot.id)) {
    next.unlockedBadges = [...profile.unlockedBadges, bot.id];
  }

  if (game.mode === 'tower' && result === 'win') {
    const won = recordTowerVictory(profile.towerProgress, game.towerFloor, game.towerTrial, {
      unlockedBadges: next.unlockedBadges,
      unlockedProfileBorders: profile.unlockedProfileBorders,
      profileBorder: profile.profileBorder,
    });
    next.towerProgress = won.nextProgress;
    next.unlockedBadges = won.nextUnlockedBadges;
    next.unlockedProfileBorders = won.nextUnlockedProfileBorders;
    next.profileBorder = won.nextProfileBorder;
    gains.newlyUnlockedFloor = won.newlyUnlockedFloor;
    gains.newlyUnlockedFinish = won.newlyUnlockedFinish;
    gains.newlyUnlockedCampaignBadge = won.newlyUnlockedCampaignBadge;
    gains.newlyUnlockedProfileBorder = won.newlyUnlockedProfileBorder;
  }

  if (game.mode === 'bot' && game.round !== null && profile.grandPrix) {
    const played = recordGrandPrixRound(profile.grandPrix, game.round, result);
    next.grandPrix = played.nextState;
    if (played.newlyEarnedTrophy) next.grandPrixTrophies = profile.grandPrixTrophies + 1;
    gains.grandPrixRound = game.round;
    gains.grandPrixRank = played.playerRank;
    gains.grandPrixWonTournament = played.wonTournament;
    gains.grandPrixTrophiesTotal = next.grandPrixTrophies;
  }
  return { profile: next, gains };
}
