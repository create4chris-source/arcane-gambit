import { EMPTY_STANDING } from '../services/leaderboard';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { BOT_TIERS, getBotById, lastBotGame, suggestBotId, type LastBotGame } from './bots';
import { SHOW_WEEKLY_LISTS } from '../audience';
import { sectionsFor, type HomeSegment, type HomeTab } from '../components/home/places';
import { asksForLevel, LEVEL_CHOICES, withLevel } from './level';
import { DEFAULT_PROFILE, DEFAULT_PUZZLE_STATS } from '../services/storage';
import { computeWizardDna, isForwardAttackMove } from './dna';
import {
  computeDojoCoachGuide,
  computeRuleOfSquare,
  ENDGAME_DOJO_DRILLS,
  evaluateDojoState,
  getDojoDrillById,
  getTotalDojoStars,
  MAX_DOJO_STARS,
  normalizeDojoProgress,
  recordDojoCompletion,
} from './dojo';
import {
  clearTranspositionTable,
  computeZobristHash,
  evaluatePlayedMove,
  findBotMove,
  searchPosition,
} from './engine';
import { computeMaterialState } from './material';
import { detectTacticalMotif } from './motifs';
import { identifyOpening, isBookMoveInPosition, lookupBookMoves } from './openings';
import { CURATED_PUZZLES, isDailyTooHard } from './puzzles';
import { computeThreatRadar } from './radar';
import { calculateNewElo, computeReviewAnalytics, evalToWhitePercent, formatEvalLabel, gameAccuracy, SETTLING_GAMES } from './review';
import {
  buildWhatsAppDeepLink,
  buildWhatsAppShareText,
  buildWhatsAppTurnUrl,
  decodeWhatsAppMatchPayload,
  encodeWhatsAppMatchPayload,
  namesFromLink,
  winsText,
  extractCompactMovetext,
  getRivalAverageAccuracy,
  recordRivalryMatchResult,
  upsertRivalProfile,
} from './rivalry';
import {
  ARCHMAGE_PROFILE_BORDER_ID,
  CAMPAIGN_COMPLETION_BADGE_ID,
  computeFogOfWarVisibility,
  DEFAULT_TOWER_PROGRESS,
  formatClockMs,
  normalizeTowerProgress,
  recordTowerVictory,
  TOWER_FLOORS,
} from './tower';
import {
  buildLastMoveVisual,
  deriveCastlingRookSquares,
  deriveEnPassantCapturedSquare,
  getGameEndDelayMs,
  getSpecialMoveSfxKind,
} from './specialMoves';
import type { EvaluatedMove, MatchSummary, MoveClassification, PlayerProfile } from './types';

test('Opening book identifies Sicilian Najdorf and provides book moves', () => {
  const startFen = new Chess().fen();
  const rootBook = lookupBookMoves(startFen);
  assert.ok(rootBook.includes('e2e4'));
  assert.ok(rootBook.includes('d2d4'));
  assert.equal(isBookMoveInPosition(startFen, 'e2e4'), true);

  const cOpen = new Chess();
  cOpen.move('e4');
  assert.equal(identifyOpening(cOpen.fen(), ['e2e4']), "King's Pawn Game");
  cOpen.move('e5');
  assert.equal(identifyOpening(cOpen.fen(), ['e2e4', 'e7e5']), "King's Pawn Opening");

  const chess = new Chess();
  const seq = ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3', 'a7a6', 'f1e2', 'e7e5'];
  for (const uci of seq) {
    chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4) });
  }
  assert.equal(identifyOpening(chess.fen(), seq), 'Sicilian Defense: Najdorf');
});

test('Zobrist hash is deterministic and sensitive to side-to-move and board changes', () => {
  const c1 = new Chess();
  const c2 = new Chess();
  assert.equal(computeZobristHash(c1), computeZobristHash(c2));
  c2.move('e4');
  assert.notEqual(computeZobristHash(c1), computeZobristHash(c2));
});

test('Engine finds forced mate in 1 immediately', () => {
  clearTranspositionTable();
  // White Queen on h5, Bishop on c4, Scholar's mate on f7#
  const fen = 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
  const res = searchPosition(fen, 3, 500, true);
  assert.equal(res.bestUci, 'h5f7');
  assert.ok(res.mateIn !== null && res.mateIn > 0);
});

test('Engine captures free hanging Queen cleanly', () => {
  clearTranspositionTable();
  // Black Queen undefended on d5, White Rook on d1 can capture it
  const fen = '4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1';
  const res = searchPosition(fen, 3, 500, true);
  assert.equal(res.bestUci, 'd1d5');
  assert.ok(res.scoreWhiteCp > 400);
});

test('All 6 Wizard Bot Tiers produce legal moves from starting position', () => {
  assert.equal(BOT_TIERS.length, 6);
  const fen = new Chess().fen();
  for (const bot of BOT_TIERS) {
    const res = findBotMove(fen, bot.id);
    assert.ok(res.uci && res.uci.length >= 4, `Bot ${bot.id} failed to produce UCI`);
    const chess = new Chess(fen);
    const m = chess.move({ from: res.uci.slice(0, 2), to: res.uci.slice(2, 4) });
    assert.ok(m, `Bot ${bot.id} returned illegal move ${res.uci}`);
  }
  assert.equal(getBotById('archmage').elo >= 2500, true);
});

test('Move classifier detects Book moves and Blunders accurately', () => {
  clearTranspositionTable();
  // 1. e4 should be classified as Book
  const cBook = new Chess();
  const fenBeforeBook = cBook.fen();
  cBook.move('e4');
  const bookEval = evaluatePlayedMove(fenBeforeBook, 'e2e4', cBook.fen(), ['e2e4']);
  assert.equal(bookEval.classification, 'book');
  assert.ok(bookEval.explanation.length > 10);

  // Hanging the Queen on e5 to a pawn on d6 is a clear Blunder (??)
  const fenBlunder = '4k3/8/3p4/8/8/8/4Q3/4K3 w - - 0 1';
  const cBlunder = new Chess(fenBlunder);
  cBlunder.move({ from: 'e2', to: 'e5' });
  const blunderEval = evaluatePlayedMove(fenBlunder, 'e2e5', cBlunder.fen(), []);
  assert.equal(blunderEval.classification, 'blunder');
  assert.ok(blunderEval.cpLoss >= 261);
  assert.ok(blunderEval.bestMoveUci !== null);
});

test('Tactical Threat Radar flags hanging pieces and active checks', () => {
  // White Knight on e4 attacked by Black Rook on e8, undefended; White King on e1 not in check because knight blocks
  const fenHanging = '4r1k1/8/8/8/4N3/8/8/4K3 w - - 0 1';
  const radar1 = computeThreatRadar(fenHanging);
  assert.ok(radar1.hangingSquares.includes('e4'));
  assert.equal(radar1.checkedKingSquare, null);

  // Direct check on White King on e1 by Black Rook on e8
  const fenCheck = '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1';
  const radar2 = computeThreatRadar(fenCheck);
  assert.equal(radar2.checkedKingSquare, 'e1');
});

test('Post-Game Review analytics, Elo calculation, and Eval formatting work accurately', () => {
  const sampleMoves: EvaluatedMove[] = [
    {
      ply: 1, color: 'w', san: 'e4', uci: 'e2e4', from: 'e2', to: 'e4', piece: 'p',
      fenBefore: '', fenAfter: '', classification: 'book', evalBeforeCp: 20, evalAfterCp: 25,
      cpLoss: 0, accuracy: 100, bestMoveUci: 'e2e4', bestMoveSan: 'e4', explanation: 'Book',
      isCheck: false, isCheckmate: false, isCastle: false,
    },
    {
      ply: 2, color: 'b', san: 'f6', uci: 'f7f6', from: 'f7', to: 'f6', piece: 'p',
      fenBefore: '', fenAfter: '', classification: 'blunder', evalBeforeCp: 25, evalAfterCp: 380,
      cpLoss: 355, accuracy: 24, bestMoveUci: 'e7e5', bestMoveSan: 'e5', explanation: 'Weakens king',
      isCheck: false, isCheckmate: false, isCastle: false,
    },
  ];
  const analytics = computeReviewAnalytics(sampleMoves);
  assert.equal(analytics.whiteAccuracy, 100);
  assert.equal(analytics.blackAccuracy, gameAccuracy(24));
  assert.equal(analytics.whiteCounts.book, 1);
  assert.equal(analytics.blackCounts.blunder, 1);
  assert.equal(analytics.turningPoints.length, 1);

  const eloWin = calculateNewElo(1000, 1350, 'win');
  assert.ok(eloWin.delta > 20);
  assert.equal(formatEvalLabel(240, null), '+2.4');
  assert.equal(formatEvalLabel(0, 3), '+M3');
  assert.equal(evalToWhitePercent(0, 2), 100);
  assert.equal(evalToWhitePercent(0, -2), 0);
});

test('computeMaterialState tracks captured silhouettes, material advantage, and promotions safely', () => {
  const start = computeMaterialState(new Chess().fen());
  assert.equal(start.advantage, 0);
  assert.deepEqual(start.capturedByWhite, []);
  assert.deepEqual(start.capturedByBlack, []);

  // Black is missing Queen and 1 Rook (White up +14)
  const whiteAhead = computeMaterialState('1nb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  assert.equal(whiteAhead.advantage, 14);
  assert.deepEqual(whiteAhead.capturedByWhite, ['q', 'r']);
  assert.deepEqual(whiteAhead.capturedByBlack, []);

  // White promoted a pawn into a second Queen; capturedByBlack should never underflow or show a Queen
  const promoted = computeMaterialState('4k3/8/8/8/8/8/8/3QQK2 w - - 0 1');
  assert.equal(promoted.whiteScore, 18);
  assert.equal(promoted.blackScore, 0);
  assert.equal(promoted.advantage, 18);
  assert.ok(!promoted.capturedByBlack.includes('q'));
});

test("Wizard's Tower unlocks floors sequentially, tracks trials, and grants all 6 3D finishes", () => {
  assert.equal(TOWER_FLOORS.length, 6);
  let progress = normalizeTowerProgress(DEFAULT_TOWER_PROGRESS);
  assert.equal(progress.highestUnlockedFloor, 1);
  assert.deepEqual(progress.unlockedFinishes, ['theme_default']);

  // Beat Floor 1 -> unlocks Floor 2 & Weathered Marble
  const f1 = recordTowerVictory(progress, 1, false);
  assert.equal(f1.newlyUnlockedFloor, 2);
  assert.equal(f1.newlyUnlockedFinish, 'weathered_marble');
  progress = f1.nextProgress;
  assert.equal(progress.highestUnlockedFloor, 2);
  assert.ok(progress.unlockedFinishes.includes('weathered_marble'));

  // Beat Floor 2 with Blitz Torch Trial -> unlocks Floor 3, Molten Obsidian, and marks Floor 2 trial cleared
  const f2 = recordTowerVictory(progress, 2, true);
  assert.equal(f2.newlyUnlockedFloor, 3);
  assert.equal(f2.newlyUnlockedFinish, 'molten_obsidian');
  assert.ok(f2.nextProgress.trialClearedFloors.includes(2));
  progress = f2.nextProgress;

  // Climb through Floors 3..5: campaign badge & Archmage border must NOT be granted yet
  const f3 = recordTowerVictory(progress, 3, true);
  assert.equal(f3.newlyUnlockedCampaignBadge, false);
  assert.equal(f3.newlyUnlockedProfileBorder, null);
  assert.equal(f3.nextProgress.campaignCompleted, false);
  progress = f3.nextProgress;

  const f4 = recordTowerVictory(progress, 4, true);
  assert.equal(f4.newlyUnlockedCampaignBadge, false);
  assert.equal(f4.newlyUnlockedProfileBorder, null);
  progress = f4.nextProgress;

  const f5 = recordTowerVictory(progress, 5, true, {
    unlockedBadges: ['novice', 'tactician'],
    unlockedProfileBorders: ['default'],
    profileBorder: 'default',
  });
  assert.equal(f5.newlyUnlockedCampaignBadge, false);
  assert.equal(f5.newlyUnlockedProfileBorder, null);
  assert.equal(f5.nextProgress.campaignCompleted, false);
  assert.equal(f5.nextProfileBorder, 'default');
  progress = f5.nextProgress;

  // Conquering Floor 6 grants one-time Campaign Completion badge & auto-equips exclusive Archmage border
  const f6 = recordTowerVictory(progress, 6, true, {
    unlockedBadges: ['novice', 'tactician'],
    unlockedProfileBorders: ['default'],
    profileBorder: 'default',
  });
  assert.equal(f6.newlyUnlockedFloor, null); // capped at Floor 6
  assert.equal(f6.newlyUnlockedFinish, 'sovereign_gold');
  assert.equal(f6.nextProgress.highestUnlockedFloor, 6);
  assert.equal(f6.nextProgress.unlockedFinishes.length, 7); // theme_default + 6 collectibles
  assert.equal(f6.nextProgress.campaignCompleted, true);
  assert.equal(f6.newlyUnlockedCampaignBadge, true);
  assert.equal(f6.newlyUnlockedProfileBorder, ARCHMAGE_PROFILE_BORDER_ID);
  assert.ok(f6.nextUnlockedBadges.includes(CAMPAIGN_COMPLETION_BADGE_ID));
  assert.ok(f6.nextUnlockedProfileBorders.includes(ARCHMAGE_PROFILE_BORDER_ID));
  assert.equal(f6.nextProfileBorder, ARCHMAGE_PROFILE_BORDER_ID);

  // Repeat Floor 6 victory is strictly one-time / idempotent and preserves a user-chosen border
  const f6Repeat = recordTowerVictory(f6.nextProgress, 6, true, {
    unlockedBadges: f6.nextUnlockedBadges,
    unlockedProfileBorders: f6.nextUnlockedProfileBorders,
    profileBorder: 'default',
  });
  assert.equal(f6Repeat.newlyUnlockedFinish, null);
  assert.equal(f6Repeat.newlyUnlockedCampaignBadge, false);
  assert.equal(f6Repeat.newlyUnlockedProfileBorder, null);
  assert.equal(
    f6Repeat.nextUnlockedBadges.filter((id) => id === CAMPAIGN_COMPLETION_BADGE_ID).length,
    1,
  );
  assert.equal(
    f6Repeat.nextUnlockedProfileBorders.filter((id) => id === ARCHMAGE_PROFILE_BORDER_ID).length,
    1,
  );
  assert.equal(f6Repeat.nextProfileBorder, 'default');
});

test('Floor 5 Fog of War shrouds unseen enemy pieces and reveals pieces along friendly sight rays', () => {
  // Starting position: White sees ranks 1-4; all Black pieces on ranks 7-8 are shrouded
  const startFog = computeFogOfWarVisibility(new Chess().fen(), 'w');
  assert.ok(startFog.visibleSquares.has('e2'));
  assert.ok(startFog.visibleSquares.has('e4'));
  assert.ok(startFog.visibleSquares.has('f3'));
  assert.ok(!startFog.visibleSquares.has('e8'));
  assert.equal(startFog.shroudedEnemySquares.length, 16);

  // White Rook on d1 sees d5 enemy Queen, but is blocked from seeing d8 enemy Rook behind it
  const rayFen = '3rk3/8/8/3q4/8/8/8/3RK3 w - - 0 1';
  const rayFog = computeFogOfWarVisibility(rayFen, 'w');
  assert.ok(rayFog.visibleSquares.has('d5'));
  assert.ok(!rayFog.shroudedEnemySquares.includes('d5'));
  assert.ok(!rayFog.visibleSquares.has('d8'));
  assert.ok(rayFog.shroudedEnemySquares.includes('d8'));

  // Clock formatter
  assert.equal(formatClockMs(45_000), '0:45');
  assert.equal(formatClockMs(180_000), '3:00');
  assert.equal(formatClockMs(9_100), '0:10');
  assert.equal(formatClockMs(0), '0:00');
});

test('WhatsApp Rivalry URL hash codec round-trips compact PGN, names, theme, timestamp, and rejects invalid links', () => {
  const chess = new Chess();
  chess.move('e4');
  chess.move('c5');
  chess.move('Nf3');
  const compactPgn = extractCompactMovetext(chess);
  assert.equal(compactPgn, '1. e4 c5 2. Nf3');

  const payload = {
    v: 1 as const,
    id: 'wr_test_01',
    pgn: compactPgn,
    w: 'Alex',
    b: 'Sam',
    t: 'ice' as const,
    ts: 1732615200000,
    lc: 'brilliant' as const,
  };

  const url = buildWhatsAppTurnUrl('https://arcanegambit.app/play?foo=bar', payload);
  assert.ok(url.startsWith('https://arcanegambit.app/play#match='));

  const hashPart = url.slice(url.indexOf('#'));
  const decoded = decodeWhatsAppMatchPayload(hashPart);
  assert.ok(decoded);
  assert.equal(decoded.id, 'wr_test_01');
  assert.equal(decoded.pgn, '1. e4 c5 2. Nf3');
  assert.equal(decoded.w, 'Alex');
  assert.equal(decoded.b, 'Sam');
  assert.equal(decoded.t, 'ice');
  assert.equal(decoded.ts, 1732615200000);
  assert.equal(decoded.lc, 'brilliant');

  // Share message & wa.me fallback link
  const shareText = buildWhatsAppShareText({
    senderName: 'Alex',
    receiverName: 'Sam',
    lastMoveSan: 'Nf3',
    moveNumber: 2,
    classification: 'brilliant',
    url,
  });
  assert.ok(shareText.includes('Alex played 2. Nf3 (Brilliant !!)'));
  assert.ok(shareText.includes(url));
  const waLink = buildWhatsAppDeepLink(shareText);
  assert.ok(waLink.startsWith('https://wa.me/?text='));

  // Rejects illegal PGN moves or corrupted tokens safely
  const badToken = encodeWhatsAppMatchPayload({
    ...payload,
    pgn: '1. e4 e5',
  });
  assert.ok(decodeWhatsAppMatchPayload(badToken));
  assert.equal(decodeWhatsAppMatchPayload('#match=not_valid_base64!!!'), null);
  const illegalPgnToken = Buffer.from(
    JSON.stringify({ v: 1, id: 'bad', pgn: '1. Ke9', w: 'A', b: 'B', t: 'gothic', ts: 123 }),
  )
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  assert.equal(decodeWhatsAppMatchPayload(`#match=${illegalPgnToken}`), null);
});

test('a turn link never calls anyone "You" on the other phone', () => {
  const sent = (w: string, b: string) =>
    decodeWhatsAppMatchPayload(encodeWhatsAppMatchPayload({ v: 1, id: 'x', pgn: '1. e4', w, b, t: 'gothic', ts: 1 }))!;
  assert.deepEqual(namesFromLink(sent('You', 'Friend'), 'b', 'You'), { w: 'Friend', b: 'You' });
  assert.deepEqual(namesFromLink(sent('Ada', 'Friend'), 'b', 'Bola'), { w: 'Ada', b: 'Bola' });
  assert.deepEqual(namesFromLink(sent('You', 'Bola'), 'b', 'You'), { w: 'Friend', b: 'Bola' });
  // An older version of the app still puts "You" in the link
  assert.deepEqual(namesFromLink({ w: 'You', b: 'Friend' }, 'b', 'You'), { w: 'Friend', b: 'You' });
  const text = buildWhatsAppShareText({ senderName: 'You', receiverName: 'Friend', lastMoveSan: 'e4', moveNumber: 1, url: 'u' });
  assert.equal(text, 'Arcane Gambit Chess: Your friend played 1. e4. Your move:\nu');
  assert.equal(winsText('You'), 'You win');
});

test('Local Head-to-Head Rivalry tracker records Wins, Losses, Draws, Average Accuracy %, and Brilliant Moves', () => {
  const { rivals: seeded, rival } = upsertRivalProfile([], 'Sam');
  assert.ok(rival);
  assert.equal(seeded.length, 1);
  assert.equal(getRivalAverageAccuracy(rival), 0);

  // Match 1: Win, 88.0% accuracy, 2 brilliant moves (case-insensitive name merge)
  let updated = recordRivalryMatchResult(seeded, {
    rivalName: 'sam ',
    outcome: 'win',
    playerAccuracy: 88,
    brilliantMoves: 2,
  });
  assert.equal(updated.length, 1);
  assert.equal(updated[0].wins, 1);
  assert.equal(updated[0].losses, 0);
  assert.equal(updated[0].draws, 0);
  assert.equal(updated[0].gamesPlayed, 1);
  assert.equal(getRivalAverageAccuracy(updated[0]), 88);
  assert.equal(updated[0].brilliantMoves, 2);

  // Match 2: Draw, 76.0% accuracy, 1 brilliant move -> avg 82.0%, total 3 brilliant moves
  updated = recordRivalryMatchResult(updated, {
    rivalName: 'Sam',
    outcome: 'draw',
    playerAccuracy: 76,
    brilliantMoves: 1,
  });
  assert.equal(updated[0].wins, 1);
  assert.equal(updated[0].draws, 1);
  assert.equal(updated[0].gamesPlayed, 2);
  assert.equal(getRivalAverageAccuracy(updated[0]), 82);
  assert.equal(updated[0].brilliantMoves, 3);

  // Match 3: Loss, 64.0% accuracy, 0 brilliant moves -> avg 76.0%
  updated = recordRivalryMatchResult(updated, {
    rivalName: 'Sam',
    outcome: 'loss',
    playerAccuracy: 64,
    brilliantMoves: 0,
  });
  assert.equal(updated[0].losses, 1);
  assert.equal(updated[0].gamesPlayed, 3);
  assert.equal(getRivalAverageAccuracy(updated[0]), 76);
  assert.equal(updated[0].brilliantMoves, 3);
});

test('Special move visual & audio helpers handle Castling, Promotion, En Passant, Checkmate, and Stalemate', () => {
  // 1. Castling (Kingside & Queenside rook derivation)
  const castleChess = new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  const wkCastle = castleChess.move('O-O');
  assert.ok(wkCastle);
  const wkVis = buildLastMoveVisual(castleChess, wkCastle, 1);
  assert.equal(wkVis.isCastle, true);
  assert.equal(wkVis.castleRookFrom, 'h1');
  assert.equal(wkVis.castleRookTo, 'f1');
  assert.equal(getSpecialMoveSfxKind(wkVis), 'castle');

  const bqCastle = castleChess.move('O-O-O');
  assert.ok(bqCastle);
  const bqVis = buildLastMoveVisual(castleChess, bqCastle, 2);
  assert.equal(bqVis.isCastle, true);
  assert.equal(bqVis.castleRookFrom, 'a8');
  assert.equal(bqVis.castleRookTo, 'd8');
  assert.deepEqual(deriveCastlingRookSquares('e1', 'c1', 'w'), { rookFrom: 'a1', rookTo: 'd1' });

  // 2. Pawn Promotion ("Ascension")
  const promoChess = new Chess('7k/4P3/8/8/8/8/8/4K3 w - - 0 1');
  const promoMove = promoChess.move({ from: 'e7', to: 'e8', promotion: 'q' });
  assert.ok(promoMove);
  const promoVis = buildLastMoveVisual(promoChess, promoMove, 3);
  assert.equal(promoVis.promotion, 'q');
  assert.equal(getSpecialMoveSfxKind(promoVis), 'promotion');

  // 3. En Passant ("Phantom Strike")
  const epChess = new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
  const epMove = epChess.move({ from: 'e5', to: 'd6' });
  assert.ok(epMove);
  const epVis = buildLastMoveVisual(epChess, epMove, 4);
  assert.equal(epVis.isEnPassant, true);
  assert.equal(epVis.enPassantCapturedSquare, 'd5');
  assert.equal(deriveEnPassantCapturedSquare('e5', 'd6'), 'd5');
  assert.equal(getSpecialMoveSfxKind(epVis), 'en_passant');

  // 4. Checkmate Finisher (0.35x slow-mo review delay + SFX priority)
  const preMate = new Chess();
  preMate.move('f3');
  preMate.move('e5');
  preMate.move('g4');
  const mateMove = preMate.move('Qh4#');
  assert.ok(mateMove);
  assert.equal(preMate.isCheckmate(), true);
  const mateVis = buildLastMoveVisual(preMate, mateMove, 5);
  assert.equal(mateVis.isCheckmate, true);
  assert.equal(mateVis.defeatedKingSquare, 'e1');
  assert.equal(getSpecialMoveSfxKind(mateVis), 'checkmate');
  assert.ok(getGameEndDelayMs(true, false, false) >= 1400);
  assert.ok(getGameEndDelayMs(true, false, true) < getGameEndDelayMs(true, false, false));

  // 5. Stalemate & Draw ("Twilight Mist")
  const exactStale = new Chess('7k/5Q2/5K2/8/8/8/8/8 w - - 0 1');
  const staleTrigger = exactStale.move('Qg6');
  assert.ok(staleTrigger);
  assert.equal(exactStale.isStalemate(), true);
  assert.equal(exactStale.isDraw(), true);
  const drawVis = buildLastMoveVisual(exactStale, staleTrigger, 6);
  assert.equal(drawVis.isDraw, true);
  assert.equal(drawVis.isCheckmate, false);
  assert.equal(getSpecialMoveSfxKind(drawVis), 'draw');
  assert.ok(getGameEndDelayMs(false, true, false) > 600);
});

function makeTestProfile(): PlayerProfile {
  return {
    displayName: 'Test Wizard',
    visionBest: 0,
    board: EMPTY_STANDING,
    elo: 1320,
    eloHistory: [],
    unlockedBadges: [],
    profileBorder: 'default',
    unlockedProfileBorders: ['default'],
    gamesPlayed: 2,
    wins: 1,
    draws: 0,
    losses: 1,
    preferences: {
      theme: 'gothic',
      pieceFinish: 'theme_default',
    boardColor: 'theme',
    moveSuggestions: false,
      viewMode: '3d',
      muted: false,
      showEvalBar: true,
      threatRadar: true,
      autoFlipPassAndPlay: false,
      facePlayers: false,
      trainingMode: false,
      instantPremoves: true,
      touchMoveIronman: false,
      guidedPlayMode: 'off',
      timeControl: 'none',
      liveTimeControl: '10+0',
      vibration: true,
      safetyCheck: true,
    confirmMoves: false,
    autoQueen: false,
    },
    puzzleStats: {
      currentStreak: 0,
      bestStreak: 0,
      lastSolvedDailyDate: null,
      solvedIds: [],
      totalSolved: 0,
      rating: 900,
      rated: 0,
      rushBest: { three: 0, five: 0, survival: 0 },
      missedIds: [],
      restDay: null,
    },
    towerProgress: { ...DEFAULT_TOWER_PROGRESS },
    rivals: [],
    dojoProgress: {},
    grimoireProgress: {},
    grandPrix: null,
    grandPrixTrophies: 0,
    practicedMistakes: [],
    reviewPlan: {},
    today: { date: '', mistakes: 0, puzzles: 0, lessons: 0, games: 0 },
    rulesRead: false,
  };
}

function makeEvalMove(
  ply: number,
  overrides: Partial<EvaluatedMove> & { classification?: MoveClassification } = {},
): EvaluatedMove {
  return {
    ply,
    color: ply % 2 === 1 ? 'w' : 'b',
    san: 'Nf3',
    uci: 'g1f3',
    from: 'g1',
    to: 'f3',
    piece: 'n',
    fenBefore: '',
    fenAfter: '',
    classification: 'good',
    evalBeforeCp: 0,
    evalAfterCp: 0,
    mateIn: null,
    cpLoss: 15,
    accuracy: 80,
    bestMoveUci: null,
    bestMoveSan: null,
    explanation: '',
    openingName: null,
    isCheck: false,
    isCheckmate: false,
    isCastle: false,
    ...overrides,
  };
}

function makeTestMatch(moves: EvaluatedMove[], playerColor: 'w' | 'b' = 'w'): MatchSummary {
  return {
    id: `m-${Math.random().toString(36).slice(2)}`,
    dateIso: new Date().toISOString(),
    mode: 'bot',
    botId: 'scholar',
    botName: 'Seraphina Veil',
    botElo: 1350,
    playerColor,
    result: 'win',
    resultReason: 'Checkmate',
    pgn: '',
    whiteAccuracy: 82,
    blackAccuracy: 74,
    eloBefore: 1300,
    eloAfter: 1320,
    eloDelta: 20,
    totalPlies: moves.length,
    openingName: 'Italian Game',
    moves,
  };
}

test('Wizard DNA computes empty provisional profile cleanly', () => {
  const report = computeWizardDna(makeTestProfile(), []);
  assert.equal(report.hasData, false);
  assert.equal(report.isProvisional, true);
  assert.equal(report.archetype.id, 'uncharted_initiate');
  assert.equal(report.axes.length, 5);
  assert.equal(report.prescription.action.type, 'puzzle');
  assert.ok(CURATED_PUZZLES.some((p) => p.id === (report.prescription.action as { puzzleId: string }).puzzleId));
});

test('Wizard DNA calculates 5 axes accurately and maps dominant archetype + weakness drill', () => {
  assert.equal(isForwardAttackMove(makeEvalMove(5, { color: 'w', from: 'd4', to: 'd5', piece: 'p' })), true);
  assert.equal(isForwardAttackMove(makeEvalMove(6, { color: 'b', from: 'd5', to: 'd4', piece: 'p' })), true);
  assert.equal(isForwardAttackMove(makeEvalMove(5, { color: 'w', from: 'e1', to: 'e2', piece: 'k' })), false);

  // Build a match where White plays ultra-sharp aggressive checks/captures, strong tactics,
  // but struggles in late moves past move 30 (Endgame)
  const moves: EvaluatedMove[] = [
    // Opening moves (moves 1..10 => plies 1,3,5,7)
    makeEvalMove(1, { accuracy: 92, classification: 'best', from: 'e2', to: 'e4', piece: 'p' }),
    makeEvalMove(2, { color: 'b', accuracy: 50, classification: 'blunder' }), // opponent move (ignored!)
    makeEvalMove(3, { accuracy: 90, classification: 'great', from: 'd4', to: 'd5', piece: 'p', captured: 'p' }),
    makeEvalMove(5, { accuracy: 95, classification: 'brilliant', from: 'd1', to: 'h5', piece: 'q', isCheck: true }),
    makeEvalMove(7, { accuracy: 88, classification: 'best', from: 'h5', to: 'f7', piece: 'q', captured: 'p', isCheck: true }),
    // Middlegame (move 15 => ply 29)
    makeEvalMove(29, { accuracy: 86, classification: 'great', from: 'c4', to: 'f7', piece: 'b', captured: 'n', isCheck: true }),
    // Endgame past move 30 (moves 31, 32, 33 => plies 61, 63, 65) with weak accuracy & 1 blunder
    makeEvalMove(61, { accuracy: 40, classification: 'mistake', from: 'e1', to: 'f1', piece: 'k' }),
    makeEvalMove(63, { accuracy: 25, classification: 'blunder', from: 'f1', to: 'g1', piece: 'k' }),
    makeEvalMove(65, { accuracy: 45, classification: 'inaccuracy', from: 'g1', to: 'h1', piece: 'k' }),
  ];

  const report = computeWizardDna(makeTestProfile(), [makeTestMatch(moves, 'w')]);
  assert.equal(report.hasData, true);
  assert.equal(report.matchesAnalyzed, 1);
  assert.equal(report.playerMovesAnalyzed, 8); // Opponent's ply 2 excluded
  assert.equal(report.brilliantCount, 1);
  assert.equal(report.blunderCount, 1);

  const byId = Object.fromEntries(report.axes.map((a) => [a.id, a]));
  assert.equal(byId.opening.score, gameAccuracy((92 + 90 + 95 + 88) / 4));
  assert.equal(byId.tactics.score, Math.round((5 / 8) * 100)); // 63
  assert.equal(byId.endgame.score, gameAccuracy((40 + 25 + 45) / 3));
  assert.equal(byId.endgame.hasDirectSample, true);
  assert.equal(report.checkCount, 3);
  assert.equal(report.captureCount, 3);
  assert.equal(byId.aggression.score, 68);
  assert.equal(report.weakestAxis, 'endgame');
  assert.equal(report.prescription.weakestAxis, 'endgame');
  assert.equal(report.prescription.action.type, 'puzzle');
  assert.ok(
    CURATED_PUZZLES.some(
      (p) => p.id === (report.prescription.action as { puzzleId: string }).puzzleId,
    ),
  );
});

test('Wizard DNA assigns distinct archetypes based on dominant axis', () => {
  const profile = makeTestProfile();

  // Iron Fortress: spotless blunder resistance (0 blunders) while other axes stay modest
  const fortressMoves: EvaluatedMove[] = [
    makeEvalMove(1, { accuracy: 64, classification: 'good', from: 'd2', to: 'd3', piece: 'p' }),
    makeEvalMove(3, { accuracy: 66, classification: 'good', from: 'g1', to: 'f3', piece: 'n' }),
    makeEvalMove(25, { accuracy: 62, classification: 'good', from: 'e2', to: 'e3', piece: 'p' }),
    makeEvalMove(61, { accuracy: 60, classification: 'good', from: 'f1', to: 'e2', piece: 'b' }),
  ];
  const fortressReport = computeWizardDna(profile, [makeTestMatch(fortressMoves, 'w')]);
  assert.equal(fortressReport.strongestAxis, 'blunderResistance');
  assert.equal(fortressReport.archetype.title, 'The defender');

  // Endgame Reaper: dominant past-move-30 precision with weak early moves and a blunder
  const reaperMoves: EvaluatedMove[] = [
    makeEvalMove(1, { accuracy: 45, classification: 'blunder', from: 'a2', to: 'a3', piece: 'p' }),
    makeEvalMove(3, { accuracy: 50, classification: 'blunder', from: 'h2', to: 'h3', piece: 'p' }),
    makeEvalMove(61, { accuracy: 98, classification: 'excellent', from: 'e1', to: 'e2', piece: 'k' }),
    makeEvalMove(63, { accuracy: 99, classification: 'excellent', from: 'e2', to: 'd3', piece: 'k' }),
    makeEvalMove(65, { accuracy: 97, classification: 'excellent', from: 'd3', to: 'c4', piece: 'k' }),
  ];
  const reaperReport = computeWizardDna(profile, [makeTestMatch(reaperMoves, 'w')]);
  assert.equal(reaperReport.strongestAxis, 'endgame');
  assert.equal(reaperReport.archetype.title, 'The finisher');
});

test('Endgame Dojo has 22 valid FIDE drills with live Coach Overlay squares and tactical tips', () => {
  assert.equal(ENDGAME_DOJO_DRILLS.length, 22);
  assert.equal(MAX_DOJO_STARS, 66);

  for (const drill of ENDGAME_DOJO_DRILLS) {
    const chess = new Chess(drill.fen);
    assert.equal(chess.turn(), drill.playerColor, `${drill.id} turn matches playerColor`);
    assert.ok(!chess.isGameOver(), `${drill.id} starts active`);
    assert.ok(chess.moves().length > 0, `${drill.id} has legal moves`);

    const guide = computeDojoCoachGuide(drill, drill.fen, 0);
    assert.ok(guide.squares.length > 0, `${drill.id} illuminates Coach Overlay key squares`);
    assert.ok(guide.tip.trim().length > 20, `${drill.id} provides a clear tactical tip`);
  }
});

test('Rule of the Square detects enemy King outside vs inside including side-to-move tempo', () => {
  const raceDrill = getDojoDrillById('dojo-rule-of-square');

  // Starting FEN: White Pb4 vs Black Kg4, White to move -> square b4..f8 (files 1..5), Kg4 is OUTSIDE
  const startRos = computeRuleOfSquare(raceDrill.fen, 'w');
  assert.ok(startRos);
  assert.equal(startRos.pawnSquare, 'b4');
  assert.equal(startRos.queenSquare, 'b8');
  assert.equal(startRos.minFile, 1);
  assert.equal(startRos.maxFile, 5);
  assert.equal(startRos.minRank, 3);
  assert.equal(startRos.maxRank, 7);
  assert.equal(startRos.kingInside, false);

  // After 1. b5!, Black to move from g4 -> still OUTSIDE the shrunken square b5..e8
  const chess = new Chess(raceDrill.fen);
  chess.move('b5');
  const afterPush = computeRuleOfSquare(chess.fen(), 'w');
  assert.ok(afterPush);
  assert.equal(afterPush.minFile, 1);
  assert.equal(afterPush.maxFile, 4);
  assert.equal(afterPush.minRank, 4);
  assert.equal(afterPush.kingInside, false);

  // If White wastes a tempo (1. Kd2), Black is to move from g4 and CAN step inside the b4..f8 square
  const wasted = new Chess(raceDrill.fen);
  wasted.move('Kd2');
  const afterWaste = computeRuleOfSquare(wasted.fen(), 'w');
  assert.ok(afterWaste);
  assert.equal(afterWaste.kingInside, true);
});

test('Endgame Dojo star mastery, evaluation rules, and IndexedDB progress persistence', () => {
  const kqDrill = getDojoDrillById('dojo-kq-mate');
  // Deliver checkmate in 6 moves -> 3 Gold Stars
  const mateBoard = new Chess('7k/6Q1/5K2/8/8/8/8/8 b - - 0 1');
  const res3 = evaluateDojoState(kqDrill, mateBoard, 6);
  assert.equal(res3.status, 'won');
  assert.equal(res3.stars, 3);

  // Deliver checkmate in 11 moves -> 2 Gold Stars; 14 moves -> 1 Gold Star
  assert.equal(evaluateDojoState(kqDrill, mateBoard, 11).stars, 2);
  assert.equal(evaluateDojoState(kqDrill, mateBoard, 14).stars, 1);

  // Stalemate fails a winning drill
  const staleBoard = new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  assert.equal(evaluateDojoState(kqDrill, staleBoard, 5).status, 'failed');

  // Exceeding move limit fails the drill
  const activeBoard = new Chess(kqDrill.fen);
  assert.equal(evaluateDojoState(kqDrill, activeBoard, 14).status, 'failed');

  // Philidor Defense awards 3 stars on draw or eliminating White's extra pawn
  const philidorDrill = getDojoDrillById('dojo-philidor');
  const drawnPhilidor = new Chess('4k3/8/8/8/4K3/8/8/r6R b - - 0 1');
  const philRes = evaluateDojoState(philidorDrill, drawnPhilidor, 5);
  assert.equal(philRes.status, 'won');
  assert.equal(philRes.stars, 3);

  // Persistence keeps best stars and lowest moves across replays
  let progress = recordDojoCompletion({}, 'dojo-kq-mate', 2, 9, '2026-11-26T00:00:00Z');
  assert.equal(progress['dojo-kq-mate'].stars, 2);
  assert.equal(progress['dojo-kq-mate'].bestMoves, 9);
  assert.equal(getTotalDojoStars(progress), 2);

  // Replay with 3 stars in 6 moves upgrades both stars and bestMoves
  progress = recordDojoCompletion(progress, 'dojo-kq-mate', 3, 6, '2026-11-26T01:00:00Z');
  assert.equal(progress['dojo-kq-mate'].stars, 3);
  assert.equal(progress['dojo-kq-mate'].bestMoves, 6);
  assert.equal(progress['dojo-kq-mate'].completions, 2);

  // Slower 1-star replay never downgrades saved 3-star mastery
  progress = recordDojoCompletion(progress, 'dojo-kq-mate', 1, 10, '2026-11-26T02:00:00Z');
  assert.equal(progress['dojo-kq-mate'].stars, 3);
  assert.equal(progress['dojo-kq-mate'].bestMoves, 6);
  assert.equal(progress['dojo-kq-mate'].completions, 3);

  // Normalization strips invalid drill keys cleanly
  const normalized = normalizeDojoProgress({
    ...progress,
    'bogus-id': { stars: 3, bestMoves: 1, completions: 1, lastCompletedIso: 'x' },
  });
  assert.equal(Object.keys(normalized).length, 1);
  assert.equal(normalized['dojo-kq-mate'].stars, 3);
});

test('Tactical Motif Detector identifies Royal Fork, Double Attack, Absolute Pin, Skewer, and Discovered Check', () => {
  // 1. ROYAL FORK: White Knight jumps b5->c7 attacking Black King on e8 and Black Queen on d5
  const royalBefore = '4k3/8/8/1N1q4/8/8/8/4K3 w - - 0 1';
  const cRoyal = new Chess(royalBefore);
  cRoyal.move({ from: 'b5', to: 'c7' });
  const royalMotif = detectTacticalMotif(royalBefore, 'b5c7', cRoyal.fen());
  assert.ok(royalMotif);
  assert.equal(royalMotif.type, 'royal_fork');
  assert.equal(royalMotif.label, 'Royal fork');
  assert.equal(royalMotif.attackerSquare, 'c7');
  assert.deepEqual(royalMotif.targetSquares, ['e8', 'd5']);

  // 2. FORK / DOUBLE ATTACK: White Knight jumps b5->c7 attacking Black Rook on a8 and Black Rook on e8 (King on g8)
  const forkBefore = 'r3r1k1/8/8/1N6/8/8/8/6K1 w - - 0 1';
  const cFork = new Chess(forkBefore);
  cFork.move({ from: 'b5', to: 'c7' });
  const forkMotif = detectTacticalMotif(forkBefore, 'b5c7', cFork.fen());
  assert.ok(forkMotif);
  assert.equal(forkMotif.type, 'fork');
  assert.equal(forkMotif.label, 'Double attack');
  assert.equal(forkMotif.attackerSquare, 'c7');
  assert.equal(forkMotif.targetSquares.length, 2);
  assert.ok(forkMotif.targetSquares.includes('a8'));
  assert.ok(forkMotif.targetSquares.includes('e8'));

  // 3. ABSOLUTE PIN: White Bishop moves c4->b5 pinning Black Knight on c6 against Black King on e8
  const pinBefore = '4k3/8/2n5/8/2B5/8/8/4K3 w - - 0 1';
  const cPin = new Chess(pinBefore);
  cPin.move({ from: 'c4', to: 'b5' });
  const pinMotif = detectTacticalMotif(pinBefore, 'c4b5', cPin.fen());
  assert.ok(pinMotif);
  assert.equal(pinMotif.type, 'absolute_pin');
  assert.equal(pinMotif.label, 'Pin');
  assert.equal(pinMotif.attackerSquare, 'b5');
  assert.deepEqual(pinMotif.targetSquares, ['c6', 'e8']);

  // 4. SKEWER: White Rook moves a1->e1 checking Black King on e5 with Black Queen trapped behind on e8
  const skewerBefore = '4q3/8/8/4k3/8/8/8/R5K1 w - - 0 1';
  const cSkewer = new Chess(skewerBefore);
  cSkewer.move({ from: 'a1', to: 'e1' });
  const skewerMotif = detectTacticalMotif(skewerBefore, 'a1e1', cSkewer.fen());
  assert.ok(skewerMotif);
  assert.equal(skewerMotif.type, 'skewer');
  assert.equal(skewerMotif.label, 'Skewer');
  assert.equal(skewerMotif.attackerSquare, 'e1');
  assert.deepEqual(skewerMotif.targetSquares, ['e5', 'e8']);

  // 5. DISCOVERED CHECK: White Knight on e5 moves to c6 uncovering White Rook on e1 checking Black King on e8
  const discBefore = '4k3/8/8/4N3/8/8/8/4R1K1 w - - 0 1';
  const cDisc = new Chess(discBefore);
  cDisc.move({ from: 'e5', to: 'c6' });
  const discMotif = detectTacticalMotif(discBefore, 'e5c6', cDisc.fen());
  assert.ok(discMotif);
  assert.equal(discMotif.type, 'discovered_check');
  assert.equal(discMotif.label, 'Discovered check');
  assert.equal(discMotif.attackerSquare, 'e1');
  assert.deepEqual(discMotif.targetSquares, ['e8']);
  assert.equal(discMotif.movedFromSquare, 'e5');

  // 6. Ordinary opening move returns null
  const cOrd = new Chess();
  const ordBefore = cOrd.fen();
  cOrd.move('e4');
  assert.equal(detectTacticalMotif(ordBefore, 'e2e4', cOrd.fen()), null);

  // 7. Checkmate finisher returns null so checkmate FX stay hero
  const cMate = new Chess();
  cMate.move('f3');
  cMate.move('e5');
  cMate.move('g4');
  const mateBefore = cMate.fen();
  cMate.move('Qh4#');
  assert.equal(detectTacticalMotif(mateBefore, 'd8h4', cMate.fen()), null);
});







test('a newcomer meets the gentlest bot, others one near their rating', () => {
  assert.equal(suggestBotId(600), 'novice');
  assert.equal(suggestBotId(1000), 'tactician');
  assert.equal(suggestBotId(1700), 'enchanter');
  assert.equal(suggestBotId(3000), 'archmage');
});

test('losing never leads to a stronger bot', () => {
  assert.equal(suggestBotId(969, { elo: 450, result: 'loss', losses: 1 }), 'novice');
  assert.equal(suggestBotId(2000, { elo: 1350, result: 'loss', losses: 1 }), 'scholar');
  assert.equal(suggestBotId(700, { elo: 300, result: 'loss', losses: 1 }), 'novice', 'weaker than every named bot');
  assert.equal(suggestBotId(700, { elo: 900, result: 'loss', losses: 1 }), 'tactician');
  assert.equal(suggestBotId(500, { elo: 900, result: 'loss', losses: 1 }), 'novice', 'a weaker one is fine');
  assert.equal(suggestBotId(969, { elo: 450, result: 'win', losses: 0 }), 'tactician');
});

test('the last bot game is found among other kinds of games', () => {
  const game = (mode: string, botId: string | null, result: string, botElo = 900) => ({ mode, botId, result, botElo }) as never;
  assert.equal(lastBotGame([]), null);
  assert.equal(lastBotGame([game('live', null, 'win'), game('analysis', null, 'draw')]), null);
  assert.deepEqual(lastBotGame([game('live', null, 'win'), game('bot', 'novice', 'loss', 450), game('tower', 'scholar', 'win', 1350)]), {
    elo: 450,
    result: 'loss',
    losses: 1,
  });
  const lost = game('bot', 'tactician', 'loss');
  assert.equal(lastBotGame([lost, game('live', null, 'win'), lost, lost, game('bot', 'tactician', 'win')])?.losses, 3);
  assert.equal(lastBotGame([lost, game('bot', 'scholar', 'loss', 1350)])?.losses, 1);
  assert.equal(suggestBotId(1000, { elo: 900, result: 'loss', losses: 3 }), 'novice');
  assert.equal(suggestBotId(1000, { elo: 450, result: 'loss', losses: 9 }), 'novice');
});

test('a rating settles quickly over the first games, then moves in small steps', () => {
  assert.equal(calculateNewElo(1000, 1000, 'loss', 0).delta, -40);
  assert.equal(calculateNewElo(1000, 1000, 'loss', SETTLING_GAMES - 1).delta, -40);
  assert.equal(calculateNewElo(1000, 1000, 'loss', SETTLING_GAMES).delta, -16);
  assert.equal(calculateNewElo(1000, 1000, 'loss').delta, -16);

  // Whoever loses again and again is back with the first bot within a few games, whatever they said at the start
  for (const { elo: start } of LEVEL_CHOICES) {
    let elo = start;
    let last = null as LastBotGame | null;
    let games = 0;
    for (; games < 20; games++) {
      const bot = getBotById(suggestBotId(elo, last));
      if (games > 0) assert.ok(bot.elo <= last!.elo);
      if (bot.id === 'novice') break;
      elo = calculateNewElo(elo, bot.elo, 'loss', games).newElo;
      const repeats = last?.elo === bot.elo ? last.losses : 0;
      last = { elo: bot.elo, result: 'loss', losses: repeats + 1 };
    }
    assert.ok(games <= 6, `${start}: ${games} losses`);
  }
});

test('the answer to "how well do you play" sets a rating with a fitting first bot', () => {
  assert.deepEqual(LEVEL_CHOICES.map((l) => suggestBotId(l.elo)), ['novice', 'novice', 'tactician', 'scholar']);
  // An answer is not an achievement
  assert.ok(LEVEL_CHOICES.every((l) => l.elo < 1200));
  const fresh = { ...DEFAULT_PROFILE, puzzleStats: { ...DEFAULT_PUZZLE_STATS } };
  const chosen = withLevel(fresh, 'often');
  assert.equal(chosen.elo, 1150);
  assert.equal(chosen.levelChosen, true);
  assert.deepEqual(chosen.eloHistory.map((h) => h.elo), [1150]);
  assert.ok(chosen.puzzleStats.rating > withLevel(fresh, 'new').puzzleStats.rating);
  assert.equal(asksForLevel(fresh), true);
  assert.equal(asksForLevel(chosen), false);
  const played = { ...fresh, gamesPlayed: 3, elo: 880 };
  assert.equal(asksForLevel(played), false);
  assert.equal(withLevel(played, 'often'), played, 'a rating that was played for is never replaced');
  const solver = { ...fresh, puzzleStats: { ...DEFAULT_PUZZLE_STATS, rating: 1310, rated: 9 } };
  assert.equal(withLevel(solver, 'new').puzzleStats.rating, 1310);
});

test('a new player sees the main sections first, and the rest after a few games or a tap', () => {
  const ids = (tab: HomeTab, open: HomeSegment, profile = DEFAULT_PROFILE) => sectionsFor(tab, open, profile).shown.map(([id]) => id);
  assert.deepEqual(ids('play', 'bots'), ['today', 'bots']);
  assert.deepEqual(ids('puzzles', 'solve'), ['solve', 'mistakes']);
  assert.equal(sectionsFor('play', 'bots', DEFAULT_PROFILE).hidden, 3);
  assert.deepEqual(ids('learn', 'vision'), ['basics', 'openings', 'endgames', 'vision'], 'a section opened from a lesson is there');
  assert.deepEqual(ids('friends', 'live'), ['live', 'whatsapp', 'phone']);
  const all = ['today', 'bots', 'tower', 'tournament', 'practice'];
  assert.deepEqual(ids('play', 'bots', { ...DEFAULT_PROFILE, gamesPlayed: 3 }), all);
  assert.deepEqual(ids('play', 'bots', withLevel(DEFAULT_PROFILE, 'often')), all);
  // The weekly lists wait for people, except for someone who is already on them
  const regular = { ...DEFAULT_PROFILE, gamesPlayed: 30 };
  assert.equal(ids('puzzles', 'solve', regular).includes('weekly'), SHOW_WEEKLY_LISTS);
  assert.ok(ids('puzzles', 'solve', { ...regular, board: { ...regular.board, name: 'Ada' } }).includes('weekly'));
});

test('the daily puzzle is only put first for those who can solve it', () => {
  const puzzle = { ...CURATED_PUZZLES[0], rating: 1567 };
  assert.equal(isDailyTooHard(puzzle, { rating: 600 }), true);
  assert.equal(isDailyTooHard(puzzle, { rating: 1300 }), false);
  assert.equal(isDailyTooHard({ ...puzzle, rating: 900 }, { rating: 600 }), false);
});
