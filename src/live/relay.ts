/**
 * Carries live-game messages between two phones without a server of our own. Messages are encrypted
 * with a key that only exists in the invite link, then passed along by several independent public
 * Nostr relays at once, so one blocked or broken relay does not stop a game. Most messages are
 * delivered to whoever is listening and then dropped. Only 'kept' ones wait for an absent friend.
 */
import { schnorr, utils } from '@noble/secp256k1';

export const RELAY_URLS = [
  'wss://nos.lol',
  'wss://relay.primal.net',
  'wss://nostr.mom',
  'wss://relay.nostr.net',
  'wss://relay.snort.social',
];
/** Joined only when most of the usual ones cannot be reached, to keep data use low. */
export const SPARE_RELAY_URLS = ['wss://relay.damus.io', 'wss://offchain.pub'];
const SPARES_AFTER_MS = 6000;

/** Kinds 20000-29999 are ephemeral: relays pass them on but do not keep them. */
const EVENT_KIND = 22117;
/** Kinds 30000-39999 are kept, one per sender and 'd' tag, so the newest replaces the one before. */
export const KEPT_KIND = 30078;
const KEEP_FOR_S = 10 * 24 * 3600;
const RETRY_MIN_MS = 1000;
const RETRY_MAX_MS = 20_000;
/** A relay that usually confirms messages and has not for this long is a dead connection. */
const UNANSWERED_MS = 6000;
/** After this long in the background, connections are opened afresh instead of trusted. */
const STALE_AFTER_MS = 20_000;
const MAX_MESSAGE_CHARS = 16_000;

export interface Transport {
  /**
   * 'state' is repeated to relays that connect late, 'kept' also waits on the relays for a friend
   * who is away, and 'signal' is sent once.
   */
  send(text: string, how?: 'state' | 'kept' | 'signal'): void;
  /** `kept` is true for a message that waited on a relay, which may be older than others. */
  onMessage(handler: (text: string, kept: boolean) => void): void;
  /** Reports how many relays are connected right now. */
  onStatus(handler: (connected: number) => void): void;
  /** Reconnects at once, for when the phone wakes up or gets its network back. */
  wake(): void;
  close(): void;
}

const encoder = new TextEncoder();
export const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
export const sha256 = async (text: string) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)));

export function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

export const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/** The secret part of an invite link. */
export function createRoomSecret(): string {
  return toBase64(crypto.getRandomValues(new Uint8Array(16)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export const isRoomSecret = (value: unknown): value is string =>
  typeof value === 'string' && /^[A-Za-z0-9_-]{22}$/.test(value);

/** Compares this phone's clock with the web server's. Many phones are minutes off. */
export async function measureClockOffset(url: string): Promise<number> {
  try {
    const response = await fetch(url, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(4000) });
    const server = Date.parse(response.headers.get('date') ?? '');
    const offset = server - Date.now();
    return Number.isFinite(offset) && Math.abs(offset) > 30_000 ? offset : 0;
  } catch {
    return 0;
  }
}

export interface SignedEvent {
  id: string;
  pubkey: string;
  created_at: number;
  kind: number;
  tags: string[][];
  content: string;
  sig: string;
}

export function createSigner(secretKey: Uint8Array) {
  const publicKey = toHex(schnorr.getPublicKey(secretKey));
  const sign = async (kind: number, tags: string[][], content: string, created: number): Promise<SignedEvent> => {
    const id = await sha256(JSON.stringify([0, publicKey, created, kind, tags, content]));
    const sig = await schnorr.signAsync(id, secretKey);
    return { id: toHex(id), pubkey: publicKey, created_at: created, kind, tags, content, sig: toHex(sig) };
  };
  return { publicKey, sign };
}

export async function encrypt(key: CryptoKey, plain: Uint8Array): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new Uint8Array(plain)));
  const packed = new Uint8Array(iv.length + sealed.length);
  packed.set(iv);
  packed.set(sealed, iv.length);
  return toBase64(packed);
}

/** Throws when the text was not made with this key. */
export async function decrypt(key: CryptoKey, content: string): Promise<Uint8Array> {
  const data = fromBase64(content);
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12)));
}

export const importKey = (bytes: Uint8Array): Promise<CryptoKey> =>
  crypto.subtle.importKey('raw', new Uint8Array(bytes), 'AES-GCM', false, ['encrypt', 'decrypt']);

export function openRelayRoom(
  secret: string,
  urls: string[] = RELAY_URLS,
  spares: string[] = SPARE_RELAY_URLS,
  /** How far this phone's clock is from the real time. Relays refuse messages dated wrongly. */
  clockOffset: Promise<number> = Promise.resolve(0),
  /** Identifies this player after a restart, so their kept message replaces the one before. */
  seat = '',
): Transport {
  let messageHandler: (text: string, kept: boolean) => void = () => {};
  let statusHandler: (connected: number) => void = () => {};
  let closed = false;
  const seen = new Set<string>();
  /** The newest message of each kind. Each holds the whole game, so a late relay needs no more. */
  const outbox = new Map<number, string>();
  let lastKeptAt = 0;

  // The relay only ever sees a hash of the secret and scrambled text, signed with a throwaway key
  const signer = createSigner(utils.randomSecretKey());
  const setup = (async () => {
    const [room, keyBytes, seatKey] = await Promise.all([
      sha256(`arcane-room:${secret}`),
      sha256(`arcane-key:${secret}`),
      sha256(`arcane-seat:${secret}:${seat}`),
    ]);
    return { room: toHex(room).slice(0, 40), key: await importKey(keyBytes), seatSigner: createSigner(seatKey) };
  })();

  interface Link {
    url: string;
    socket: WebSocket | null;
    open: boolean;
    retryMs: number;
    timer: ReturnType<typeof setTimeout> | null;
    /** Set once this relay has confirmed a message, so its silence means something. */
    confirms: boolean;
    unansweredSince: number | null;
    heardAt: number;
  }
  const toLink = (url: string): Link => ({
    url,
    socket: null,
    open: false,
    retryMs: RETRY_MIN_MS,
    timer: null,
    confirms: false,
    unansweredSince: null,
    heardAt: Date.now(),
  });
  const links: Link[] = urls.map(toLink);
  const report = () => {
    if (!closed) statusHandler(links.filter((l) => l.open).length);
  };

  async function receive(raw: unknown): Promise<void> {
    if (typeof raw !== 'string' || raw.length > MAX_MESSAGE_CHARS * 2) return;
    let frame: unknown;
    try {
      frame = JSON.parse(raw);
    } catch {
      return;
    }
    if (!Array.isArray(frame) || frame[0] !== 'EVENT') return;
    const event = frame[2] as Partial<Record<keyof SignedEvent, unknown>> | undefined;
    if (typeof event?.id !== 'string' || typeof event.content !== 'string') return;
    if (event.pubkey === signer.publicKey || seen.has(event.id)) return;
    try {
      const { key, seatSigner } = await setup;
      if (event.pubkey === seatSigner.publicKey) return;
      const plain = await decrypt(key, event.content);
      if (closed || seen.has(event.id)) return; // the same message arrives once per relay
      seen.add(event.id);
      if (seen.size > 500) seen.delete(seen.values().next().value as string);
      messageHandler(new TextDecoder().decode(plain), event.kind === KEPT_KIND);
    } catch {
      // Not from someone who has the invite link
    }
  }

  function connect(link: Link): void {
    if (closed || link.socket) return;
    if (link.timer) clearTimeout(link.timer);
    link.timer = null;
    let socket: WebSocket;
    try {
      socket = new WebSocket(link.url);
    } catch {
      return;
    }
    link.socket = socket;
    link.unansweredSince = null;
    link.heardAt = Date.now();
    socket.onopen = async () => {
      const { room } = await setup;
      if (link.socket !== socket || closed) return;
      socket.send(JSON.stringify(['REQ', 'game', { kinds: [EVENT_KIND, KEPT_KIND], '#x': [room] }]));
      link.open = true;
      link.retryMs = RETRY_MIN_MS;
      report();
      for (const event of outbox.values()) socket.send(event);
    };
    socket.onmessage = (e) => {
      link.heardAt = Date.now();
      link.unansweredSince = null;
      if (typeof e.data === 'string' && e.data.startsWith('["OK"')) link.confirms = true;
      void receive(e.data);
    };
    socket.onclose = () => {
      if (link.socket !== socket) return;
      link.socket = null;
      link.open = false;
      report();
      if (closed) return;
      link.timer = setTimeout(() => connect(link), link.retryMs);
      link.retryMs = Math.min(RETRY_MAX_MS, link.retryMs * 2);
    };
  }
  for (const link of links) connect(link);

  /** Drops a connection that only looks open and starts a new one. */
  function reconnect(link: Link): void {
    const old = link.socket;
    link.socket = null;
    link.open = false;
    link.retryMs = RETRY_MIN_MS;
    old?.close();
    connect(link);
  }
  const healthTimer = setInterval(() => {
    const dead = links.filter(
      (l) => l.open && l.confirms && l.unansweredSince !== null && Date.now() - l.unansweredSince > UNANSWERED_MS,
    );
    for (const link of dead) reconnect(link);
    if (dead.length > 0) report();
  }, 2000);

  const spareTimer = setTimeout(() => {
    if (links.filter((l) => l.open).length >= 2) return;
    const added = spares.map(toLink);
    links.push(...added);
    for (const link of added) connect(link);
  }, SPARES_AFTER_MS);

  return {
    send(text, how = 'state') {
      void (async () => {
        const { room, key, seatSigner } = await setup;
        const now = Math.floor((Date.now() + (await clockOffset)) / 1000);
        const content = await encrypt(key, encoder.encode(text));
        const pass = (event: SignedEvent) => {
          if (closed) return;
          const frame = JSON.stringify(['EVENT', event]);
          if (how !== 'signal') outbox.set(event.kind, frame);
          for (const link of links) {
            if (link.open && link.socket?.readyState === WebSocket.OPEN) {
              link.socket.send(frame);
              link.unansweredSince ??= Date.now();
            }
          }
        };
        pass(await signer.sign(EVENT_KIND, [['x', room]], content, now));
        if (how !== 'kept') return;
        // Relays keep the one with the later second, so two in the same second must differ
        lastKeptAt = Math.max(now, lastKeptAt + 1);
        const tags = [['d', `${room}:g`], ['x', room], ['expiration', String(now + KEEP_FOR_S)]];
        pass(await seatSigner.sign(KEPT_KIND, tags, content, lastKeptAt));
      })().catch(() => {});
    },
    onMessage(handler) {
      messageHandler = handler;
    },
    onStatus(handler) {
      statusHandler = handler;
      report();
    },
    wake() {
      for (const link of links) {
        // A socket from before the phone slept can look open while being dead
        const closed = link.socket !== null && link.socket.readyState > WebSocket.OPEN;
        const stale = link.open && Date.now() - link.heardAt > STALE_AFTER_MS;
        if (closed || stale || !link.socket) reconnect(link);
      }
      report();
    },
    close() {
      closed = true;
      clearTimeout(spareTimer);
      clearInterval(healthTimer);
      for (const link of links) {
        if (link.timer) clearTimeout(link.timer);
        link.socket?.close();
        link.socket = null;
      }
    },
  };
}
