/** Reads and writes messages that stay on the relays, over short connections. */
import type { SignedEvent } from './relay';

/** Relays that keep messages for months and accept them without an account. */
export const STORE_URLS = [
  'wss://nos.lol',
  'wss://relay.primal.net',
  'wss://nostr.mom',
  'wss://relay.nostr.net',
  'wss://relay.snort.social',
];
const TIMEOUT_MS = 12_000;
/** Relays limit how fast one phone may write. */
const WRITE_GAP_MS = 120;

export interface RelayContents {
  url: string;
  events: SignedEvent[];
}

function withSocket<T>(url: string, fallback: T, run: (socket: WebSocket, finish: (value: T) => void) => void, ms = TIMEOUT_MS): Promise<T> {
  return new Promise((resolve) => {
    let socket: WebSocket;
    try {
      socket = new WebSocket(url);
    } catch {
      resolve(fallback);
      return;
    }
    const finish = (value: T) => {
      clearTimeout(timer);
      socket.onclose = null;
      socket.close();
      resolve(value);
    };
    const timer = setTimeout(() => finish(fallback), ms);
    socket.onclose = () => finish(fallback);
    socket.onopen = () => run(socket, finish);
  });
}

/** What each reachable relay holds from one sender. Relays that did not answer are left out. */
export async function readStored(kind: number, author: string, urls = STORE_URLS): Promise<RelayContents[]> {
  const results = await Promise.all(
    urls.map((url) =>
      withSocket<RelayContents | null>(url, null, (socket, finish) => {
        const events: SignedEvent[] = [];
        socket.onmessage = (e) => {
          try {
            const frame = JSON.parse(String(e.data)) as unknown[];
            if (frame[0] === 'EVENT') events.push(frame[2] as SignedEvent);
            else if (frame[0] === 'EOSE') finish({ url, events });
            else if (frame[0] === 'CLOSED') finish(null);
          } catch {
            // Not a message this app understands
          }
        };
        socket.send(JSON.stringify(['REQ', 's', { kinds: [kind], authors: [author], limit: 200 }]));
      }),
    ),
  );
  return results.filter((r) => r !== null);
}

/** Returns how many of the events the relay confirmed. */
export function writeStored(url: string, events: SignedEvent[]): Promise<number> {
  let confirmed = 0;
  let answers = 0;
  if (events.length === 0) return Promise.resolve(0);
  return withSocket<number>(
    url,
    0,
    (socket, finish) => {
      socket.onmessage = (e) => {
        if (typeof e.data !== 'string' || !e.data.startsWith('["OK"')) return;
        if ((JSON.parse(e.data) as unknown[])[2] === true) confirmed++;
        if (++answers === events.length) finish(confirmed);
      };
      events.forEach((event, i) => {
        setTimeout(() => {
          if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(['EVENT', event]));
        }, i * WRITE_GAP_MS);
      });
    },
    TIMEOUT_MS + events.length * WRITE_GAP_MS,
  );
}
