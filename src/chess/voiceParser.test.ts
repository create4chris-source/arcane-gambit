import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { parseVoiceAlternatives, parseVoiceCommand } from './voiceParser';

test('parses standard spoken chess commands & phonetic mishearings from starting position', () => {
  const startFen = new Chess().fen();

  // "Knight to F3" & phonetic "Night F3"
  const nf3 = parseVoiceCommand(startFen, 'Knight to F3');
  assert.equal(nf3.status, 'matched');
  assert.equal(nf3.move.san, 'Nf3');

  const nightF3 = parseVoiceCommand(startFen, 'Night F3');
  assert.equal(nightF3.status, 'matched');
  assert.equal(nightF3.move.san, 'Nf3');

  // "E4", "Pawn to E4", phonetic "eat 4"
  const e4 = parseVoiceCommand(startFen, 'E4');
  assert.equal(e4.status, 'matched');
  assert.equal(e4.move.san, 'e4');

  const pawnE4 = parseVoiceCommand(startFen, 'Pawn to E4');
  assert.equal(pawnE4.status, 'matched');
  assert.equal(pawnE4.move.san, 'e4');

  const eat4 = parseVoiceCommand(startFen, 'eat 4');
  assert.equal(eat4.status, 'matched');
  assert.equal(eat4.move.san, 'e4');

  // Phonetic "see 4" -> c4
  const see4 = parseVoiceCommand(startFen, 'see 4');
  assert.equal(see4.status, 'matched');
  assert.equal(see4.move.san, 'c4');
});

test('maps phonetic mishearings (bee 5, rock/brook -> Rook, bishop captures c4, queen takes d7)', () => {
  // Black to move: "bee 5" -> b5
  const chess = new Chess();
  chess.move('e4');
  const bee5 = parseVoiceCommand(chess.fen(), 'bee 5');
  assert.equal(bee5.status, 'matched');
  assert.equal(bee5.move.san, 'b5');

  // Rook mishearings: "rock to e1" and "brook e1"
  const rookFen = '4k3/8/8/8/8/8/8/R3K3 w - - 0 1';
  const rock = parseVoiceCommand(rookFen, 'rock to d1');
  assert.equal(rock.status, 'matched');
  assert.equal(rock.move.san, 'Rd1');

  const brook = parseVoiceCommand(rookFen, 'brook c1');
  assert.equal(brook.status, 'matched');
  assert.equal(brook.move.san, 'Rc1');

  // "Queen takes D7" & "Bishop captures C4"
  const captureFen = '4k3/3p4/8/8/2p5/8/4B3/3QK3 w - - 0 1';
  const qxd7 = parseVoiceCommand(captureFen, 'Queen takes D7');
  assert.equal(qxd7.status, 'matched');
  assert.equal(qxd7.move.san, 'Qxd7+');

  const bxc4 = parseVoiceCommand(captureFen, 'Bishop captures C4');
  assert.equal(bxc4.status, 'matched');
  assert.equal(bxc4.move.san, 'Bxc4');
});

test('parses kingside & queenside castling and promotions cleanly', () => {
  const castleFen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
  const ks = parseVoiceCommand(castleFen, 'Castle kingside');
  assert.equal(ks.status, 'matched');
  assert.equal(ks.move.san, 'O-O');

  const qs = parseVoiceCommand(castleFen, 'Castle queenside');
  assert.equal(qs.status, 'matched');
  assert.equal(qs.move.san, 'O-O-O');

  // Standalone "Promote to Queen" when a single pawn can promote
  const promoFen = '7k/4P3/8/8/8/8/8/4K3 w - - 0 1';
  const promoAuto = parseVoiceCommand(promoFen, 'Promote to Queen');
  assert.equal(promoAuto.status, 'matched');
  assert.equal(promoAuto.move.san, 'e8=Q+');

  const promoKnight = parseVoiceCommand(promoFen, 'Pawn to e8 promote to knight');
  assert.equal(promoKnight.status, 'matched');
  assert.equal(promoKnight.move.san, 'e8=N');

  // Standalone promotion choice when promotion chooser modal is open
  const promoModal = parseVoiceCommand(promoFen, 'Promote to Queen', {
    hasPendingPromotion: true,
  });
  assert.equal(promoModal.status, 'promotion_choice');
  assert.equal(promoModal.promotion, 'q');
});

test('detects ambiguous Knights and resolves disambiguated "G Knight to F3"', () => {
  // Both Knights on g1 and d2 can legally jump to f3!
  const ambigFen = '4k3/8/8/8/8/8/3N4/4K1N1 w - - 0 1';

  const ambig = parseVoiceCommand(ambigFen, 'Knight to F3');
  assert.equal(ambig.status, 'ambiguous');
  assert.equal(ambig.candidateSquares.length, 2);
  assert.ok(ambig.candidateSquares.includes('g1'));
  assert.ok(ambig.candidateSquares.includes('d2'));
  assert.match(ambig.prompt, /Which Knight\? Say '[DG] Knight to F3'/);

  // Disambiguated reply: "G Knight to F3"
  const resolved = parseVoiceCommand(ambigFen, 'G Knight to F3');
  assert.equal(resolved.status, 'matched');
  assert.equal(resolved.move.from, 'g1');
  assert.equal(resolved.move.to, 'f3');

  // Also test alternatives picking the legal match over an illegal phonetic guess
  const altPick = parseVoiceAlternatives(ambigFen, ['night to f9', 'D Knight to F3']);
  assert.equal(altPick.status, 'matched');
  assert.equal(altPick.move.from, 'd2');
  assert.equal(altPick.move.to, 'f3');
});

test('returns illegal status for invalid moves and respects Touch-Move Ironman lock', () => {
  const startFen = new Chess().fen();
  const illegal = parseVoiceCommand(startFen, 'Queen to H5');
  assert.equal(illegal.status, 'illegal');
  assert.match(illegal.reason, /Illegal move/i);

  // Touch-Move locked on g1 -> saying e4 is rejected, saying Knight to F3 succeeds
  const blocked = parseVoiceCommand(startFen, 'e4', { touchMoveLockedSquare: 'g1' });
  assert.equal(blocked.status, 'illegal');
  assert.match(blocked.reason, /Touch-Move locked on G1/i);

  const allowed = parseVoiceCommand(startFen, 'Knight to F3', { touchMoveLockedSquare: 'g1' });
  assert.equal(allowed.status, 'matched');
  assert.equal(allowed.move.san, 'Nf3');
});

test('a piece named after the last square is what the pawn becomes', () => {
  const promoFen = '8/4P3/8/8/k7/8/8/4K3 w - - 0 1';
  const said = (words: string, fen = promoFen) => {
    const answer = parseVoiceCommand(fen, words);
    return answer.status === 'matched' ? answer.move.san : answer.status;
  };
  assert.equal(said('E7 to E8 Knight'), 'e8=N');
  assert.equal(said('e7 e8 rook'), 'e8=R');
  assert.equal(said('e8 knight'), 'e8=N');
  assert.equal(said('e8 queen'), 'e8=Q+');
  assert.equal(said('pawn to e8'), 'e8=Q+');

  // The sentence the app itself suggests when two pawns can promote
  const twoPawns = '8/2P1P3/8/8/k7/8/8/4K3 w - - 0 1';
  const asked = parseVoiceCommand(twoPawns, 'promote to knight');
  assert.equal(asked.status, 'ambiguous');
  assert.equal(said(asked.prompt.match(/'(.+)'/)![1], twoPawns), 'c8=N');

  // Nothing changes for moves that are no promotion
  assert.equal(said('f3 knight', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'), 'Nf3');
});

test('one word is enough while the app asks what the pawn becomes', () => {
  const promoFen = '8/4P3/8/8/k7/8/8/4K3 w - - 0 1';
  for (const [words, piece] of [['knight', 'n'], ['a queen please', 'q'], ['rook', 'r']]) {
    const answer = parseVoiceCommand(promoFen, words, { hasPendingPromotion: true });
    assert.equal(answer.status, 'promotion_choice');
    assert.equal(answer.promotion, piece);
  }
  assert.equal(parseVoiceCommand(promoFen, 'king', { hasPendingPromotion: true }).status, 'unrecognized');
  assert.equal(parseVoiceCommand(promoFen, 'knight').status, 'unrecognized');
});
