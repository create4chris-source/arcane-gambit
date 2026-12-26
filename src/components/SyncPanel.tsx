import React, { useEffect, useRef, useState } from 'react';
import { getLocale } from '../i18n/language';
import { FIELD_CLASS, GOLD_BUTTON, QUIET_BUTTON } from './home/ui';
import { Check, Copy, Loader2 } from './icons';
import type { SyncControls } from '../hooks/useSync';
import type { SyncState } from '../services/sync';


interface SyncPanelProps {
  sync: SyncControls;
  currentElo: number;
  /** Games played on this phone, to warn that two ratings become one. */
  gamesHere: number;
}

export const SyncPanel: React.FC<SyncPanelProps> = ({ sync, currentElo, gamesHere }) => {
  const { state, status, incoming, clearIncoming } = sync;
  const [entering, setEntering] = useState(Boolean(incoming));
  const [text, setText] = useState(incoming ?? '');
  const [found, setFound] = useState<{ state: SyncState; elo: number; games: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const look = async (value: string) => {
    setMessage('');
    setBusy(true);
    try {
      const { joinSync, readSyncCode } = await import('../services/sync');
      const code = readSyncCode(value);
      const result = code ? await joinSync(code) : 'unknown';
      if (result === 'unknown') setMessage('Nothing was found for this link. Copy it again from your other phone.');
      else if (result === 'offline') setMessage('Could not connect. Check your internet and try again.');
      else setFound(result);
    } catch {
      setMessage('Could not connect. Check your internet and try again.');
    }
    setBusy(false);
  };

  useEffect(() => {
    if (!incoming) return;
    setEntering(true);
    setText(incoming);
    clearIncoming();
    panelRef.current?.scrollIntoView({ block: 'center' });
    void look(incoming);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming]);

  const handleStart = async () => {
    setBusy(true);
    await sync.start();
    setBusy(false);
  };

  const handleJoin = async () => {
    if (!found) return;
    setBusy(true);
    await sync.join(found.state);
    setBusy(false);
    setFound(null);
    setEntering(false);
  };

  const handleCopy = () => {
    if (!state) return;
    const link = `${window.location.origin}${window.location.pathname}#sync=${state.code}`;
    navigator.clipboard
      ?.writeText(link)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => setMessage(link));
  };

  return (
    <div ref={panelRef} className="space-y-2" data-testid="sync-panel">
      <h3 className="text-[17px] font-semibold text-ivory">
        Same progress on all your phones
      </h3>
      {state && !entering ? (
        <>
          <p role="status" className="text-[15px] text-mute" data-testid="sync-status">
            {status === 'working'
              ? 'Syncing…'
              : status === 'failed'
                ? 'Could not connect. It will try again by itself.'
                : state.lastSyncAt
                  ? `Synced ${new Date(state.lastSyncAt).toLocaleString(getLocale(), { dateStyle: 'medium', timeStyle: 'short' })}.`
                  : 'Waiting to sync.'}{' '}
            Open the link on your other phone to add it. Anyone with the link can see your progress, so do not post it.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={handleCopy} data-testid="sync-copy" className={QUIET_BUTTON}>
              {copied ? <Check className="w-5 h-5 text-go" /> : <Copy className="w-5 h-5" />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
            <button type="button" onClick={sync.stop} data-testid="sync-stop" className={QUIET_BUTTON}>
              Stop syncing here
            </button>
          </div>
        </>
      ) : found ? (
        <div className="slab p-4 space-y-3" data-testid="sync-found">
          <p className="text-[16px] text-ivory">
            Found {found.games} {found.games === 1 ? 'game' : 'games'}, {found.elo} Elo.
            {gamesHere > 0
              ? ` This phone has ${gamesHere} at ${currentElo} Elo. They will be combined, and the rating from the phone with more games is kept.`
              : ' Bring it to this phone?'}
          </p>
          <p className="text-[15px] text-mute">Only use a link from your own phone. Whoever made it can see your progress.</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setFound(null);
                setEntering(false);
              }}
              className={QUIET_BUTTON}
            >
              Cancel
            </button>
            <button type="button" onClick={handleJoin} disabled={busy} data-testid="sync-join" className={GOLD_BUTTON}>
              {busy ? 'Syncing…' : 'Sync'}
            </button>
          </div>
        </div>
      ) : entering ? (
        <form
          className="space-y-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            void look(text);
          }}
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Link from your other phone"
            placeholder="Paste the link from your other phone"
            data-testid="sync-code"
            autoComplete="off"
            className={FIELD_CLASS}
          />
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => setEntering(false)} className={QUIET_BUTTON}>
              Cancel
            </button>
            <button type="submit" disabled={busy || !text.trim()} className={GOLD_BUTTON}>
              {busy ? 'Looking…' : 'Find'}
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="text-[15px] text-mute">
            No account. Your progress is locked with a private link before it leaves this phone.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={handleStart} disabled={busy} data-testid="sync-start" className={QUIET_BUTTON}>
              {busy && <Loader2 className="w-5 h-5 animate-spin" />}
              Turn on
            </button>
            <button type="button" onClick={() => setEntering(true)} data-testid="sync-enter" className={QUIET_BUTTON}>
              I have a link
            </button>
          </div>
        </>
      )}
      <p role="alert" className="text-[15px] text-soft break-all empty:hidden">
        {message}
      </p>
    </div>
  );
};
