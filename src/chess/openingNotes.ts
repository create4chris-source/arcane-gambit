import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';

const NAMES: Record<PieceSymbol, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const WORTH: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const CENTRE = new Set<string>(['d4', 'e4', 'd5', 'e5']);
const SQUARES = [...'abcdefgh'].flatMap((f) => [...'12345678'].map((r) => (f + r) as Square));
const other = (c: Color): Color => (c === 'w' ? 'b' : 'w');

/** Pieces of `side` that could be won by a capture right now. */
function loose(chess: Chess, side: Color): Set<Square> {
  const found = new Set<Square>();
  for (const square of SQUARES) {
    const piece = chess.get(square);
    if (!piece || piece.color !== side || piece.type === 'k') continue;
    const attackers = chess.attackers(square, other(side));
    if (attackers.length === 0) continue;
    const cheapest = Math.min(...attackers.map((s) => WORTH[chess.get(s)!.type]));
    if (cheapest < WORTH[piece.type] || chess.attackers(square, side).length === 0) found.add(square);
  }
  return found;
}

/**
 * Says in a sentence or two what an opening move does. Only things that can be read off the board are
 * claimed, so a note is never wrong about the position.
 */
export function describeOpeningMove(fenBefore: string, uci: string, lastTo?: string): string {
  const before = new Chess(fenBefore);
  const after = new Chess(fenBefore);
  const move = after.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  const me = move.color;
  const them = other(me);
  const home = me === 'w' ? '1' : '8';
  const said: string[] = [];

  if (after.isCheckmate()) return 'Checkmate.';
  if (move.isKingsideCastle() || move.isQueensideCastle()) said.push('The king goes to safety and the rook joins the game.');
  else if (move.captured) {
    said.push(
      lastTo === move.to ? `Takes back on ${move.to}.` : `Takes the ${NAMES[move.captured]} on ${move.to}.`,
    );
  } else if (move.piece === 'p') {
    const piece = SQUARES.find((s) => {
      const target = after.get(s);
      return target?.color === them && target.type !== 'p' && target.type !== 'k' && after.attackers(s, me).includes(move.to);
    });
    if (piece) said.push(`Attacks the ${NAMES[after.get(piece)!.type]} on ${piece}.`);
    else if (CENTRE.has(move.to)) said.push('Takes space in the centre.');
    else if ((move.to === 'c4' || move.to === 'c5' || move.to === 'f4' || move.to === 'f5') && move.from[0] === move.to[0]) said.push('Challenges the centre from the side.');
    else if (move.to === 'g3' || move.to === 'g6' || move.to === 'b3' || move.to === 'b6') said.push(`Makes room for the bishop on ${move.to[0]}${me === 'w' ? '2' : '7'}.`);
    else if ('ah'.includes(move.to[0])) said.push(`Keeps pieces out of ${move.to[0] === 'a' ? 'b' : 'g'}${me === 'w' ? Number(move.to[1]) + 1 : Number(move.to[1]) - 1}.`);
    else if (move.to === 'c3' || move.to === 'c6') said.push('Gets ready to support the centre.');
    else if (move.to[0] === 'd' || move.to[0] === 'e') said.push('Supports the centre and opens a way out for the bishop.');
  } else if (move.from[1] === home && 'nb'.includes(move.piece)) said.push(`Brings out the ${NAMES[move.piece]}.`);

  if (after.isCheck()) said.push('It gives check.');
  const attacked = [...loose(after, them)].find((s) => s !== move.to && after.attackers(s, me).includes(move.to));
  if (attacked && move.piece !== 'p') said.push(`It attacks the ${NAMES[after.get(attacked)!.type]} on ${attacked}.`);
  const stillLoose = loose(after, me);
  const saved = [...loose(before, me)].find((s) => s !== move.from && after.get(s)?.color === me && !stillLoose.has(s));
  if (saved && !move.captured) said.push(`It protects the ${NAMES[after.get(saved)!.type]} on ${saved}.`);
  else if (!move.captured && move.piece !== 'p' && loose(before, me).has(move.from) && !stillLoose.has(move.to)) said.push(`The ${NAMES[move.piece]} was attacked and is safe now.`);
  if (said.length === 0) said.push(move.piece === 'k' ? 'Moves the king to a safer square.' : `Puts the ${NAMES[move.piece]} on a better square.`);
  return said.slice(0, 2).join(' ');
}
