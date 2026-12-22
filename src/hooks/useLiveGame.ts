import { useCallback, useEffect, useRef, useState } from 'react';
import type { Color } from 'chess.js';
import type { TimeControlId } from '../chess/clock';
import type { LiveGame, LiveSession, LiveSnapshot } from '../live/game';
import { replaceUrl } from '../services/backButton';
import { clearLiveSession, loadLiveSession, saveLiveSession } from '../services/storage';

/** A page that was closed this recently goes straight back into its game. */
const AUTO_REJOIN_MS = 10 * 60_000;
/** After this, an unfinished game is forgotten. */
const EXPIRES_MS = 24 * 60 * 60_000;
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

  const open = useCallback(async (create: (tools: typeof import('../live/game')) => LiveSession) => {
    setError(null);
    try {
      const [tools, { measureClockOffset, openRelayRoom }] = await Promise.all([import('../live/game'), import('../live/relay')]);
      const session = create(tools);
      gameRef.current?.close();
      const offset = measureClockOffset(`${import.meta.env.BASE_URL}releases.json?t=${Date.now()}`);
      const room = openRelayRoom(session.secret, undefined, undefined, offset);
      const game = new tools.LiveGame(session, room, (s) => {
        if (s.end) void clearLiveSession();
        else void saveLiveSession(s);
      });
      gameRef.current = game;
      game.subscribe(() => {
        if (gameRef.current === game) setSnapshot(game.getSnapshot());
      });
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

  const leave = useCallback(() => {
    const game = gameRef.current;
    if (!game) return;
    const { phase } = game.getSnapshot();
    game.close();
    gameRef.current = null;
    setSnapshot(null);
    setSecret(null);
    if (phase === 'playing') void loadLiveSession().then(setSaved);
    else void clearLiveSession();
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
      if (age > EXPIRES_MS) {
        void clearLiveSession();
        return;
      }
      setSaved(session);
      const link = readInvite();
      if (age < AUTO_REJOIN_MS && (!link || link === session.secret)) void open(() => session);
    });
    const onHash = () => setInvite(readInvite());
    window.addEventListener('hashchange', onHash);
    return () => {
      cancelled = true;
      window.removeEventListener('hashchange', onHash);
      gameRef.current?.close();
      gameRef.current = null;
    };
  }, [open]);

  // Phones drop connections while the screen is off or another app is open
  useEffect(() => {
    const wake = () => {
      if (!document.hidden) gameRef.current?.wake();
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
  };
}
