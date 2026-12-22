/**
 * Finds a stranger to play. Everyone looking says so in one shared room; of any two, the one with the
 * lower id asks the other. The room for their game comes from a key exchange, so nobody else who is
 * listening in the lobby can join or read it. No names are sent.
 */
import { sha256, toBase64, type Transport } from './relay';

export const LOBBY_ROOM = 'arcane-lobby-10+0';
const SEEK_EVERY_MS = 2500;
const LISTEN_FIRST_MS = 1500;
const FRESH_MS = 8000;
const PICK_TIMEOUT_MS = 6000;
const SKIP_MS = 25_000;
const LINGER_MS = 4000;
const MAX_SEEKERS = 200;

export interface Match {
  secret: string;
  role: 'host' | 'guest';
}

interface LobbyMessage {
  t: 'seek' | 'pick' | 'ok';
  id: string;
  to?: string;
  elo?: number;
}

const CURVE = { name: 'ECDH', namedCurve: 'P-256' } as const;
const isId = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z0-9+/]{87}=$/.test(value);

function parse(text: string): LobbyMessage | null {
  try {
    const raw = JSON.parse(text) as LobbyMessage;
    if (!raw || !['seek', 'pick', 'ok'].includes(raw.t) || !isId(raw.id)) return null;
    return { t: raw.t, id: raw.id, to: isId(raw.to) ? raw.to : undefined, elo: Number.isFinite(raw.elo) ? Number(raw.elo) : 1000 };
  } catch {
    return null;
  }
}

/** Looks until `onMatch` is called or the returned function stops the search. */
export function findStranger(
  room: Transport,
  elo: number,
  onMatch: (match: Match) => void,
  speed = 1,
): () => void {
  let stopped = false;
  let done = false;
  let picked: { id: string; at: number } | null = null;
  let acceptedBy: string | null = null;
  let lastSent = 0;
  const startedAt = Date.now();
  const seekers = new Map<string, { elo: number; at: number }>();
  const skipUntil = new Map<string, number>();

  const setup = (async () => {
    const pair = await crypto.subtle.generateKey(CURVE, false, ['deriveBits']);
    const id = toBase64(new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey)));
    return { id, key: pair.privateKey };
  })();

  const say = async (t: LobbyMessage['t'], to?: string) => {
    const { id } = await setup;
    if (!stopped) room.send(JSON.stringify({ t, id, ...(to ? { to } : { elo }) }), 'signal');
  };

  async function meet(other: string, role: Match['role']): Promise<void> {
    done = true;
    const { key } = await setup;
    const point = Uint8Array.from(atob(other), (c) => c.charCodeAt(0));
    const theirs = await crypto.subtle.importKey('raw', point, CURVE, false, []);
    const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: theirs }, key, 256));
    const digest = await sha256(`arcane-match:${toBase64(shared)}`);
    if (stopped) return;
    const secret = toBase64(digest.slice(0, 16)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    onMatch({ secret, role });
    // Stays a moment in case the answer was lost and the other phone asks again
    setTimeout(stop, LINGER_MS / speed);
  }

  room.onMessage((text) => {
    void (async () => {
      const message = parse(text);
      const { id } = await setup;
      if (!message || message.id === id || stopped) return;
      if (message.t === 'seek') {
        if (seekers.size < MAX_SEEKERS || seekers.has(message.id)) {
          seekers.set(message.id, { elo: message.elo ?? 1000, at: Date.now() });
        }
        return;
      }
      if (message.to !== id) return;
      if (message.t === 'pick') {
        if (acceptedBy === message.id) void say('ok', message.id);
        if (done || picked) return;
        acceptedBy = message.id;
        void say('ok', message.id);
        await meet(message.id, 'guest');
      } else if (!done && picked?.id === message.id) {
        await meet(message.id, 'host');
      }
    })().catch(() => {});
  });

  const tick = async () => {
    const { id } = await setup;
    if (stopped || done) return;
    const now = Date.now();
    if (picked && now - picked.at > PICK_TIMEOUT_MS / speed) {
      skipUntil.set(picked.id, now + SKIP_MS / speed);
      picked = null;
    }
    if (!picked && now - startedAt > LISTEN_FIRST_MS / speed) {
      let best: string | null = null;
      let bestGap = Infinity;
      for (const [other, info] of seekers) {
        if (now - info.at > FRESH_MS / speed) seekers.delete(other);
        else if (id < other && (skipUntil.get(other) ?? 0) < now && Math.abs(info.elo - elo) < bestGap) {
          best = other;
          bestGap = Math.abs(info.elo - elo);
        }
      }
      if (best) {
        picked = { id: best, at: now };
        lastSent = 0;
      }
    }
    if (now - lastSent < SEEK_EVERY_MS / speed) return;
    lastSent = now;
    void (picked ? say('pick', picked.id) : say('seek'));
  };
  const timer = setInterval(() => void tick().catch(() => {}), 500 / speed);

  function stop(): void {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    room.close();
  }
  return stop;
}
