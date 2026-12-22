import { useCallback, useEffect, useRef, useState } from 'react';
import type { Color } from 'chess.js';
import type { TimeControlId } from '../chess/clock';
import type { LiveGame, LiveSession, LiveSnapshot } from '../live/game';
import { replaceUrl } from '../services/backButton';
import { clearLiveSession, loadLiveSession, saveLiveSession } from '../services/storage';

/** A page that was closed this recently goes straight back into its game. */
const AUTO_REJOIN_MS = 10 * 60_000;
/** After this, an unfinished game is forgotten. Without a clock it may be played over days. */
const EXPIRES_MS = 24 * 60 * 60_000;
const EXPIRES_UNTIMED_MS = 10 * EXPIRES_MS;
/** A stranger who was matched but does not show up by now is given up on. */
const NO_SHOW_MS = 15_000;
const REJOIN_HASH = '#rejoin';
const INVITE_HASH = /^#live=([A-Za-z0-9_-]{22})$/;

const readInvite = (): string | null => window.location.hash.match(INVITE_HASH)?.[1] ?? null;

function clearInviteHash(): void {
  if (readInvite()) replaceUrl(window.location.pathname + window.location.search);
}

/** Connects this phone to a live game with a friend and keeps it alive across restarts. */
export function useLiveGame() {
  const gameRef = useRef<LiveGame | null>(null);
  const [snapshot, setSnapshot] = useState<LiveSnapshot | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [invite, setInvite] = useState<string | null>(null);
  const [saved, setSaved] = useState<LiveSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Set while looking for a stranger to play. */
  const [search, setSearch] = useState<{ since: number; connected: boolean } | null>(null);
  /** The friend moved while this player was elsewhere in the app. */
  const [isWaitedFor, setIsWaitedFor] = useState(false);
  const lobbyRef = useRef<{ stop: () => void; wake: () => void } | null>(null);
  const noShowRef = useRef(0);

  const open = useCallback(async (create: (tools: typeof import('../live/game')) => LiveSession) => {
    setError(null);
    try {
      const [tools, { measureClockOffset, openRelayRoom }, { addDirectConnection }, push] = await Promise.all([
        import('../live/game'),
        import('../live/relay'),
        import('../live/direct'),
        import('../live/push'),
      ]);
      const session = create(tools);
      gameRef.current?.close();
      const offset = measureClockOffset(`${import.meta.env.BASE_URL}releases.json?t=${Date.now()}`);
      const relays = openRelayRoom(session.secret, undefined, undefined, offset, session.myId);
      const room = session.stranger ? relays : addDirectConnection(relays, session.role === 'host');
      const save = (s: LiveSession) => {
        if (s.end) void clearLiveSession();
        else void saveLiveSession(s);
      };
      const game = new tools.LiveGame(session, room, save, push.sendAlert);
      gameRef.current = game;
      let before = game.getSnapshot();
      game.subscribe(() => {
        if (gameRef.current !== game) return;
        const now = game.getSnapshot();
        const friendActed = now.phase !== before.phase || now.moves.length > before.moves.length;
        if (document.hidden && friendActed && !now.stranger) void push.notifyLocally();
        before = now;
        setSnapshot(now);
      });
      if (!session.stranger && !session.myPush) {
        // Only where the player already allowed alerts; the button in the game asks otherwise
        void push.createPushTarget(false).then((target) => {
          if (target && gameRef.current === game) game.setPush(target);
        });
      }
      setIsWaitedFor(false);
      setSnapshot(game.getSnapshot());
      setSecret(session.secret);
      setSaved(null);
      setInvite(null);
      clearInviteHash();
    } catch {
      setError('Could not start a live game. Check your internet connection and try again.');
    }
  }, []);

  const host = useCallback(
    async (name: string, color: Color, timeControl: TimeControlId) => {
      const { createRoomSecret } = await import('../live/relay').catch(() => ({ createRoomSecret: null }));
      if (!createRoomSecret) {
        setError('Could not start a live game. Check your internet connection and try again.');
        return;
      }
      await open((tools) => tools.createHostSession(createRoomSecret(), { name, color, timeControl }));
    },
    [open],
  );

  const join = useCallback(
    async (name: string) => {
      if (!invite) return;
      // Opening your own game's link again goes back to your seat instead of taking the friend's
      if (saved?.secret === invite) await open(() => saved);
      else await open((tools) => tools.createGuestSession(invite, name));
    },
    [invite, open, saved],
  );

  const rejoin = useCallback(async () => {
    if (saved) await open(() => saved);
  }, [open, saved]);

  /** Asks for permission. Returns false when alerts cannot be used on this phone. */
  const enableAlerts = useCallback(async () => {
    const game = gameRef.current;
    const { createPushTarget } = await import('../live/push');
    const target = await createPushTarget(true);
    if (target && game && gameRef.current === game) game.setPush(target);
    return Boolean(target);
  }, []);

  const stopSearch = useCallback(() => {
    lobbyRef.current?.stop();
    lobbyRef.current = null;
    window.clearTimeout(noShowRef.current);
    setSearch(null);
  }, []);

  const findOpponent = useCallback(
    async (elo: number) => {
      setError(null);
      setSearch({ since: Date.now(), connected: false });
      const attempt = { stop: () => {}, wake: () => {} };
      lobbyRef.current?.stop();
      lobbyRef.current = attempt;
      try {
        const [{ measureClockOffset, openRelayRoom }, { findStranger, LOBBY_ROOM }] = await Promise.all([
          import('../live/relay'),
          import('../live/lobby'),
        ]);
        if (lobbyRef.current !== attempt) return; // cancelled while loading
        const offset = measureClockOffset(`${import.meta.env.BASE_URL}releases.json?t=${Date.now()}`);
        const room = openRelayRoom(LOBBY_ROOM, undefined, undefined, offset);
        room.onStatus((count) => {
          if (lobbyRef.current === attempt) setSearch((s) => s && { ...s, connected: count > 0 });
        });
        const leaveLobby = findStranger(room, elo, ({ secret: found, role }) => {
          if (lobbyRef.current !== attempt) return;
          lobbyRef.current = null; // the lobby closes itself after a last answer
          setSearch(null);
          void open((tools) => tools.createStrangerSession(found, role)).then(() => {
            const game = gameRef.current;
            noShowRef.current = window.setTimeout(() => {
              const phase = game?.getSnapshot().phase;
              if (gameRef.current !== game || (phase !== 'waiting' && phase !== 'joining')) return;
              game?.close();
              gameRef.current = null;
              setSnapshot(null);
              setSecret(null);
              void clearLiveSession();
              void findOpponent(elo);
            }, NO_SHOW_MS);
          });
        });
        attempt.stop = leaveLobby;
        attempt.wake = () => room.wake();
      } catch {
        if (lobbyRef.current !== attempt) return;
        stopSearch();
        setError('Could not look for an opponent. Check your internet connection and try again.');
      }
    },
    [open, stopSearch],
  );

  const leave = useCallback(() => {
    const game = gameRef.current;
    if (!game) return;
    const { phase } = game.getSnapshot();
    game.sleep();
    window.clearTimeout(noShowRef.current);
    game.close();
    gameRef.current = null;
    setSnapshot(null);
    setSecret(null);
    if (phase === 'playing') void loadLiveSession().then(setSaved);
    else {
      void clearLiveSession();
      void import('../live/push').then((push) => push.dropPushTarget()).catch(() => {});
    }
  }, []);

  const dismissInvite = useCallback(() => {
    setInvite(null);
    clearInviteHash();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setInvite(readInvite());
    void loadLiveSession().then((session) => {
      if (cancelled || !session) return;
      const age = Date.now() - session.updatedAt;
      if (age > (session.timeControl === 'none' ? EXPIRES_UNTIMED_MS : EXPIRES_MS)) {
        void clearLiveSession();
        return;
      }
      setSaved(session);
      const link = readInvite();
      const fromAlert = window.location.hash === REJOIN_HASH;
      if (fromAlert) replaceUrl(window.location.pathname + window.location.search);
      if ((fromAlert || age < AUTO_REJOIN_MS) && (!link || link === session.secret)) void open(() => session);
    });
    const onHash = () => setInvite(readInvite());
    window.addEventListener('hashchange', onHash);
    return () => {
      cancelled = true;
      window.removeEventListener('hashchange', onHash);
      gameRef.current?.close();
      gameRef.current = null;
      lobbyRef.current?.stop();
      lobbyRef.current = null;
    };
  }, [open]);

  // Alerts that arrive while the app is open but the game is not on screen
  const savedRef = useRef(saved);
  savedRef.current = saved;
  useEffect(() => {
    const worker = navigator.serviceWorker;
    if (!worker) return;
    const onMessage = (e: MessageEvent) => {
      const type = (e.data as { type?: string } | null)?.type;
      if (gameRef.current || !savedRef.current) return;
      if (type === 'LIVE_ALERT') setIsWaitedFor(true);
      // Never pulls the player out of another game
      if (type === 'LIVE_OPEN' && document.body.dataset.state === 'title') void open(() => savedRef.current as LiveSession);
    };
    worker.addEventListener('message', onMessage);
    return () => worker.removeEventListener('message', onMessage);
  }, [open]);

  // Phones drop connections while the screen is off or another app is open
  useEffect(() => {
    const wake = () => {
      if (document.hidden) {
        gameRef.current?.sleep();
        return;
      }
      gameRef.current?.wake();
      lobbyRef.current?.wake();
    };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    return () => {
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('online', wake);
    };
  }, []);

  const timeLeft = useCallback((color: Color) => gameRef.current?.timeLeft(color) ?? 0, []);

  return {
    gameRef,
    snapshot,
    inviteUrl: secret
      ? `${window.location.origin}${window.location.pathname}#live=${secret}`
      : '',
    secret,
    invite,
    canRejoinInvite: Boolean(invite && saved?.secret === invite),
    saved,
    error,
    host,
    join,
    rejoin,
    leave,
    dismissInvite,
    timeLeft,
    enableAlerts,
    search,
    findOpponent,
    stopSearch,
    isWaitedFor,
  };
}
