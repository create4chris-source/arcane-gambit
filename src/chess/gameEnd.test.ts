import assert from 'node:assert/strict';
import test from 'node:test';
import { Chess } from 'chess.js';
import { DEFAULT_PROFILE } from '../services/storage';
import { getBotById, matchBotId } from './bots';
import { readBoardEnd, settleBotGame, type BotGame } from './gameEnd';
import { createGrandPrixTournament } from './grandPrix';

const profile = { ...DEFAULT_PROFILE, elo: 1000, gamesPlayed: 20, wins: 9, draws: 1, losses: 10, eloHistory: [] };
const game = (patch: Partial<BotGame>): BotGame => ({
  mode: 'bot', bot: getBotById('tactician'), result: 'win', isRated: true, towerFloor: 1, towerTrial: false, round: null, ...patch,
});

test('the board says who won, or why it is a draw', () => {
  const end = (fen: string) => readBoardEnd(new Chess(fen));
  assert.deepEqual(end('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3'), { winner: 'b', reason: 'Checkmate' });
  assert.deepEqual(end('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'), { winner: null, reason: 'Stalemate' });
  assert.deepEqual(end('7k/8/6K1/8/8/8/8/8 b - - 0 1'), { winner: null, reason: 'Not enough pieces to win' });
  assert.equal(end('7k/8/6K1/8/8/8/R7/8 b - - 100 80').reason, '50 moves without a capture or pawn move');
});

test('a rated win raises the rating, counts, and marks the bot as beaten', () => {
  const { profile: next, gains } = settleBotGame(profile, game({}));
  assert.ok(gains.eloDelta > 0);
  assert.equal(next.elo, 1000 + gains.eloDelta);
  assert.deepEqual([next.gamesPlayed, next.wins, next.draws, next.losses], [21, 10, 1, 10]);
  assert.deepEqual(next.unlockedBadges, ['tactician']);
  assert.equal(next.eloHistory.at(-1)?.elo, next.elo);
  assert.equal(next.today.games, 1);
  assert.equal(profile.wins, 9, 'the old profile is left alone');
  assert.deepEqual(settleBotGame(profile, game({ bot: getBotById(matchBotId(900)) })).profile.unlockedBadges, []);
});

test('a game with help counts, but leaves the rating alone', () => {
  const { profile: next, gains } = settleBotGame(profile, game({ result: 'loss', isRated: false }));
  assert.equal(next.elo, 1000);
  assert.equal(gains.eloDelta, 0);
  assert.equal(next.losses, 11);
});

test('a game left behind is a loss, but not a game played today', () => {
  const { profile: next, gains } = settleBotGame(profile, game({ result: 'loss', isAbandoned: true }));
  assert.ok(gains.eloDelta < 0);
  assert.equal(next.losses, 11);
  assert.equal(next.today, profile.today);
});

test('the Tower opens its next floor, and only on a win', () => {
  const won = settleBotGame(profile, game({ mode: 'tower', bot: getBotById('novice') }));
  assert.equal(won.gains.newlyUnlockedFloor, 2);
  assert.equal(won.profile.towerProgress.highestUnlockedFloor, 2);
  const lost = settleBotGame(profile, game({ mode: 'tower', bot: getBotById('novice'), result: 'loss' }));
  assert.equal(lost.gains.newlyUnlockedFloor, null);
  assert.equal(lost.profile.towerProgress, profile.towerProgress);
});

test('a tournament round is booked once the game is over', () => {
  const entered = { ...profile, grandPrix: createGrandPrixTournament('Ada', 1000) };
  const { profile: next, gains } = settleBotGame(entered, game({ bot: getBotById('novice'), round: 1 }));
  assert.equal(gains.grandPrixRound, 1);
  assert.ok(gains.grandPrixRank! >= 1);
  assert.ok(next.grandPrix!.pairings.filter((p) => p.round === 1).every((p) => p.result !== null));
});
