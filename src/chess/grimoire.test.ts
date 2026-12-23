import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, type PieceSymbol, type Square } from 'chess.js';
import {
  computeGrimoireCoachGuide,
  getMasteredTrapCount,
  getTrapPlayerProgress,
  normalizeGrimoireProgress,
  recordGrimoireLearned,
  recordGrimoireMastered,
  TRAP_GRIMOIRE_SPELLS,
} from './grimoire';
import { identifyOpening } from './openings';
import { getResultTitle } from './review';
import { concealMoveInFog } from './tower';
import type { EvaluatedMove } from './types';

test('All Trap Grimoire spells execute 100% legally from start position and reach authentic tactical finales', () => {
  assert.equal(TRAP_GRIMOIRE_SPELLS.length, 64);
  assert.equal(new Set(TRAP_GRIMOIRE_SPELLS.map((t) => t.id)).size, 64);

  const checkmateIds = new Set([
    'legals-mate-trap',
    'blackburne-shilling-gambit',
    'englund-gambit-trap',
    'halosar-trap',
    'stafford-gambit',
    'damiano-punish',
    'fishing-pole',
    'siberian-trap',
    'caro-smothered',
    'kieninger-trap',
    'back-rank-deflection',
    'smothered-mate',
    'anastasia-mate',
    'arabian-mate',
    'boden-mate',
    'opera-mate',
    'greek-gift',
    'scholars-mate',
    'greco-italian',
    'traxler-mate',
    'reti-tartakower',
    'sicilian-smothered',
    'greco-owen',
    'dutch-bg6',
    'froms-gambit',
    'fools-mate',
  ]);

  for (const trap of TRAP_GRIMOIRE_SPELLS) {
    const chess = new Chess(trap.startFen);
    assert.ok(trap.steps.length >= (trap.section === 'opening' && trap.id !== 'fools-mate' ? 7 : 3), `${trap.id} should have full opening sequence`);
    assert.ok(trap.hook.length >= 20, `${trap.id} should have a punchy 1-line hook`);

    for (let i = 0; i < trap.steps.length; i++) {
      const step = trap.steps[i];
      assert.equal(
        chess.turn(),
        step.color,
        `${trap.id} ply ${i} expected turn ${step.color} but got ${chess.turn()}`,
      );
      const from = step.uci.slice(0, 2) as Square;
      const to = step.uci.slice(2, 4) as Square;
      const promotion = step.uci.length > 4 ? (step.uci[4] as PieceSymbol) : undefined;
      const res = chess.move({ from, to, promotion });
      assert.ok(res, `${trap.id} illegal move ${step.uci} at ply ${i}`);
    }

    // Final move must belong to the player so the player executes the trap climax!
    assert.equal(
      trap.steps[trap.steps.length - 1].color,
      trap.playsAs,
      `${trap.id} must end on the player's move`,
    );

    if (checkmateIds.has(trap.id)) {
      assert.equal(
        chess.isCheckmate(),
        true,
        `${trap.id} should end in checkmate (fen: ${chess.fen()})`,
      );
    }

    // Noah's Ark Trap: verify White's b3 Bishop is actually trapped (has zero safe moves!)
    if (trap.id === 'noahs-ark-trap') {
      const b3Piece = chess.get('b3');
      assert.equal(b3Piece?.type, 'b');
      assert.equal(b3Piece?.color, 'w');
      const b3Moves = chess.moves({ square: 'b3', verbose: true });
      // Every legal move from b3 (if any) lands on a square immediately captured by Black!
      for (const m of b3Moves) {
        const clone = new Chess(chess.fen());
        clone.move({ from: m.from, to: m.to });
        const blackCaptures = clone.moves({ verbose: true }).filter((bm) => bm.to === m.to);
        assert.ok(blackCaptures.length > 0, `b3 bishop escaped to ${m.to}`);
      }
    }
  }
});

test('computeGrimoireCoachGuide shows glowing squares & arrow in Learn mode and hides ALL hints in Cast It Live mode', () => {
  const friedLiver = TRAP_GRIMOIRE_SPELLS.find((t) => t.id === 'fried-liver-attack')!;

  const learnGuide = computeGrimoireCoachGuide(friedLiver, 'learn', 0);
  assert.ok(learnGuide.guide);
  assert.ok(learnGuide.guide.squares.length >= 2);
  assert.deepEqual(learnGuide.arrow, { from: 'e2', to: 'e4' });

  // Cast It Live strictly disables all visual hints!
  const castGuide = computeGrimoireCoachGuide(friedLiver, 'cast', 0);
  assert.equal(castGuide.guide, null);
  assert.equal(castGuide.arrow, null);
});

test('Grimoire progress tracking records Learned and GRIMOIRE MASTERED stamps cleanly', () => {
  let progress = normalizeGrimoireProgress(undefined);
  assert.equal(getMasteredTrapCount(progress), 0);

  progress = recordGrimoireLearned(progress, 'legals-mate-trap');
  assert.equal(progress['legals-mate-trap'].learned, true);
  assert.equal(progress['legals-mate-trap'].mastered, false);
  assert.equal(getMasteredTrapCount(progress), 0);

  progress = recordGrimoireMastered(progress, 'legals-mate-trap', true);
  assert.equal(progress['legals-mate-trap'].mastered, true);
  assert.equal(progress['legals-mate-trap'].flawless, true);
  assert.equal(getMasteredTrapCount(progress), 1);

  const normalized = normalizeGrimoireProgress({
    ...progress,
    'invalid-id': { learned: true, mastered: true },
  });
  assert.equal(normalized['invalid-id'], undefined);
  assert.equal(getMasteredTrapCount(normalized), 1);

  const count = getTrapPlayerProgress(TRAP_GRIMOIRE_SPELLS[0], 4);
  assert.equal(count.completedPlayerMoves, 2);
  assert.equal(count.totalPlayerMoves, 7);
});

test('Openings are named by their defining move, and shared-phone games name the winner', () => {
  const nameAfter = (...sans: string[]) => {
    const chess = new Chess();
    const uci = sans.map((san) => chess.move(san).lan);
    return identifyOpening(chess.fen(), uci);
  };
  assert.equal(nameAfter('e4', 'e6'), 'French Defense');
  assert.equal(nameAfter('e4', 'c6'), 'Caro-Kann Defense');
  assert.equal(nameAfter('d4', 'd5', 'c4', 'e6'), "Queen's Gambit Declined");
  assert.equal(nameAfter('e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5'), 'Italian Game: Two Knights Defense');

  assert.equal(getResultTitle({ mode: 'pass_and_play', result: 'loss' }), 'Black wins');
  assert.equal(getResultTitle({ mode: 'bot', result: 'loss' }), 'You lost');
});

test('Fog of War: hidden enemy moves stay secret, visible ones are named', () => {
  const chess = new Chess();
  const play = (san: string) => {
    const m = chess.move(san);
    return { color: m.color, san: m.san, to: m.to, captured: m.captured, fenAfter: m.after, bestMoveSan: 'Nf6' } as EvaluatedMove;
  };
  const mine = play('e4');
  assert.equal(concealMoveInFog(mine, 'w').san, 'e4');
  const hidden = concealMoveInFog(play('Nc6'), 'w');
  assert.equal(hidden.san, '???');
  assert.equal(hidden.bestMoveSan, null);
  play('d4');
  assert.equal(concealMoveInFog(play('e5'), 'w').san, 'e5');
});
