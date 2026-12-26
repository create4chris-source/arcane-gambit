import assert from 'node:assert/strict';
import { test } from 'node:test';
import { POST } from '../../api/push';
import { createGuestSession, createHostSession, createStrangerSession, LiveGame, type LiveSession } from './game';
import { findStranger, type Match } from './lobby';
import { createPushKey, isPushTarget, isPushUrl, sendAlert, signPush, type PushTarget } from './push';
import { createRoomSecret, type Transport } from './relay';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(check: () => boolean, label: string, ms = 9000) {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > ms) throw new Error(`Timed out: ${label}`);
    await wait(10);
  }
}

/** A room that hands each seat's kept message to whoever joins later, as relays do. */
function createMailRoom() {
  const seats = new Set<{ name: string; handler: (text: string, kept: boolean) => void }>();
  const kept = new Map<string, string>();
  const heard: string[] = [];
  const join = (name: string): Transport => {
    const seat = { name, handler: (_: string, _kept: boolean) => {} };
    seats.add(seat);
    setTimeout(() => {
      for (const [from, text] of kept) if (from !== name) seat.handler(text, true);
    }, 5);
    return {
      send(text, how) {
        heard.push(text);
        if (how === 'kept') kept.set(name, text);
        for (const other of seats) if (other !== seat) setTimeout(() => other.handler(text, false), 1);
      },
      onMessage: (handler) => (seat.handler = handler),
      onStatus: (handler) => handler(1),
      wake: () => {},
      close: () => seats.delete(seat),
    };
  };
  return { join, kept, heard };
}

const copy = (s: LiveSession) => JSON.parse(JSON.stringify(s)) as LiveSession;
const target = async (): Promise<PushTarget> => ({ url: 'https://fcm.googleapis.com/fcm/send/abc', ...(await createPushKey()) });

test('two friends who are never online together can play without a clock', async () => {
  const room = createMailRoom();
  const secret = createRoomSecret();
  let host = copy(createHostSession(secret, { name: 'Ada', color: 'w', timeControl: 'none' }));
  let guest = copy(createGuestSession(secret, 'Bola'));
  const visit = async (who: 'host' | 'guest', check: (g: LiveGame) => boolean, move?: string) => {
    const game = new LiveGame(who === 'host' ? host : guest, room.join(who), (s) => {
      if (who === 'host') host = copy(s);
      else guest = copy(s);
    });
    await until(() => check(game), `${who} ${move ?? ''}`);
    if (move) assert.equal(game.play(move), true, move);
    await wait(10);
    const snapshot = game.getSnapshot();
    game.close();
    return snapshot;
  };
  await visit('host', () => true);
  await visit('guest', () => true);
  await visit('host', (g) => g.getSnapshot().phase === 'playing', 'e2e4');
  await visit('guest', (g) => g.getSnapshot().moves.length === 1, 'e7e5');
  await visit('host', (g) => g.getSnapshot().moves.length === 2, 'g1f3');
  const last = await visit('guest', (g) => g.getSnapshot().moves.length === 3, 'b8c6');
  assert.deepEqual(last.moves, ['e2e4', 'e7e5', 'g1f3', 'b8c6']);
  assert.equal(last.canClaimWin, false, 'being away is not leaving');
});

test('an old kept message does not stop a newer one from filling the gap', async () => {
  const room = createMailRoom();
  const secret = createRoomSecret();
  let saved: LiveSession | null = null;
  const host = new LiveGame(createHostSession(secret, { name: 'Ada', color: 'w', timeControl: 'none' }), room.join('host'));
  const guest = new LiveGame(createGuestSession(secret, 'Bola'), room.join('guest'), (s) => (saved = copy(s)));
  await until(() => guest.getSnapshot().phase === 'playing', 'start');
  const stale = room.kept.get('host') as string;
  host.play('e2e4');
  await until(() => guest.getSnapshot().moves.length === 1, 'e4');
  const before = copy(saved as unknown as LiveSession);
  guest.play('e7e5');
  await until(() => host.getSnapshot().moves.length === 2, 'e5');
  guest.close();
  host.play('g1f3');
  const newest = room.kept.get('host') as string;
  let deliver: (text: string, kept: boolean) => void = () => {};
  const back = new LiveGame(before, {
    send: () => {}, onMessage: (h) => (deliver = h), onStatus: () => {}, wake: () => {}, close: () => {},
  });
  deliver(stale, true);
  deliver(newest, true);
  assert.equal(back.getSnapshot().moves.length, 3);
  host.close();
  back.close();
});

test('a friend is alerted only when their phone does not answer', { timeout: 30_000 }, async () => {
  const room = createMailRoom();
  const secret = createRoomSecret();
  const alerts: PushTarget[] = [];
  const alert = async (t: PushTarget) => alerts.push(t) > 0;
  const host = new LiveGame(createHostSession(secret, { name: 'Ada', color: 'w', timeControl: 'none' }), room.join('host'), undefined, alert);
  const guest = new LiveGame(createGuestSession(secret, 'Bola'), room.join('guest'));
  await until(() => guest.getSnapshot().phase === 'playing', 'start');
  const address = await target();
  guest.setPush(address);
  assert.equal(guest.getSnapshot().alertsOn, true);
  await wait(20);
  host.play('e2e4');
  await wait(50);
  host.sleep();
  assert.equal(alerts.length, 0, 'the friend is here');
  guest.play('e7e5');
  await until(() => host.getSnapshot().moves.length === 2, 'reply');
  guest.close();
  host.play('g1f3');
  host.sleep();
  await until(() => host.getSnapshot().friendAlert === 'sent', 'alert');
  assert.deepEqual(alerts, [address]);
  host.close();
});

test('strangers get no names, no kept messages and the same colours on both sides', async () => {
  const room = createMailRoom();
  const secret = createRoomSecret();
  const host = new LiveGame(createStrangerSession(secret, 'host'), room.join('host'));
  const guest = new LiveGame({ ...createStrangerSession(secret, 'guest'), myName: 'Rude words' }, room.join('guest'));
  await until(() => host.getSnapshot().phase === 'playing' && guest.getSnapshot().phase === 'playing', 'start');
  assert.notEqual(host.getSnapshot().myColor, guest.getSnapshot().myColor);
  assert.equal(host.getSnapshot().friendName, 'Opponent');
  assert.equal(host.getSnapshot().timeControl, '10+0');
  assert.equal(room.kept.size, 0);
  host.close();
  guest.close();
});

test('people looking for a game are paired up, each pair with its own secret', { timeout: 30_000 }, async () => {
  const room = createMailRoom();
  const matches: { who: number; match: Match }[] = [];
  const stops = [1000, 1500, 1040, 1480].map((elo, who) =>
    findStranger(room.join(`p${who}`), elo, (match) => matches.push({ who, match }), 10),
  );
  await until(() => matches.length === 4, 'all matched', 20_000);
  const pairs = new Map<string, Match['role'][]>();
  for (const { match } of matches) pairs.set(match.secret, [...(pairs.get(match.secret) ?? []), match.role]);
  assert.equal(pairs.size, 2);
  for (const roles of pairs.values()) assert.deepEqual([...roles].sort(), ['guest', 'host']);
  for (const secret of pairs.keys()) assert.ok(!room.heard.some((t) => t.includes(secret)), 'the secret is never sent');
  for (const stop of stops) stop();
});

test('alerts are signed correctly and go only to push services', async () => {
  const address = await target();
  assert.ok(isPushTarget(address));
  assert.equal(isPushUrl('https://example.com/x'), false);
  assert.equal(isPushUrl('https://fcm.googleapis.com.evil.com/x'), false);
  assert.equal(isPushUrl('http://fcm.googleapis.com/x'), false);

  const authorization = await signPush(address);
  const [, token, key] = authorization.match(/^vapid t=(.+), k=(.+)$/) as RegExpMatchArray;
  const [head, claims, signature] = token.split('.');
  const publicKey = await crypto.subtle.importKey('raw', Buffer.from(key, 'base64url'), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  assert.ok(
    await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, publicKey, Buffer.from(signature, 'base64url'), Buffer.from(`${head}.${claims}`)),
  );
  assert.equal(JSON.parse(Buffer.from(claims, 'base64url').toString()).aud, 'https://fcm.googleapis.com');

  const calls: { url: string; init?: RequestInit }[] = [];
  const original = globalThis.fetch;
  const call = (body: unknown) => POST(new Request('https://x/api/push', { method: 'POST', body: JSON.stringify(body) }));
  try {
    globalThis.fetch = (async (url: URL | string, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      return new Response(null, { status: 201 });
    }) as typeof fetch;
    assert.equal((await call({ url: 'https://example.com/', authorization })).status, 400);
    assert.equal((await call({ url: 'https://fcm.googleapis.com@example.com/', authorization })).status, 400);
    assert.equal((await call({ url: address.url, authorization: 'Bearer x' })).status, 400);
    assert.equal((await call(null)).status, 400);
    assert.equal(calls.length, 0);
    const sent = await call({ url: address.url, authorization });
    assert.equal(sent.status, 204);
    assert.equal(sent.headers.get('Access-Control-Allow-Origin'), '*');
    assert.equal(calls[0].url, address.url);

    // The app's own request is one the function accepts
    globalThis.fetch = (async (url: string | URL, init: RequestInit) =>
      String(url).endsWith('/api/push') ? POST(new Request(url, { method: 'POST', body: init.body })) : new Response(null, { status: 201 })) as unknown as typeof fetch;
    assert.equal(await sendAlert(address), true);

    // A network that cuts off the first relay still gets the alert out through the second
    const relay = globalThis.fetch;
    const tried: string[] = [];
    globalThis.fetch = (async (url: string | URL, init: RequestInit) => {
      if (String(url).endsWith('/api/push') && tried.push(String(url)) === 1) throw new TypeError('Failed to fetch');
      return relay(url, init);
    }) as typeof fetch;
    assert.equal(await sendAlert(address), true);
    assert.equal(new Set(tried).size, 2);
  } finally {
    globalThis.fetch = original;
  }
});

test('the alert relay turns away other websites and anyone who sends too much', async () => {
  const address = await target();
  const body = JSON.stringify({ url: address.url, authorization: await signPush(address) });
  const call = async (headers: Record<string, string>) =>
    (await POST(new Request('https://x/api/push', { method: 'POST', body, headers }))).status;
  const original = globalThis.fetch;
  let passedOn = 0;
  globalThis.fetch = (async () => {
    passedOn++;
    return new Response(null, { status: 201 });
  }) as typeof fetch;
  try {
    for (const origin of ['https://evil.example', 'null', 'https://create4chris-source.github.io.evil.example', 'http://arcane-gambit.vercel.app']) {
      assert.equal(await call({ origin }), 403, origin);
    }
    assert.equal(passedOn, 0);
    for (const origin of ['https://create4chris-source.github.io', 'https://arcane-gambit.vercel.app', 'http://localhost:3000']) {
      assert.equal(await call({ origin }), 204, origin);
    }
    for (let i = 0; i < 60; i++) assert.equal(await call({ 'x-real-ip': '192.0.2.1' }), 204);
    assert.equal(await call({ 'x-real-ip': '192.0.2.1' }), 429);
    assert.equal(await call({ 'x-real-ip': '192.0.2.2' }), 204, 'others are not held up');
  } finally {
    globalThis.fetch = original;
  }
});
