import { useCallback, useEffect, useRef, useState } from 'react';
import type { MatchSummary, PlayerProfile } from '../chess/types';
import { replaceUrl } from '../services/backButton';
import { readSyncState, writeSyncState } from '../services/storage';
import type { SyncState } from '../services/sync';

const AGAIN_AFTER_MS = 60_000;
const SETTLE_MS = 1500;
const SYNC_HASH = /^#sync=([A-Za-z0-9_-]{22})$/;

export type SyncStatus = 'idle' | 'working' | 'failed';

/** Syncs when the title screen appears or the app is reopened there, never during a game. */
export function useSync(
  ready: boolean,
  onTitle: boolean,
  apply: (changed: { profile: PlayerProfile; history: MatchSummary[] }) => void,
) {
  const [state, setState] = useState<SyncState | null>(readSyncState);
  const [status, setStatus] = useState<SyncStatus>('idle');
  const [incoming, setIncoming] = useState<string | null>(null);
  const applyRef = useRef(apply);
  applyRef.current = apply;
  const triedAtRef = useRef(0);

  const sync = useCallback(async (use?: SyncState) => {
    const current = use ?? readSyncState();
    if (!current) return false;
    triedAtRef.current = Date.now();
    setStatus('working');
    try {
      const { syncNow } = await import('../services/sync');
      const result = await syncNow(current);
      // Turned off while it was running
      if (!readSyncState() && !use) return false;
      if (result.changed) applyRef.current(result.changed);
      setState(readSyncState());
      setStatus(result.ok ? 'idle' : 'failed');
      return result.ok;
    } catch {
      setStatus('failed');
      return false;
    }
  }, []);

  const code = state?.code;
  useEffect(() => {
    if (!ready || !onTitle || !code) return;
    const settle = window.setTimeout(() => void sync(), SETTLE_MS);
    const onVisible = () => {
      if (!document.hidden && Date.now() - triedAtRef.current > AGAIN_AFTER_MS) void sync();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onVisible);
    return () => {
      window.clearTimeout(settle);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onVisible);
    };
  }, [ready, onTitle, code, sync]);

  // A link from the player's other phone
  useEffect(() => {
    const read = () => {
      const found = window.location.hash.match(SYNC_HASH)?.[1];
      if (!found) return;
      replaceUrl(window.location.pathname + window.location.search);
      if (found !== readSyncState()?.code) setIncoming(found);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const start = useCallback(async () => {
    const { startSync } = await import('../services/sync');
    const next = startSync();
    setState(next);
    return sync(next);
  }, [sync]);

  const join = useCallback(
    async (next: SyncState) => {
      writeSyncState(next);
      setState(next);
      return sync(next);
    },
    [sync],
  );

  const stop = useCallback(() => {
    writeSyncState(null);
    setState(null);
    setStatus('idle');
  }, []);

  return { state, status, incoming, clearIncoming: () => setIncoming(null), sync, start, join, stop };
}

export type SyncControls = ReturnType<typeof useSync>;
