/**
 * Builds the opening trainer's lines: the replies people really play, and an answer to each.
 *   npx tsx scripts/build-openings.ts <trie.json> <out.json> [opening ids...]
 * `trie.json` maps "e4 e5 Nf3" to how many games began that way. It was counted from the CC0 Lichess
 * database (rated games, both players 900 to 2000, no bullet).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { Chess } from 'chess.js';
import { startStockfishForNode } from '../src/chess/stockfishNode';

interface Spec {
  id: string;
  side: 'w' | 'b';
  /** Every line starts with these moves. */
  root: string;
  /** Moves that give the opening its character, by the moves before them. */
  pins?: Record<string, string>;
  /** Moves of the other side that are common today but rare in the games counted, by the moves before them. */
  also?: Record<string, string | string[]>;
  lines?: number;
}
const SPECS: Spec[] = [
  { id: 'italian', side: 'w', root: 'e4 e5 Nf3', pins: { 'e4 e5 Nf3 Nc6': 'Bc4', 'e4 e5 Nf3 Nc6 Bc4 Bc5': 'c3', 'e4 e5 Nf3 Nc6 Bc4 Nf6': 'd3', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6': 'd3', 'e4 e5 Nf3 d6 d4 Bg4': 'dxe5' } },
  { id: 'scotch', side: 'w', root: 'e4 e5 Nf3 Nc6 d4' },
  { id: 'ruy-lopez', side: 'w', root: 'e4 e5 Nf3 Nc6 Bb5', pins: { 'e4 e5 Nf3 Nc6 Bb5 a6': 'Ba4' } },
  { id: 'vienna', side: 'w', root: 'e4 e5 Nc3', pins: { 'e4 e5 Nc3 Nf6': 'f4' } },
  { id: 'anti-sicilian', side: 'w', root: 'e4 c5 c3' },
  { id: 'anti-french', side: 'w', root: 'e4 e6 d4', pins: { 'e4 e6 d4 d5': 'e5' }, lines: 8 },
  { id: 'anti-caro', side: 'w', root: 'e4 c6 d4', pins: { 'e4 c6 d4 d5': 'e5', 'e4 c6 d4 d5 e5 Bf5': 'Nf3', 'e4 c6 d4 d5 e5 Bf5 Nf3 e6': 'Be2' }, also: { 'e4 c6 d4 d5 e5': 'c5', 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2': ['c5', 'Ne7'] }, lines: 8 },
  { id: 'anti-scandinavian', side: 'w', root: 'e4 d5 exd5', lines: 8 },
  { id: 'london', side: 'w', root: 'd4', pins: { 'd4 d5': 'Bf4', 'd4 Nf6': 'Bf4', 'd4 Nf6 Bf4 d6': 'e3', 'd4 e6': 'Bf4', 'd4 g6': 'Bf4', 'd4 d6': 'Bf4', 'd4 c6': 'Bf4' } },
  { id: 'queens-gambit', side: 'w', root: 'd4 d5 c4' },
  { id: 'e4-e5', side: 'b', root: 'e4 e5' },
  { id: 'sicilian-dragon', side: 'b', root: 'e4 c5', pins: { 'e4 c5 Nf3': 'd6', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3': 'g6' } },
  { id: 'french', side: 'b', root: 'e4 e6', pins: { 'e4 e6 d4': 'd5', 'e4 e6 d4 d5 Nc3 Nf6 Bg5': 'Be7' } },
  { id: 'caro-kann', side: 'b', root: 'e4 c6', pins: { 'e4 c6 d4': 'd5' } },
  { id: 'scandinavian', side: 'b', root: 'e4 d5', pins: { 'e4 d5 exd5': 'Qxd5', 'e4 d5 exd5 Qxd5 Nc3': 'Qa5' } },
  { id: 'queens-gambit-declined', side: 'b', root: 'd4 d5', pins: { 'd4 d5 c4': 'e6' }, also: { 'd4 d5': 'Bf4', 'd4 d5 Nf3 Nf6': 'Bf4' } },
  { id: 'kings-indian', side: 'b', root: 'd4 Nf6', pins: { 'd4 Nf6 c4': 'g6', 'd4 Nf6 c4 g6 Nc3': 'Bg7', 'd4 Nf6 Nf3': 'g6', 'd4 Nf6 e3': 'g6', 'd4 Nf6 Bf4': 'g6', 'd4 Nf6 Nc3': 'g6', 'd4 Nf6 Nf3 g6 Bf4': 'Bg7', 'd4 Nf6 Bf4 g6 e3': 'Bg7', 'd4 Nf6 Nf3 g6 e3': 'Bg7', 'd4 Nf6 Bf4 g6 Nf3': 'Bg7' }, also: { 'd4 Nf6': 'Bf4' } },
];

const [triePath, outPath, ...only] = process.argv.slice(2);
const trie = JSON.parse(readFileSync(triePath, 'utf8')) as Record<string, number>;
const key = (chess: Chess) => chess.fen().split(' ').slice(0, 4).join(' ');

/** How often each move was played in a position, whatever the move order that led to it. */
const played = new Map<string, Map<string, number>>();
{
  const boards = new Map<string, string>([['', new Chess().fen()]]);
  for (const line of Object.keys(trie).sort((a, b) => a.length - b.length)) {
    const cut = line.lastIndexOf(' ');
    const before = boards.get(cut < 0 ? '' : line.slice(0, cut));
    if (!before) continue;
    const chess = new Chess(before);
    const from = key(chess);
    let san: string;
    try {
      san = chess.move(line.slice(cut + 1)).san;
    } catch {
      continue;
    }
    boards.set(line, chess.fen());
    const moves = played.get(from) ?? new Map<string, number>();
    moves.set(san, (moves.get(san) ?? 0) + trie[line]);
    played.set(from, moves);
  }
}

const engine = startStockfishForNode();
const cache = new Map<string, { san: string; cp: number }[]>();
async function rate(chess: Chess) {
  const k = key(chess);
  const known = cache.get(k);
  if (known) return known;
  const out = await engine.search({ fen: chess.fen(), moveTimeMs: 700, multiPv: 6 });
  const list = out.lines.map((line) => ({
    san: new Chess(chess.fen()).move({ from: line.uci.slice(0, 2), to: line.uci.slice(2, 4), promotion: line.uci[4] }).san,
    cp: line.cp,
  }));
  cache.set(k, list);
  return list;
}

interface Line {
  /** Moves in SAN. */
  m: string;
  /** Out of 1000 games that reach the opening, how many go this way. */
  w: number;
  /** Where it leaves the player, in centipawns. */
  e: number;
  /** For each move of the other side, how many of 100 players choose it there. */
  p: number[];
}

function shares(moves: string[], side: 'w' | 'b'): number[] {
  const chess = new Chess();
  const list: number[] = [];
  for (const san of moves) {
    if (chess.turn() !== side) {
      const counts = played.get(key(chess));
      const total = [...(counts?.values() ?? [])].reduce((a, b) => a + b, 0);
      list.push(total >= 40 ? Math.round((100 * (counts?.get(san) ?? 0)) / total) : 0);
    }
    chess.move(san);
  }
  return list;
}

async function build(spec: Spec): Promise<Line[]> {
  const wanted = spec.lines ?? 10;
  const lines: Line[] = [];
  const add = (moves: string[], weight: number, e: number) =>
    lines.push({ m: moves.join(' '), w: Math.round(weight * 1000), e: Math.max(-900, Math.min(900, e)), p: shares(moves, spec.side) });
  // Widest first: the most common way of continuing is always followed next
  const open: { moves: string[]; weight: number }[] = [{ moves: spec.root.split(' '), weight: 1 }];
  const MAX_PLY = 14;
  while (open.length > 0) {
    open.sort((a, b) => b.weight - a.weight);
    const node = open.shift()!;
    const chess = new Chess();
    for (const san of node.moves) chess.move(san);
    const mine = chess.turn() === spec.side;
    const counts = [...(played.get(key(chess)) ?? new Map<string, number>())].sort((a, b) => b[1] - a[1]);
    const total = counts.reduce((sum, [, n]) => sum + n, 0);
    if (mine) {
      const pinned = spec.pins?.[node.moves.join(' ')];
      const rated = await rate(chess);
      const best = rated[0].cp;
      const share = new Map(counts.map(([san, n]) => [san, n / Math.max(1, total)]));
      // Of the sound moves, the one people really play is easier to understand and to remember
      const sound = rated.filter((r) => best - r.cp <= 30);
      const pick =
        pinned ?? [...sound].sort((a, b) => b.cp + 25 * Math.sqrt(share.get(b.san) ?? 0) * 2 - (a.cp + 25 * Math.sqrt(share.get(a.san) ?? 0) * 2))[0].san;
      const value = rated.find((r) => r.san === pick)?.cp;
      if (pinned && value !== undefined && best - value > 45) console.error(`${spec.id}: ${node.moves.join(' ')} ${pick} gives up ${best - value}`);
      const moves = [...node.moves, pick];
      const after = new Chess(chess.fen());
      after.move(pick);
      const decided = (value ?? best) > 350;
      if (moves.length >= MAX_PLY || decided || after.isGameOver()) add(moves, node.weight, value ?? best);
      else open.push({ moves, weight: node.weight });
      continue;
    }
    const replies = counts.filter(([, n]) => n / total >= 0.09 && (n >= 25 || (n >= 8 && n / total >= 0.15))).slice(0, 4);
    for (const extra of [spec.also?.[node.moves.join(' ')] ?? []].flat())
      if (!replies.some(([san]) => san === extra)) replies.splice(2, 0, [extra, Math.round(total * 0.12)]);
    const room = wanted - lines.length - open.length;
    const kept = replies.filter((r, i) => i === 0 || (i <= room - 1 && (node.weight * r[1]) / total >= 0.018));
    if (kept.length === 0) {
      const rated = await rate(chess);
      // Too short to be useful yet: both sides carry on with the best moves
      if (node.moves.length < 10 && rated.length > 0) open.push({ moves: [...node.moves, rated[0].san], weight: node.weight });
      else add(node.moves, node.weight, -rated[0].cp);
      continue;
    }
    for (const [san, n] of kept) open.push({ moves: [...node.moves, san], weight: (node.weight * n) / total });
  }
  return lines.sort((a, b) => b.w - a.w);
}

const result: Record<string, Line[]> = {};
for (const spec of SPECS.filter((s) => only.length === 0 || only.includes(s.id))) {
  result[spec.id] = await build(spec);
  console.log(spec.id, result[spec.id].length);
}
writeFileSync(outPath, JSON.stringify(result));
engine.fail(new Error('done'));
process.exit(0);
