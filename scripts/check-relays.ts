/** Checks which public relays really carry a live-game message:  npx tsx scripts/check-relays.ts */
import { createRoomSecret, openRelayRoom, RELAY_URLS, SPARE_RELAY_URLS } from '../src/live/relay';

const WAIT_MS = 12_000;
const results = await Promise.all(
  [...RELAY_URLS, ...SPARE_RELAY_URLS].map(async (url) => {
    const secret = createRoomSecret();
    const a = openRelayRoom(secret, [url], []);
    const b = openRelayRoom(secret, [url], []);
    let connected = 0;
    b.onStatus((n) => (connected = Math.max(connected, n)));
    let sentAt = 0;
    const times: number[] = [];
    b.onMessage(() => times.push(Date.now() - sentAt));
    const started = Date.now();
    while (Date.now() - started < WAIT_MS && times.length < 5) {
      sentAt = Date.now();
      a.send(`hello ${sentAt}`);
      await new Promise((r) => setTimeout(r, 1200));
    }
    a.close();
    b.close();
    const typical = times.sort((x, y) => x - y)[Math.floor(times.length / 2)];
    return `${url.padEnd(28)} ${connected ? 'connected' : 'NO CONNECTION'}  delivered ${times.length}  typical ${typical ?? '-'} ms`;
  }),
);
console.log(results.join('\n'));
process.exit(0);
