import assert from 'node:assert/strict';
import test from 'node:test';
import { detectCriticalPosition } from './engine';
import {
  computeGrandPrixStandings,
  createGrandPrixTournament,
  getNextPlayerPairing,
  recordGrandPrixRound,
  simulateBotMatchByElo,
} from './grandPrix';

test('detectCriticalPosition flags a sharp single-move mate-in-1 cliff and identifies the key piece square', () => {
  // Back-rank checkmate in 1: White Rook on e1 delivers Re8#; every other move fails to mate immediately
  const fen = '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1';
  const hint = detectCriticalPosition(fen, 20);
  assert.equal(hint.isCritical, true);
  assert.ok(hint.winningMoveCount === 1 || hint.winningMoveCount === 2);
  assert.ok(hint.dropCp >= 150);
  assert.equal(hint.keyPieceSquare, 'e1');
});

test('detectCriticalPosition stays silent on the quiet starting position where many moves hold equality', () => {
  const startFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const hint = detectCriticalPosition(startFen);
  assert.equal(hint.isCritical, false);
  assert.equal(hint.keyPieceSquare, null);
});

test('detectCriticalPosition flags a unique free-Queen capture tactic', () => {
  // Black Queen sits undefended on d5 attacked by White Rook on d1 (White has balanced material otherwise)
  const fen = '4k3/ppp2ppp/8/3q4/8/8/PPP2PPP/3RR1K1 w - - 0 1';
  const hint = detectCriticalPosition(fen, 20);
  assert.equal(hint.isCritical, true);
  assert.equal(hint.keyPieceSquare, 'd1');
  assert.ok(hint.dropCp >= 150);
});

test('createGrandPrixTournament schedules a complete 6-wizard, 5-round Berger round-robin with 15 unique pairings', () => {
  const gp = createGrandPrixTournament('Merlin', 1420);
  assert.equal(gp.participants.length, 6);
  assert.equal(gp.pairings.length, 15);
  assert.equal(gp.currentRound, 1);
  assert.equal(gp.status, 'active');

  const seenPairs = new Set<string>();
  for (let r = 1; r <= 5; r++) {
    const roundGames = gp.pairings.filter((p) => p.round === r);
    assert.equal(roundGames.length, 3, `Round ${r} should have 3 games`);
    const roundPlayers = new Set<string>();
    for (const g of roundGames) {
      assert.notEqual(g.whiteId, g.blackId);
      roundPlayers.add(g.whiteId);
      roundPlayers.add(g.blackId);
      const pairKey = [g.whiteId, g.blackId].sort().join(':');
      assert.equal(seenPairs.has(pairKey), false, `Duplicate pairing ${pairKey}`);
      seenPairs.add(pairKey);
    }
    assert.equal(roundPlayers.size, 6, `All 6 wizards must play in round ${r}`);
  }
  assert.equal(seenPairs.size, 15);

  // Verify escalating Round 1..5 player opponents & alternating colors
  const firstMatch = getNextPlayerPairing(gp);
  assert.ok(firstMatch);
  assert.equal(firstMatch.round, 1);
  assert.equal(firstMatch.playerColor, 'w');
  assert.equal(firstMatch.opponent.id, 'novice');
});

test('simulateBotMatchByElo favors higher-rated wizard statistically over many trials', () => {
  let highWins = 0;
  let lowWins = 0;
  let draws = 0;
  let seed = 1337;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 400; i++) {
    const res = simulateBotMatchByElo(2150, 900, rng);
    if (res === '1-0') highWins++;
    else if (res === '0-1') lowWins++;
    else draws++;
  }

  assert.ok(highWins > 300, `Expected high Elo bot to dominate, got ${highWins}/400`);
  assert.ok(lowWins < 40, `Expected low Elo bot to win rarely, got ${lowWins}/400`);
  assert.ok(draws > 5, `Expected some realistic draws, got ${draws}/400`);
});

test('recordGrandPrixRound updates standings, Sonneborn-Berger tiebreak, and awards 1st-place Championship after 5 wins', () => {
  let gp = createGrandPrixTournament('Arcane Hero', 1500);
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  let lastOutcome = null as ReturnType<typeof recordGrandPrixRound> | null;
  for (let r = 1; r <= 5; r++) {
    const nextMatch = getNextPlayerPairing(gp);
    assert.ok(nextMatch);
    assert.equal(nextMatch.round, r);
    lastOutcome = recordGrandPrixRound(gp, r, 'win', rng);
    gp = lastOutcome.nextState;
    assert.equal(gp.lastRoundHighlights.length, 2, 'Each round simulates 2 bot-vs-bot matches');
  }

  assert.ok(lastOutcome);
  assert.equal(gp.status, 'completed');
  assert.equal(gp.winnerId, 'player');
  assert.equal(lastOutcome.playerRank, 1);
  assert.equal(lastOutcome.wonTournament, true);
  assert.equal(lastOutcome.newlyEarnedTrophy, true);

  const standings = computeGrandPrixStandings(gp);
  assert.equal(standings[0].participant.id, 'player');
  assert.equal(standings[0].points, 5);
  assert.equal(standings[0].played, 5);
  assert.ok(standings[0].tiebreak > 0, 'Sonneborn-Berger tiebreak must be positive after 5 wins');

  // Verify total points across all 6 players equals 15 (1 point distributed per game x 15 games)
  const totalPoints = standings.reduce((sum, row) => sum + row.points, 0);
  assert.equal(totalPoints, 15);
});
