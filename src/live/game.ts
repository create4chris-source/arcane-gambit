import { Chess, type Color } from 'chess.js';
import { canWinOnTime, getTimeControl, isClockRunning, type TimeControlId } from '../chess/clock';
import { isPushTarget, type PushTarget } from './push';
import type { Transport } from './relay';

export type LiveEndReason =
  | 'checkmate'
  | 'stalemate'
  | 'repetition'
  | 'material'
  | 'fifty'
  | 'time'
  | 'resign'
  | 'agreed'
  | 'left';

export interface LiveEnd {
  winner: Color | null;
  reason: LiveEndReason;
}

export type LivePhase = 'waiting' | 'joining' | 'playing' | 'over' | 'full';

/** Everything needed to pick a game up again after the app was closed. */
export interface LiveSession {
  secret: string;
  role: 'host' | 'guest';
  myId: string;
  myName: string;
  friendId: string | null;
  friendName: string;
  hostColor: Color;
  timeControl: TimeControlId;
  gameNumber: number;
  moves: string[];
  clock: { w: number; b: number };
  /** When the side to move started thinking, on this phone's clock. */
  turnStartedAt: number;
  /** When I last moved, or when the game began. Missing in games saved by an older version. */
  myMoveAt?: number;
  end: LiveEnd | null;
  updatedAt: number;
  /** Matched with someone unknown: no names, nothing kept on relays, no direct connection. */
  stranger?: boolean;
  /** Lets the friend alert this phone while the app is closed. */
  myPush?: PushTarget | null;
  friendPush?: PushTarget | null;
}

export interface LiveSnapshot {
  phase: LivePhase;
  myColor: Color;
  myName: string;
  friendName: string;
  gameNumber: number;
  moves: string[];
  timeControl: TimeControlId;
  end: LiveEnd | null;
  /** Whether this phone has reached any relay. */
  connected: boolean;
  friendOnline: boolean;
  /** Set once the friend has been gone long enough to end the game without them. */
  canClaimWin: boolean;
  drawOffer: 'mine' | 'theirs' | null;
  rematch: 'mine' | 'theirs' | null;
  stranger: boolean;
  /** Whether this phone gets an alert when the friend moves. */
  alertsOn: boolean;
  /** What became of the alert to a friend who has not seen my latest move. */
  friendAlert: 'sent' | 'failed' | null;
}

/** Every message carries the sender's whole view of the game, so lost messages never matter. */
interface Message {
  v: 1;
  from: string;
  n: number;
  name: string;
  /** Host only: which guest has the seat, and the settings of the game. */
  guest?: string | null;
  hostColor?: Color;
  tc?: TimeControlId;
  game: number;
  moves: string[];
  clock: [number, number];
  end: LiveEnd | null;
  draw: boolean;
  rematch: boolean;
  push?: PushTarget | null;
}

const HEARTBEAT_MS = 12_000;
const HELLO_MS = 2500;
const RESEND_GAP_MS = 300;
/** A move the friend's phone has not confirmed goes out again this often, a few times over. */
const REPEAT_MS = 2500;
const MAX_REPEATS = 4;
const OFFLINE_AFTER_MS = 32_000;
const CLAIM_AFTER_MS = 60_000;
/** Without a clock the game may last for days, so only a friend who owes a move for this long has left. */
const CLAIM_AFTER_UNTIMED_MS = 48 * 3600_000;
/**
 * How long this phone must have been asleep or offline before a friend may say that its player left. Shorter than
 * CLAIM_AFTER_MS, because the friend counts from the last message, sent up to a heartbeat earlier.
 */
const AWAY_MS = 40_000;
/** A claim made during the absence can still arrive this long after it. */
const AWAY_GRACE_MS = 60_000;
/** A friend whose app keeps saying that I left, though I did not, has stopped playing. */
const STOPPED_AFTER_MS = 10_000;
/** A friend whose phone has not confirmed a move by now has the app closed. */
const ALERT_AFTER_MS = 6000;
/** Time a move may still be on its way after the friend's clock reads zero. */
const FLAG_GRACE_MS = 8000;
const MAX_PLIES = 600;
/** One clock for everyone looking, so nobody waits in an empty queue. */
const STRANGER_CLOCK: TimeControlId = '10+0';

const END_REASONS: LiveEndReason[] = [
  'checkmate', 'stalemate', 'repetition', 'material', 'fifty', 'time', 'resign', 'agreed', 'left',
];
const other = (color: Color): Color => (color === 'w' ? 'b' : 'w');
const isColor = (value: unknown): value is Color => value === 'w' || value === 'b';
const cleanName = (value: unknown, fallback: string): string =>
  (typeof value === 'string' ? value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 28) : '') || fallback;

function parseEnd(value: unknown): LiveEnd | null {
  const end = value as LiveEnd | null | undefined;
  if (!end || typeof end !== 'object' || !END_REASONS.includes(end.reason)) return null;
  return { winner: isColor(end.winner) ? end.winner : null, reason: end.reason };
}

function parseMessage(text: string): Message | null {
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
  if (!raw || raw.v !== 1 || typeof raw.from !== 'string' || typeof raw.n !== 'number') return null;
  if (!Array.isArray(raw.moves) || raw.moves.length > MAX_PLIES) return null;
  if (!raw.moves.every((m) => typeof m === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m))) return null;
  const clock = Array.isArray(raw.clock) ? raw.clock.map(Number) : [];
  return {
    v: 1,
    from: raw.from,
    n: raw.n,
    name: cleanName(raw.name, 'Friend'),
    guest: typeof raw.guest === 'string' ? raw.guest : null,
    hostColor: isColor(raw.hostColor) ? raw.hostColor : undefined,
    tc: (getTimeControl(raw.tc)?.id ?? 'none') as TimeControlId,
    game: typeof raw.game === 'number' ? raw.game : 0,
    moves: raw.moves as string[],
    clock: [Number.isFinite(clock[0]) ? clock[0] : 0, Number.isFinite(clock[1]) ? clock[1] : 0],
    end: parseEnd(raw.end),
    draw: raw.draw === true,
    rematch: raw.rematch === true,
    push: isPushTarget(raw.push) ? raw.push : null,
  };
}

export function createHostSession(
  secret: string,
  options: { name: string; color: Color; timeControl: TimeControlId },
): LiveSession {
  return newSession(secret, 'host', options.name, options.color, options.timeControl);
}

export function createGuestSession(secret: string, name: string): LiveSession {
  return newSession(secret, 'guest', name, 'w', 'none');
}

/** A game with someone found through the lobby. Neither side sees a name. */
export function createStrangerSession(secret: string, role: LiveSession['role']): LiveSession {
  // Both phones know the secret, so both agree on the colours
  const hostColor = secret.charCodeAt(0) % 2 ? 'w' : 'b';
  return { ...newSession(secret, role, 'You', hostColor, STRANGER_CLOCK), friendName: 'Opponent', stranger: true };
}

function newSession(
  secret: string,
  role: LiveSession['role'],
  name: string,
  hostColor: Color,
  timeControl: TimeControlId,
): LiveSession {
  const base = getTimeControl(timeControl)?.baseMs ?? 0;
  return {
    secret,
    role,
    myId: Math.random().toString(36).slice(2, 12),
    myName: cleanName(name, 'Player'),
    friendId: null,
    friendName: 'Friend',
    hostColor,
    timeControl,
    gameNumber: 0,
    moves: [],
    clock: { w: base, b: base },
    turnStartedAt: Date.now(),
    end: null,
    updatedAt: Date.now(),
  };
}

/** One seat in a live game. Two of these, joined by a transport, keep each other in step. */
export class LiveGame {
  private chess = new Chess();
  private snapshot: LiveSnapshot;
  private listeners = new Set<() => void>();
  private timer: ReturnType<typeof setInterval>;
  private resendTimer: ReturnType<typeof setTimeout> | null = null;
  private connected = 0;
  private lastHeardAt = 0;
  /** When this phone was last awake and connected. */
  private presentAt: number;
  /** When its latest long absence ended. */
  private backAt = 0;
  /** Since when the friend has been saying, wrongly, that I left. */
  private refusedAt = 0;
  private lastSentAt = 0;
  private sentCount = 0;
  private friendCount = 0;
  private full = false;
  private myDraw = false;
  private theirDraw = false;
  private myRematch = false;
  private theirRematch = false;
  /** After a restart the friend may hold moves of mine that this phone did not get to save. */
  private restored: boolean;
  /** When to alert the friend, unless their phone confirms my latest change first. */
  private alertAt: number | null = null;
  private friendAlert: LiveSnapshot['friendAlert'] = null;
  /** How often my latest change may still be repeated. Zero once the friend's phone has it. */
  private repeatsLeft = 0;

  constructor(
    private session: LiveSession,
    private readonly transport: Transport,
    private readonly persist: (session: LiveSession) => void = () => {},
    private readonly alert: (target: PushTarget) => Promise<boolean> = async () => false,
  ) {
    this.restored = session.moves.length > 0;
    this.lastHeardAt = Date.now();
    this.presentAt = session.updatedAt;
    this.rebuild();
    this.snapshot = this.describe();
    transport.onMessage((text, kept) => this.receive(text, kept));
    transport.onStatus((connected) => {
      const gained = connected > this.connected;
      this.connected = connected;
      this.notePresence();
      if (gained) this.send();
      this.publish();
    });
    this.timer = setInterval(() => this.tick(), 500);
    this.persist(this.session);
    if (session.gameNumber === 0 && session.role === 'guest') this.expectAnswer();
    this.send(true);
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): LiveSnapshot => this.snapshot;

  get myColor(): Color {
    return this.session.role === 'host' ? this.session.hostColor : other(this.session.hostColor);
  }

  /** Milliseconds left for a side right now. */
  timeLeft(color: Color): number {
    const { clock, turnStartedAt, moves, end } = this.session;
    const ticking =
      !end && this.session.gameNumber > 0 && isClockRunning(moves.length) && this.chess.turn() === color;
    return Math.max(0, clock[color] - (ticking ? Date.now() - turnStartedAt : 0));
  }

  /** Plays my move. Returns false when it is not my turn or the move is illegal. */
  play(uci: string): boolean {
    if (this.snapshot.phase !== 'playing' || this.chess.turn() !== this.myColor) return false;
    const left = this.timeLeft(this.myColor);
    if (getTimeControl(this.session.timeControl) && left <= 0) return false;
    if (!this.push(uci)) return false;
    this.stopTurn(this.myColor, left);
    this.session.myMoveAt = Date.now();
    this.restored = false;
    this.expectAnswer();
    this.changed();
    return true;
  }

  resign(): void {
    this.finish({ winner: other(this.myColor), reason: 'resign' });
  }

  /** Offers a draw, or accepts the friend's offer. */
  offerDraw(): void {
    if (this.snapshot.phase !== 'playing') return;
    if (this.theirDraw) {
      this.finish({ winner: null, reason: 'agreed' });
      return;
    }
    this.myDraw = true;
    this.changed();
  }

  declineDraw(): void {
    this.theirDraw = false;
    this.changed();
  }

  claimWin(): void {
    if (this.snapshot.canClaimWin) this.finish({ winner: this.myColor, reason: 'left' });
  }

  requestRematch(): void {
    if (!this.session.end) return;
    this.myRematch = true;
    this.startRematchIfReady();
    this.changed();
  }

  /** Shares this phone's alert address with the friend. */
  setPush(target: PushTarget | null): void {
    this.session.myPush = target;
    this.changed();
  }

  /** Called as the app goes to the background, when there may be no time left to wait. */
  sleep(): void {
    if (this.alertAt !== null) this.sendAlert();
  }

  private expectAnswer(): void {
    this.alertAt = Date.now() + ALERT_AFTER_MS;
    this.friendAlert = null;
    this.repeatsLeft = MAX_REPEATS;
  }

  private sendAlert(): void {
    this.alertAt = null;
    const target = this.session.friendPush;
    if (!target || this.session.stranger) return;
    void this.alert(target).then((ok) => {
      this.friendAlert = ok ? 'sent' : 'failed';
      this.publish();
    });
  }

  wake(): void {
    this.transport.wake();
    this.send();
  }

  close(): void {
    clearInterval(this.timer);
    if (this.resendTimer) clearTimeout(this.resendTimer);
    this.listeners.clear();
    this.transport.close();
  }

  private rebuild(): void {
    this.chess = new Chess();
    const valid: string[] = [];
    for (const uci of this.session.moves) {
      try {
        this.chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
        valid.push(uci);
      } catch {
        break;
      }
    }
    this.session.moves = valid;
  }

  private push(uci: string): boolean {
    let played: string;
    try {
      played = this.chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).lan;
    } catch {
      return false;
    }
    this.session.moves = [...this.session.moves, played];
    this.myDraw = false;
    this.theirDraw = false;
    if (this.chess.isGameOver() && !this.session.end) this.session.end = this.boardEnd();
    return true;
  }

  private boardEnd(): LiveEnd {
    if (this.chess.isCheckmate()) return { winner: other(this.chess.turn()), reason: 'checkmate' };
    if (this.chess.isStalemate()) return { winner: null, reason: 'stalemate' };
    if (this.chess.isThreefoldRepetition()) return { winner: null, reason: 'repetition' };
    if (this.chess.isInsufficientMaterial()) return { winner: null, reason: 'material' };
    return { winner: null, reason: 'fifty' };
  }

  /** Stores what the mover has left and starts the other side's turn. */
  private stopTurn(mover: Color, left: number): void {
    const control = getTimeControl(this.session.timeControl);
    const bonus = control && this.session.moves.length > 2 ? control.incrementMs : 0;
    this.session.clock = { ...this.session.clock, [mover]: left + bonus };
    this.session.turnStartedAt = Date.now();
  }

  private finish(end: LiveEnd): void {
    if (this.snapshot.phase !== 'playing' || this.session.end) return;
    const turn = this.chess.turn();
    this.session.clock = { ...this.session.clock, [turn]: this.timeLeft(turn) };
    this.session.end = end;
    this.myDraw = false;
    this.theirDraw = false;
    this.expectAnswer();
    this.changed();
  }

  private startGame(gameNumber: number, hostColor: Color, timeControl: TimeControlId): void {
    const base = getTimeControl(timeControl)?.baseMs ?? 0;
    Object.assign(this.session, {
      gameNumber,
      hostColor,
      timeControl,
      moves: [],
      clock: { w: base, b: base },
      turnStartedAt: Date.now(),
      myMoveAt: Date.now(),
      end: null,
    });
    this.chess = new Chess();
    this.refusedAt = 0;
    this.myDraw = this.theirDraw = this.myRematch = this.theirRematch = false;
    this.restored = false;
  }

  private startRematchIfReady(): void {
    if (this.session.role !== 'host' || !this.myRematch || !this.theirRematch) return;
    this.startGame(this.session.gameNumber + 1, other(this.session.hostColor), this.session.timeControl);
  }

  private receive(text: string, kept = false): void {
    const message = parseMessage(text);
    if (!message || message.from === this.session.myId) return;
    this.notePresence();
    const isHost = this.session.role === 'host';

    if (isHost) {
      if (!this.session.friendId) {
        this.session.friendId = message.from;
        this.startGame(1, this.session.hostColor, this.session.timeControl);
        this.heard(message);
        this.changed();
        return;
      }
      if (message.from !== this.session.friendId) {
        this.resendSoon(); // tells an extra visitor that the seat is taken
        return;
      }
    } else {
      if (!message.guest) {
        // The host is still waiting, perhaps with the app closed, and can be told that I joined
        if (!this.session.friendId && message.push) this.session.friendPush = message.push;
        return;
      }
      if (message.guest !== this.session.myId) {
        if (!this.session.friendId) {
          this.full = true;
          this.publish();
        }
        return;
      }
      if (this.session.friendId && message.from !== this.session.friendId) return;
    }
    if (message.n <= this.friendCount) return; // arrived late, something newer is already in
    this.heard(message);

    let updated = false;
    if (!isHost && message.game > this.session.gameNumber && message.hostColor) {
      this.session.friendId = message.from;
      this.startGame(message.game, message.hostColor, message.tc ?? 'none');
      updated = true;
    }
    if (message.game === this.session.gameNumber) {
      updated = this.merge(message) || updated;
      // A kept message can be older than what the friend sends next, which may still fill the gap
      if (!kept) this.restored = false;
    }
    const s = this.session;
    if (message.game >= s.gameNumber && message.moves.length >= s.moves.length && (message.end || !s.end)) {
      this.alertAt = null;
      this.friendAlert = null;
      this.repeatsLeft = 0;
    }
    if (updated) {
      this.changed();
      return;
    }
    // The friend missed something: send my view again
    const behind =
      message.game < this.session.gameNumber ||
      message.moves.length < this.session.moves.length ||
      (!message.end && Boolean(this.session.end));
    if (behind) this.resendSoon();
    this.publish();
  }

  /** Answers a friend who is behind, at most a few times a second. */
  private resendSoon(): void {
    this.resendTimer ??= setTimeout(
      () => {
        this.resendTimer = null;
        this.send();
      },
      Math.max(0, RESEND_GAP_MS - (Date.now() - this.lastSentAt)),
    );
  }

  private heard(message: Message): void {
    this.lastHeardAt = Date.now();
    this.friendCount = message.n;
    this.session.friendName = this.session.stranger ? 'Opponent' : message.name;
    if (message.push) this.session.friendPush = message.push;
  }

  /** Takes over what is new in the friend's view of this same game. */
  private merge(message: Message): boolean {
    let updated = false;
    const catchingUp = this.restored;
    const mine = this.session.moves;
    const isContinuation = mine.every((m, i) => message.moves[i] === m);
    if (!this.session.end && isContinuation && message.moves.length > mine.length) {
      const extra = message.moves.slice(mine.length);
      const friendsTurn = this.chess.turn() !== this.myColor;
      // The friend may only add their own move, except to a phone that lost its latest moves
      if ((extra.length === 1 && friendsTurn) || catchingUp) {
        for (const uci of extra) {
          if (!this.push(uci)) break;
          updated = true;
        }
        if (updated) {
          const friend = other(this.myColor);
          const bonus = getTimeControl(this.session.timeControl)?.incrementMs ?? 0;
          // A friend's clock can only run down, apart from the bonus for the move
          const most = catchingUp ? Infinity : this.session.clock[friend] + bonus;
          this.session.clock = {
            ...this.session.clock,
            [friend]: Math.min(most, Math.max(0, message.clock[friend === 'w' ? 0 : 1])),
          };
          this.session.turnStartedAt = Date.now();
        }
      }
    }

    // Whether I left is something this phone always knows itself, even after a restart
    const isTrusted = catchingUp && message.end?.reason !== 'left';
    if (message.end && !this.session.end && (isTrusted || this.isFairEnd(message.end))) {
      const turn = this.chess.turn();
      this.session.clock = { ...this.session.clock, [turn]: this.timeLeft(turn) };
      this.session.end = message.end;
      updated = true;
    }
    if (this.session.end || message.end?.reason !== 'left') this.refusedAt = 0;
    else this.refusedAt ||= Date.now();
    if (!this.session.end && message.moves.length === this.session.moves.length) {
      if (message.draw !== this.theirDraw) {
        this.theirDraw = message.draw;
        updated = true;
      }
      if (this.theirDraw && this.myDraw) {
        this.session.end = { winner: null, reason: 'agreed' };
        updated = true;
      }
    }
    if (this.session.end && message.rematch !== this.theirRematch) {
      this.theirRematch = message.rematch;
      this.startRematchIfReady();
      updated = true;
    }
    return updated;
  }

  /** Results that can be checked on the board or clock are never taken on the friend's word alone. */
  private isFairEnd(end: LiveEnd): boolean {
    const friend = other(this.myColor);
    switch (end.reason) {
      case 'resign':
        return end.winner === this.myColor;
      case 'agreed':
        return end.winner === null && this.myDraw;
      case 'time':
        // Each phone calls its own flag, so the friend can only report running out themselves
        return end.winner !== friend;
      case 'left':
        return end.winner === friend && this.wasAway();
      default:
        return false; // decided by the moves, which this phone replays itself
    }
  }

  /** Called often. A gap between two calls means that the phone was asleep. */
  private notePresence(): void {
    if (this.connected === 0) return;
    const now = Date.now();
    if (now - this.presentAt > AWAY_MS) this.backAt = now;
    this.presentAt = now;
  }

  /** Whether the friend had reason to think that I left, judged only by what this phone knows. */
  private wasAway(): boolean {
    const s = this.session;
    if (getTimeControl(s.timeControl)) return Date.now() - this.backAt < AWAY_GRACE_MS;
    return this.chess.turn() === this.myColor && Date.now() - (s.myMoveAt ?? s.turnStartedAt) > CLAIM_AFTER_UNTIMED_MS;
  }

  private tick(): void {
    this.notePresence();
    if (this.alertAt !== null && Date.now() > this.alertAt) this.sendAlert();
    const { phase } = this.snapshot;
    const quiet = Date.now() - this.lastSentAt;
    if (phase === 'joining') {
      if (quiet > HELLO_MS) this.send();
    } else if (phase === 'playing' || phase === 'over') {
      if (this.repeatsLeft > 0 && quiet > REPEAT_MS) {
        this.repeatsLeft--;
        this.send();
      } else if (quiet > HEARTBEAT_MS) {
        this.send();
      }
    }
    if (phase === 'playing' && getTimeControl(this.session.timeControl) && isClockRunning(this.session.moves.length)) {
      if (this.chess.turn() === this.myColor && this.timeLeft(this.myColor) <= 0) {
        const friend = other(this.myColor);
        this.finish({ winner: canWinOnTime(this.chess.fen(), friend) ? friend : null, reason: 'time' });
        return;
      }
    }
    this.publish();
  }

  private changed(): void {
    this.session.updatedAt = Date.now();
    this.publish();
    this.persist(this.session);
    this.send(true);
  }

  private send(isNews = false): void {
    if (this.full) return;
    this.lastSentAt = Date.now();
    this.sentCount = Math.max(this.sentCount + 1, Date.now());
    const s = this.session;
    const message: Message = {
      v: 1,
      from: s.myId,
      n: this.sentCount,
      name: s.myName === 'You' ? '' : s.myName, // the friend's phone then shows "Friend"
      ...(s.role === 'host' ? { guest: s.friendId, hostColor: s.hostColor, tc: s.timeControl } : {}),
      game: s.gameNumber,
      moves: s.moves,
      clock: [Math.round(s.clock.w), Math.round(s.clock.b)],
      end: s.end,
      draw: this.myDraw,
      rematch: this.myRematch,
      ...(s.myPush ? { push: s.myPush } : {}),
    };
    // Lets a friend who is away find the move later. With a running clock both have to be here anyway.
    const keep = isNews && !s.stranger && (s.gameNumber === 0 || s.timeControl === 'none' || Boolean(s.end));
    this.transport.send(JSON.stringify(message), keep ? 'kept' : 'state');
  }

  private describe(): LiveSnapshot {
    const s = this.session;
    const silentFor = Date.now() - this.lastHeardAt;
    const phase: LivePhase = this.full
      ? 'full'
      : s.gameNumber === 0
        ? s.role === 'host'
          ? 'waiting'
          : 'joining'
        : s.end
          ? 'over'
          : 'playing';
    const friend = other(this.myColor);
    const friendsTurn = this.chess.turn() === friend;
    const timed = Boolean(getTimeControl(s.timeControl));
    const friendFlagged =
      timed &&
      isClockRunning(s.moves.length) &&
      this.chess.turn() === friend &&
      Date.now() - s.turnStartedAt > s.clock[friend] + FLAG_GRACE_MS;
    const hasFriendStopped = this.refusedAt > 0 && Date.now() - this.refusedAt > STOPPED_AFTER_MS;
    return {
      phase,
      myColor: this.myColor,
      myName: s.myName,
      friendName: s.friendName,
      gameNumber: s.gameNumber,
      moves: s.moves,
      timeControl: s.timeControl,
      end: s.end,
      connected: this.connected > 0,
      friendOnline: silentFor < OFFLINE_AFTER_MS,
      canClaimWin:
        phase === 'playing' &&
        this.connected > 0 &&
        (hasFriendStopped ||
          (timed
            ? silentFor > CLAIM_AFTER_MS || friendFlagged
            : friendsTurn && Date.now() - s.turnStartedAt > CLAIM_AFTER_UNTIMED_MS)),
      drawOffer: this.theirDraw ? 'theirs' : this.myDraw ? 'mine' : null,
      rematch: this.myRematch ? 'mine' : this.theirRematch ? 'theirs' : null,
      stranger: Boolean(s.stranger),
      alertsOn: Boolean(s.myPush),
      friendAlert: this.friendAlert,
    };
  }

  private publish(): void {
    const next = this.describe();
    const previous = this.snapshot;
    const same = (Object.keys(next) as (keyof LiveSnapshot)[]).every((key) => next[key] === previous[key]);
    if (same) return;
    this.snapshot = next;
    for (const listener of [...this.listeners]) listener();
  }
}
