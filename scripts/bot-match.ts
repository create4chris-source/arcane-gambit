/**
 * Plays bots against each other to check the strength ladder.
 *   npx tsx scripts/bot-match.ts novice tactician 20 60
 * Use maia:1100 to play one of the human-like bots, or sf:1500 as a name to play Stockfish limited to that rating as a reference point.
 * Arguments: bot A, bot B, seconds to run, engine time per move in ms.
 */
import { Chess } from 'chess.js';
import { getBotById } from '../src/chess/bots';
import { botSearchOptions, pickHumanMove } from '../src/chess/botPolicy';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { encodePosition, rankMoves } from '../src/chess/maia/encode';
import { readMaiaNet, runMaia, type MaiaNet } from '../src/chess/maia/net';
import { avoidRepeating, pickLikeHuman, type HumanLevel } from '../src/chess/maia/pick';
import { startStockfishForNode } from '../src/chess/stockfishNode';

const [a, b, seconds = '30', moveMs = '60'] = process.argv.slice(2);
const engine = startStockfishForNode();
const OPENINGS = [['e4', 'e5'], ['d4', 'd5'], ['c4', 'e5'], ['e4', 'c5'], ['Nf3', 'd5'], ['e4', 'e6'], ['d4', 'Nf6']];
const nets = new Map<string, MaiaNet>();
function maiaMove(level: string, chess: Chess): string {
  let net = nets.get(level);
  if (!net) {
    net = readMaiaNet(new Uint8Array(gunzipSync(readFileSync(new URL(`../public/maia/maia-${level}.bin`, import.meta.url)))));
    nets.set(level, net);
  }
  const verbose = chess.history({ verbose: true });
  const fens = [...verbose.map((m) => m.before), chess.fen()];
  const choices = rankMoves(runMaia(net, encodePosition({ fens, isStandardStart: true })), chess);
  return pickLikeHuman(avoidRepeating(choices, chess), Number(level) as HumanLevel)!.uci;
}
let score = 0;
let games = 0;
const deadline = Date.now() + Number(seconds) * 1000;

while (Date.now() < deadline) {
  const chess = new Chess();
  for (const san of OPENINGS[Math.floor(games / 2) % OPENINGS.length]) chess.move(san);
  const aIsWhite = games % 2 === 0;
  let adjudicated: number | null = null;
  while (!chess.isGameOver() && chess.history().length < 160) {
    const name = (chess.turn() === 'w') === aIsWhite ? a : b;
    if (name.startsWith('maia:')) {
      const uci = maiaMove(name.slice(5), chess);
      chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      continue;
    }
    const reference = name.startsWith('sf:') ? Number(name.slice(3)) : null;
    const bot = getBotById(reference ? 'archmage' : name);
    const history = chess.history({ verbose: true }).map((m) => m.from + m.to + (m.promotion ?? ''));
    const out = await engine.search({
      fen: chess.fen(),
      historyUci: history,
      ...botSearchOptions(bot),
      moveTimeMs: Number(moveMs),
      limitElo: reference,
    });
    const uci = bot.engine.human
      ? pickHumanMove(out.lines, bot.engine.human.temperatureCp)?.uci ?? out.bestMove
      : out.bestMove;
    chess.move({ from: uci!.slice(0, 2), to: uci!.slice(2, 4), promotion: uci![4] });
  }
  if (chess.isCheckmate()) adjudicated = (chess.turn() === 'b') === aIsWhite ? 1 : 0;
  score += adjudicated ?? 0.5;
  games++;
}
const pct = score / games;
const diff = pct > 0 && pct < 1 ? Math.round(-400 * Math.log10(1 / pct - 1)) : pct === 1 ? Infinity : -Infinity;
console.log(`${a} vs ${b}: ${score}/${games} (Elo difference about ${diff})`);
engine.fail(new Error('done'));
