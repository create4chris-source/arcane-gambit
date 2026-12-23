import React, { useEffect, useRef, useState } from 'react';
import { getLocale } from '../i18n/language';
import { Check, Copy, Loader2, Smartphone } from 'lucide-react';
import type { SyncControls } from '../hooks/useSync';
import type { SyncState } from '../services/sync';

const BUTTON =
  'ui-press min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#22293D] ring-1 ring-white/[0.08] text-[14px] font-semibold text-[#F4EFE6] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70';
const GOLD =
  'ui-press min-h-[48px] px-3 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[14px] font-semibold text-[#0B0D14] cursor-pointer disabled:opacity-70';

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
      <h3 className="text-[13px] font-semibold text-[#F4EFE6] flex items-center gap-2">
        <Smartphone className="w-4 h-4 text-[#D4AF37]" />
        Same progress on all your phones
      </h3>
      {state && !entering ? (
        <>
          <p role="status" className="text-[13px] text-[#9AA3B5]" data-testid="sync-status">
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
            <button type="button" onClick={handleCopy} data-testid="sync-copy" className={BUTTON}>
              {copied ? <Check className="w-4 h-4 text-[#34D399]" /> : <Copy className="w-4 h-4 text-[#D4AF37]" />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
            <button type="button" onClick={sync.stop} data-testid="sync-stop" className={BUTTON}>
              Stop syncing here
            </button>
          </div>
        </>
      ) : found ? (
        <div className="rounded-xl bg-[#0F131E] ring-1 ring-[#D4AF37]/40 p-3 space-y-3" data-testid="sync-found">
          <p className="text-[14px] text-[#F4EFE6]">
            Found {found.games} {found.games === 1 ? 'game' : 'games'}, {found.elo} Elo.
            {gamesHere > 0
              ? ` This phone has ${gamesHere} at ${currentElo} Elo. They will be combined, and the rating from the phone with more games is kept.`
              : ' Bring it to this phone?'}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setFound(null);
                setEntering(false);
              }}
              className={BUTTON}
            >
              Cancel
            </button>
            <button type="button" onClick={handleJoin} disabled={busy} data-testid="sync-join" className={GOLD}>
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
            className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.1] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#9AA3B5]"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => setEntering(false)} className={BUTTON}>
              Cancel
            </button>
            <button type="submit" disabled={busy || !text.trim()} className={GOLD}>
              {busy ? 'Looking…' : 'Find'}
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="text-[13px] text-[#9AA3B5]">
            No account. Your progress is locked with a private link before it leaves this phone.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={handleStart} disabled={busy} data-testid="sync-start" className={BUTTON}>
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Turn on
            </button>
            <button type="button" onClick={() => setEntering(true)} data-testid="sync-enter" className={BUTTON}>
              I have a link
            </button>
          </div>
        </>
      )}
      <p role="alert" className="text-[13px] text-[#C8CFDC] break-all empty:hidden">
        {message}
      </p>
    </div>
  );
};
