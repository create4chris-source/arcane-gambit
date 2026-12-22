import { Chess } from 'chess.js';
import { encodePosition, rankMoves } from './encode';
import { readMaiaNet, runMaia, type MaiaNet } from './net';
import { avoidRepeating, pickLikeHuman, type HumanLevel } from './pick';

export interface MaiaRequest {
  id: number;
  level: HumanLevel;
  fen: string;
  historyUci: string[];
}
export interface MaiaReply {
  id: number;
  uci: string | null;
}

const CACHE = 'maia-1';
const nets = new Map<HumanLevel, Promise<MaiaNet>>();

/** The network is 1.3 MB. It is fetched the first time its bot plays and kept on the phone after that. */
async function download(level: HumanLevel): Promise<Uint8Array> {
  const url = `${import.meta.env.BASE_URL}maia/maia-${level}.bin`;
  const cache = await caches.open(CACHE).catch(() => null);
  let response = await cache?.match(url);
  if (!response) {
    response = await fetch(url);
    if (!response.ok) throw new Error(`Maia ${level} is not available`);
    await cache?.put(url, response.clone()).catch(() => {});
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes; // the server unpacked it already
  const unpacked = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(unpacked).arrayBuffer());
}

function getNet(level: HumanLevel): Promise<MaiaNet> {
  let net = nets.get(level);
  if (!net) {
    net = download(level).then(readMaiaNet);
    net.catch(() => nets.delete(level));
    nets.set(level, net);
  }
  return net;
}

self.onmessage = async ({ data }: MessageEvent<MaiaRequest>) => {
  const { id, level, fen, historyUci } = data;
  let uci: string | null = null;
  try {
    const net = await getNet(level);
    const { chess, fens, isStandardStart } = replay(fen, historyUci);
    const choices = rankMoves(runMaia(net, encodePosition({ fens, isStandardStart })), chess);
    uci = pickLikeHuman(avoidRepeating(choices, chess), level)?.uci ?? null;
  } catch {
    // The caller has another engine to turn to
  }
  self.postMessage({ id, uci } satisfies MaiaReply);
};

/** The network looks at the last eight positions, so the game is played through again. */
function replay(fen: string, historyUci: string[]) {
  const chess = new Chess();
  const fens = [chess.fen()];
  try {
    for (const uci of historyUci) {
      chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      fens.push(chess.fen());
    }
    if (chess.fen() === fen) return { chess, fens, isStandardStart: true };
  } catch {
    // Started from another position
  }
  return { chess: new Chess(fen), fens: [fen], isStandardStart: false };
}
