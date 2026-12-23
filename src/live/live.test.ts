import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canWinOnTime, formatClock, getTimeControl } from '../chess/clock';
import { createGuestSession, createHostSession, LiveGame, type LiveSession } from './game';
import { createRoomSecret, isRoomSecret, openRelayRoom, type Transport } from './relay';

/** A room that can lose, repeat and delay messages. */
function createRoom(dropRate = 0) {
  const seats = new Set<{ handler: (text: string, kept: boolean) => void; online: boolean }>();
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const join = (): Transport & { setOnline: (online: boolean) => void } => {
    const seat = { handler: (_: string, _kept: boolean) => {}, online: true };
    seats.add(seat);
    return {
      send(text) {
        if (!seat.online) return;
        for (const target of seats) {
          if (target === seat) continue;
          const copies = random() < dropRate ? 0 : random() < dropRate ? 2 : 1;
          for (let i = 0; i < copies; i++) {
            setTimeout(() => target.online && target.handler(text, false), random() * (dropRate ? 60 : 2));
          }
        }
      },
      onMessage: (handler) => (seat.handler = handler),
      onStatus: (handler) => handler(1),
      wake: () => {},
      close: () => seats.delete(seat),
      setOnline: (online) => (seat.online = online),
    };
  };
  return { join };
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(check: () => boolean, label: string, ms = 9000) {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > ms) throw new Error(`Timed out: ${label}`);
    await wait(10);
  }
}

async function startGame(options: { drop?: number; tc?: LiveSession['timeControl']; color?: 'w' | 'b' } = {}) {
  const room = createRoom(options.drop);
  const secret = createRoomSecret();
  const saved: { host?: LiveSession; guest?: LiveSession } = {};
  const copy = (s: LiveSession) => JSON.parse(JSON.stringify(s)) as LiveSession;
  const hostLink = room.join();
  const guestLink = room.join();
  const host = new LiveGame(
    createHostSession(secret, { name: 'Ada', color: options.color ?? 'w', timeControl: options.tc ?? 'none' }),
    hostLink,
    (s) => (saved.host = copy(s)),
  );
  const guest = new LiveGame(createGuestSession(secret, 'Bola'), guestLink, (s) => (saved.guest = copy(s)));
  await until(() => host.getSnapshot().phase === 'playing' && guest.getSnapshot().phase === 'playing', 'start');
  return { room, secret, host, guest, hostLink, guestLink, saved };
}

const MATE = ['e2e4', 'e7e5', 'd1h5', 'b8c6', 'f1c4', 'g8f6', 'h5f7'];

test('two players join, see names and colours, and play to checkmate', async () => {
  const { host, guest } = await startGame({ color: 'b' });
  assert.equal(guest.getSnapshot().myColor, 'w');
  assert.equal(guest.getSnapshot().friendName, 'Ada');
  assert.equal(host.getSnapshot().friendName, 'Bola');
  assert.equal(host.play('e7e5'), false, 'not their turn');
  assert.equal(guest.play('e2e5'), false, 'illegal');
  for (const [i, uci] of MATE.entries()) {
    const [mover, watcher] = i % 2 === 0 ? [guest, host] : [host, guest];
    assert.equal(mover.play(uci), true);
    await until(() => watcher.getSnapshot().moves.length === i + 1, uci);
  }
  assert.deepEqual(host.getSnapshot().end, { winner: 'w', reason: 'checkmate' });
  assert.deepEqual(guest.getSnapshot().end, { winner: 'w', reason: 'checkmate' });
  host.close();
  guest.close();
});

test('a third person with the link is told the game is full', async () => {
  const { room, secret, host, guest } = await startGame();
  const extra = new LiveGame(createGuestSession(secret, 'Chidi'), room.join());
  await until(() => extra.getSnapshot().phase === 'full', 'full');
  assert.equal(host.getSnapshot().friendName, 'Bola');
  for (const g of [host, guest, extra]) g.close();
});

test('lost, repeated and out-of-order messages do not break the game', { timeout: 60_000 }, async () => {
  const { host, guest } = await startGame({ drop: 0.35 });
  for (const [i, uci] of MATE.entries()) {
    const [mover, watcher] = i % 2 === 0 ? [host, guest] : [guest, host];
    assert.equal(mover.play(uci), true);
    // The regular heartbeat repairs a lost move; wake() stands in for it here to keep the test short
    const nudge = setInterval(() => mover.wake(), 120);
    await until(() => watcher.getSnapshot().moves.length === i + 1, uci);
    clearInterval(nudge);
  }
  assert.deepEqual(guest.getSnapshot().moves, MATE);
  host.close();
  guest.close();
});

test('a move lost on the way is sent again within seconds', async () => {
  const { host, guest, hostLink } = await startGame();
  hostLink.setOnline(false);
  assert.equal(host.play('e2e4'), true);
  await wait(50);
  assert.equal(guest.getSnapshot().moves.length, 0);
  hostLink.setOnline(true);
  await until(() => guest.getSnapshot().moves.length === 1, 'the repeat', 4000);
  host.close();
  guest.close();
});

test('a phone that restarts picks the game up, even if its last move was not saved', async () => {
  const { room, host, guest, saved } = await startGame({ tc: '5+0' });
  host.play('e2e4');
  await until(() => guest.getSnapshot().moves.length === 1, 'e4');
  const old = JSON.parse(JSON.stringify(saved.guest)) as LiveSession;
  guest.play('e7e5');
  await until(() => host.getSnapshot().moves.length === 2, 'e5');
  guest.close();
  host.play('g1f3');
  const back = new LiveGame(old, room.join());
  await until(() => back.getSnapshot().moves.length === 3, 'resync');
  assert.equal(back.play('b8c6'), true);
  await until(() => host.getSnapshot().moves.length === 4, 'Nc6');
  host.close();
  back.close();
});

test('the friend cannot play my moves for me', async () => {
  const { host, guest, guestLink } = await startGame();
  guestLink.send(
    JSON.stringify({ v: 1, from: 'x', n: 9e15, name: 'x', game: 1, moves: ['f2f3', 'e7e5'], clock: [0, 0] }),
  );
  await wait(30);
  assert.equal(host.getSnapshot().moves.length, 0);
  host.close();
  guest.close();
});

test('clocks start after both first moves, add the bonus, and running out loses', async () => {
  const { host, guest, saved } = await startGame({ tc: '3+2' });
  host.play('e2e4');
  await until(() => guest.getSnapshot().moves.length === 1, 'e4');
  guest.play('e7e5');
  await until(() => host.getSnapshot().moves.length === 2, 'e5');
  assert.equal(host.timeLeft('b'), 180_000);
  await wait(60);
  assert.ok(host.timeLeft('w') < 180_000);
  host.play('g1f3');
  assert.ok(host.timeLeft('w') > 181_500 && host.timeLeft('w') < 182_000);
  host.close();
  guest.close();

  const nearlyOut = { ...(saved.host as LiveSession), moves: ['e2e4', 'e7e5'], clock: { w: 200, b: 9000 }, turnStartedAt: Date.now() };
  const late = new LiveGame(nearlyOut, createRoom().join());
  await until(() => late.getSnapshot().phase === 'over', 'flag');
  assert.deepEqual(late.getSnapshot().end, { winner: 'b', reason: 'time' });
  late.close();
});

test('draw offers, resignation and rematch with colours swapped', async () => {
  const { host, guest } = await startGame();
  host.offerDraw();
  await until(() => guest.getSnapshot().drawOffer === 'theirs', 'offer');
  host.play('e2e4');
  await until(() => guest.getSnapshot().moves.length === 1, 'e4');
  assert.equal(guest.getSnapshot().drawOffer, null, 'a move withdraws the offer');
  guest.offerDraw();
  await until(() => host.getSnapshot().drawOffer === 'theirs', 'offer back');
  host.offerDraw();
  await until(() => guest.getSnapshot().phase === 'over', 'agreed');
  assert.deepEqual(guest.getSnapshot().end, { winner: null, reason: 'agreed' });

  guest.requestRematch();
  await until(() => host.getSnapshot().rematch === 'theirs', 'rematch asked');
  host.requestRematch();
  await until(() => guest.getSnapshot().gameNumber === 2 && host.getSnapshot().gameNumber === 2, 'rematch');
  assert.equal(host.getSnapshot().myColor, 'b');
  assert.equal(guest.getSnapshot().phase, 'playing');
  guest.resign();
  await until(() => host.getSnapshot().phase === 'over', 'resign');
  assert.deepEqual(host.getSnapshot().end, { winner: 'b', reason: 'resign' });
  host.close();
  guest.close();
});

test('invite secrets are random and checked', () => {
  const a = createRoomSecret();
  assert.ok(isRoomSecret(a));
  assert.notEqual(a, createRoomSecret());
  assert.equal(isRoomSecret('short'), false);
});

test('clock helpers', () => {
  assert.equal(formatClock(300_000), '5:00');
  assert.equal(formatClock(61_000), '1:01');
  assert.equal(formatClock(9_840), '0:09.8');
  assert.equal(formatClock(-5), '0:00.0');
  assert.equal(getTimeControl('none'), null);
  assert.equal(getTimeControl('bogus'), null);
  assert.equal(canWinOnTime('4k3/8/8/8/8/8/8/4K2N w - - 0 1', 'w'), false);
  assert.equal(canWinOnTime('4k3/8/8/8/8/8/8/4K2P w - - 0 1', 'w'), true);
  assert.equal(canWinOnTime('4k3/8/8/8/8/8/8/4K2P w - - 0 1', 'b'), false);
});

test('a friend cannot claim a result the game does not support', async () => {
  const { host, guest } = await startGame({ tc: '5+0' });
  assert.equal(host.play('e2e4'), true);
  await until(() => guest.getSnapshot().moves.length === 1, 'first move');
  // A changed app could send anything, so write the false claims straight into the guest's session
  const cheat = guest as unknown as { session: LiveSession; send: () => void };
  for (const reason of ['checkmate', 'time', 'resign', 'agreed'] as const) {
    cheat.session.end = { winner: reason === 'agreed' ? null : 'b', reason };
    cheat.send();
    await wait(20);
    assert.equal(host.getSnapshot().end, null, reason);
  }
  cheat.session.end = null;
  cheat.session.clock = { w: 300_000, b: 9_000_000 };
  assert.equal(guest.play('e7e5'), true);
  await until(() => host.getSnapshot().moves.length === 2, 'reply');
  assert.ok(host.timeLeft('b') <= 300_000, 'extra time is not accepted');
  guest.resign();
  await until(() => host.getSnapshot().phase === 'over', 'a real resignation still counts');
  assert.equal(host.getSnapshot().end?.winner, 'w');
  host.close();
  guest.close();
});

test('a friend cannot win by saying that I left while I am here', async () => {
  const { host, guest } = await startGame({ tc: '5+0' });
  assert.equal(host.play('e2e4'), true);
  await until(() => guest.getSnapshot().moves.length === 1, 'first move');
  const cheat = guest as unknown as { session: LiveSession; send: () => void };
  cheat.session.end = { winner: 'b', reason: 'left' };
  cheat.send();
  await wait(700);
  assert.equal(host.getSnapshot().end, null);
  assert.equal(host.getSnapshot().phase, 'playing');
  // The friend's app has stopped playing, so I can end the game instead of waiting for nothing
  assert.equal(host.getSnapshot().canClaimWin, false);
  (host as unknown as { refusedAt: number }).refusedAt -= 11_000;
  await until(() => host.getSnapshot().canClaimWin, 'a way out');
  host.claimWin();
  assert.deepEqual(host.getSnapshot().end, { winner: 'w', reason: 'left' });
  host.close();
  guest.close();
});

test('a phone that really was away accepts that it lost', async () => {
  for (const how of ['asleep', 'offline', 'closed'] as const) {
    const { host, guest, secret, room, saved } = await startGame({ tc: '5+0' });
    assert.equal(host.play('e2e4'), true);
    await until(() => guest.getSnapshot().moves.length === 1, 'first move');
    let me = host;
    const inside = (game: LiveGame) => game as unknown as { presentAt: number; connected: number };
    if (how === 'asleep') inside(host).presentAt = Date.now() - 70_000; // no timer ran in that time
    if (how === 'offline') Object.assign(inside(host), { presentAt: Date.now() - 70_000, connected: 0 });
    if (how === 'closed') {
      host.close();
      me = new LiveGame({ ...saved.host!, secret, updatedAt: Date.now() - 70_000 }, room.join());
    }
    if (how === 'offline') inside(me).connected = 1; // back again
    const claimer = guest as unknown as { session: LiveSession; send: () => void };
    claimer.session.end = { winner: 'b', reason: 'left' };
    claimer.send();
    await until(() => me.getSnapshot().phase === 'over', how);
    assert.deepEqual(me.getSnapshot().end, { winner: 'b', reason: 'left' }, how);
    me.close();
    guest.close();
  }
});

test('without a clock, only someone who has not moved for two days has left', async () => {
  for (const [hours, accepted] of [[3, false], [49, true]] as const) {
    const { host, guest, secret, room, saved } = await startGame({ tc: 'none' });
    assert.equal(host.play('e2e4'), true);
    assert.equal(await until(() => guest.getSnapshot().moves.length === 1, 'move').then(() => guest.play('e7e5')), true);
    await until(() => host.getSnapshot().moves.length === 2, 'reply');
    host.close();
    const then = Date.now() - hours * 3600_000;
    const me = new LiveGame({ ...saved.host!, secret, updatedAt: then, turnStartedAt: then, myMoveAt: then }, room.join());
    const claimer = guest as unknown as { session: LiveSession; send: () => void };
    claimer.session.end = { winner: 'b', reason: 'left' };
    claimer.send();
    await wait(60);
    assert.equal(me.getSnapshot().phase, accepted ? 'over' : 'playing', `${hours} hours`);
    me.close();
    guest.close();
  }
});

test('a connection that stops answering is replaced, and messages use the corrected time', async () => {
  const opened: FakeSocket[] = [];
  class FakeSocket {
    static OPEN = 1;
    readyState = 0;
    onopen: () => void = () => {};
    onmessage: (e: { data: string }) => void = () => {};
    onclose: () => void = () => {};
    answers = true;
    sent: string[] = [];
    constructor() {
      opened.push(this);
      setTimeout(() => {
        this.readyState = 1;
        this.onopen();
      }, 1);
    }
    send(text: string) {
      this.sent.push(text);
      if (this.answers && text.startsWith('["EVENT"')) setTimeout(() => this.onmessage({ data: '["OK","x",true,""]' }), 1);
    }
    close() {
      this.readyState = 3;
    }
  }
  const original = globalThis.WebSocket;
  globalThis.WebSocket = FakeSocket as unknown as typeof WebSocket;
  try {
    const room = openRelayRoom(createRoomSecret(), ['wss://a'], [], Promise.resolve(3_600_000));
    await wait(50);
    room.send('one');
    await until(() => opened[0].sent.length === 2, 'sent');
    const created = (JSON.parse(opened[0].sent[1]) as [string, { created_at: number }])[1].created_at;
    assert.ok(Math.abs(created - Date.now() / 1000 - 3600) < 5);
    opened[0].answers = false;
    room.send('two');
    await until(() => opened.length === 2 && opened[1].sent.length === 2, 'replaced and resent', 15_000);
    room.close();
  } finally {
    globalThis.WebSocket = original;
  }
});
