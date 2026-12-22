/**
 * Measures bot strength by playing them against each other and against Stockfish's own
 * rating-limited settings, then fitting one rating per bot to all the results.
 *
 *   npx tsx scripts/calibrateBots.ts play <gamesPerPair> <worker> <workers> <results.jsonl> [pairs]
 *   npx tsx scripts/calibrateBots.ts fit <results.jsonl>
 *
 * Pairs look like master:sf2200,master:enchanter. To try out settings before putting them in
 * bots.ts, write a player as x<depth>-<candidates>-<temperature>, for example x6-6-55:sf2200.
 */
import fs from 'node:fs';
import { Chess } from 'chess.js';
import { Analyst } from '../src/chess/analyst';
import { BOT_TIERS, getBotById } from '../src/chess/bots';
import { startStockfishForNode } from '../src/chess/stockfishNode';

const DEFAULT_PAIRS: [string, string][] = [
  ['novice', 'tactician'],
  ['tactician', 'scholar'],
  ['tactician', 'sf1320'],
  ['scholar', 'sf1320'],
  ['scholar', 'enchanter'],
  ['scholar', 'sf1600'],
  ['enchanter', 'sf1600'],
  ['enchanter', 'sf1900'],
  ['enchanter', 'master'],
  ['master', 'sf1900'],
  ['master', 'sf2200'],
  ['master', 'sf2500'],
];
const OPENINGS = [
  'e4 e5 Nf3 Nc6', 'e4 c5 Nf3 d6', 'e4 e6 d4 d5', 'e4 c6 d4 d5', 'd4 d5 c4 e6',
  'd4 Nf6 c4 g6', 'd4 d5 Nf3 Nf6', 'c4 e5 Nc3 Nf6', 'Nf3 d5 g3 Nf6', 'e4 d5 exd5 Qxd5',
];
const ANCHOR_MS = 100;
const MAX_PLIES = 240;

async function playGame(white: string, black: string, opening: string): Promise<number> {
  const engines = [startStockfishForNode(), startStockfishForNode()];
  try {
    const chess = new Chess();
    for (const san of opening.split(' ')) chess.move(san);
    while (!chess.isGameOver() && chess.history().length < MAX_PLIES) {
      const isWhite = chess.turn() === 'w';
      const who = isWhite ? white : black;
      const engine = engines[isWhite ? 0 : 1];
      const historyUci = chess.history({ verbose: true }).map((m) => m.lan);
      const uci = who.startsWith('sf')
        ? (await engine.search({ fen: chess.fen(), historyUci, moveTimeMs: ANCHOR_MS, limitElo: Number(who.slice(2)) })).bestMove
        : (await new Analyst(engine).botMove(chess.fen(), who, historyUci)).uci;
      if (!uci) throw new Error('no move');
      chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    }
    if (chess.isCheckmate()) return chess.turn() === 'w' ? 0 : 1;
    if (chess.isGameOver()) return 0.5;
    const top = (await engines[0].analyse(chess.fen(), 200)).lines[0];
    const cp = (top?.cp ?? 0) * (chess.turn() === 'w' ? 1 : -1);
    return cp > 300 ? 1 : cp < -300 ? 0 : 0.5;
  } finally {
    for (const e of engines) e.fail(new Error('done'));
  }
}

function fit(file: string): void {
  const games = fs.readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as { a: string; b: string; s: number });
  // One imaginary draw per pairing keeps a bot that won or lost every game from running off to infinity
  const pairs = new Set(games.map((g) => `${g.a}:${g.b}`));
  const evidence = [...games, ...[...pairs].map((p) => ({ a: p.split(':')[0], b: p.split(':')[1], s: 0.5 }))];
  const rating = new Map<string, number>();
  for (const g of games) for (const p of [g.a, g.b]) rating.set(p, p.startsWith('sf') ? Number(p.slice(2)) : 1500);
  const expected = (a: string, b: string) => 1 / (1 + 10 ** ((rating.get(b)! - rating.get(a)!) / 400));
  const info = new Map<string, number>();
  for (let i = 0; i < 4000; i++) {
    const slope = new Map<string, number>();
    info.clear();
    for (const { a, b, s } of evidence) {
      const e = expected(a, b);
      slope.set(a, (slope.get(a) ?? 0) + s - e);
      slope.set(b, (slope.get(b) ?? 0) - s + e);
      for (const p of [a, b]) info.set(p, (info.get(p) ?? 0) + e * (1 - e));
    }
    for (const [p, d] of slope) if (!p.startsWith('sf')) rating.set(p, rating.get(p)! + Math.max(-20, Math.min(20, (d / info.get(p)!) * 60)));
  }
  for (const [p, r] of rating) {
    if (p.startsWith('sf')) continue;
    console.log(p.padEnd(10), Math.round(r), '+/-', Math.round((1.96 * 173.7) / Math.sqrt(info.get(p)!)));
  }
  for (const pair of pairs) {
    const [a, b] = pair.split(':');
    const own = games.filter((g) => g.a === a && g.b === b);
    if (own.length) console.log(`${a} v ${b}: ${own.reduce((t, g) => t + g.s, 0)}/${own.length}`);
  }
}

const [command, ...args] = process.argv.slice(2);
if (command === 'fit') fit(args[0]);
else {
  const [perPair, worker, workers] = args.map(Number);
  const pairs = args[4] ? args[4].split(',').map((p) => p.split(':')) : DEFAULT_PAIRS;
  for (const name of new Set(pairs.flat())) {
    if (!name.startsWith('x')) continue;
    const [depth, candidates, temperatureCp] = name.slice(1).split('-').map(Number);
    BOT_TIERS.push({ ...getBotById('master'), id: name, engine: { moveTimeMs: 700, human: { depth, candidates, temperatureCp } } });
  }
  let n = 0;
  for (let round = 0; round < perPair; round++) {
    for (const [a, b] of pairs) {
      if (n++ % workers !== worker) continue;
      const swap = round % 2 === 1;
      const opening = OPENINGS[Math.floor(round / 2) % OPENINGS.length];
      const white = await playGame(swap ? b : a, swap ? a : b, opening);
      fs.appendFileSync(args[3], `${JSON.stringify({ a, b, s: swap ? 1 - white : white })}\n`);
    }
  }
  process.exit(0);
}
