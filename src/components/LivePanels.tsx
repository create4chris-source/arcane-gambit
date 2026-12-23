import { say } from '../i18n/language';
import React, { useEffect, useState } from 'react';
import { Bell, Check, Copy, Loader2, MessageCircle, Search, Users, WifiOff, X } from 'lucide-react';
import { TIME_CONTROLS, type TimeControlId } from '../chess/clock';
import type { LiveGame, LiveSnapshot } from '../live/game';
import { TimeControlPicker } from './TimeControlPicker';

const GOLD_BUTTON =
  'ui-press min-h-[44px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B0D14] text-[14px] font-bold flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60';
const QUIET_BUTTON =
  'ui-press min-h-[44px] px-3 rounded-xl bg-[#1B2133] hover:bg-[#232B42] ring-1 ring-white/[0.1] text-[#F4EFE6] text-[13px] font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60';

function useBusy(action: () => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    if (busy) return;
    setBusy(true);
    await action();
    setBusy(false);
  };
  return { busy, run };
}

interface LivePlayCardProps {
  timeControl: TimeControlId;
  onChangeTimeControl: (id: TimeControlId) => void;
  onCreate: () => Promise<void>;
  onFindOpponent: () => void;
  error: string | null;
  testId: string;
}

export const LivePlayCard: React.FC<LivePlayCardProps> = ({
  timeControl,
  onChangeTimeControl,
  onCreate,
  onFindOpponent,
  error,
  testId,
}) => {
  const { busy, run } = useBusy(onCreate);
  return (
    <div className="rounded-xl bg-[#0F131E] ring-1 ring-[#D4AF37]/35 p-3 space-y-3" data-testid={testId}>
      <div>
        <h3 className="text-[15px] font-semibold text-[#F4EFE6]">Play a friend live</h3>
        <p className="mt-0.5 text-[13px] text-[#9AA3B5] leading-snug">
          {timeControl === 'none'
            ? 'No clock. Play now, or close the app and move when you like.'
            : 'With a clock, you both need to be online at the same time.'}
        </p>
      </div>
      <TimeControlPicker value={timeControl} onChange={onChangeTimeControl} testId={`${testId}-clock`} />
      <button type="button" onClick={run} disabled={busy} data-testid={`${testId}-create`} className={`${GOLD_BUTTON} w-full`}>
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Users className="w-4 h-4" />}
        <span>Create a live invite</span>
      </button>
      <div className="pt-3 border-t border-white/[0.08] space-y-2">
        <button type="button" onClick={onFindOpponent} data-testid={`${testId}-find`} className={`${QUIET_BUTTON} w-full`}>
          <Search className="w-4 h-4 text-[#D4AF37]" />
          <span>Find someone to play</span>
        </button>
        <p className="text-[13px] text-[#9AA3B5] leading-snug">
          A stranger, 10 minutes each. No names or chat, and your rating does not change.
        </p>
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-[#FCA5A5] leading-snug">
          {error}
        </p>
      )}
    </div>
  );
};

interface LiveJoinSheetProps {
  open: boolean;
  isRejoin: boolean;
  initialName: string;
  error: string | null;
  onJoin: (name: string) => Promise<void>;
  onDismiss: () => void;
}

export const LiveJoinSheet: React.FC<LiveJoinSheetProps> = ({
  open,
  isRejoin,
  initialName,
  error,
  onJoin,
  onDismiss,
}) => {
  const [name, setName] = useState('');
  useEffect(() => {
    if (open) setName(initialName === 'You' ? '' : initialName);
  }, [open, initialName]);
  const { busy, run } = useBusy(() => onJoin(name.trim()));
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-join-title"
      data-testid="live-join-sheet"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run();
        }}
        className="w-full max-w-sm rounded-3xl bg-[#141824] ring-1 ring-[#D4AF37]/45 p-5 space-y-4"
      >
        <div>
          <h2 id="live-join-title" className="font-display text-[20px] font-bold text-[#F4EFE6]">
            {isRejoin ? 'Go back to your live game' : 'Join a live game'}
          </h2>
          <p className="mt-1 text-[14px] text-[#9AA3B5] leading-snug">
            {isRejoin
              ? 'Your game is still open.'
              : 'A friend invited you to play chess now. No account needed.'}
          </p>
        </div>
        {!isRejoin && (
          <label className="block">
            <span className="text-[13px] font-medium text-[#9AA3B5]">Your name</span>
            <input
              type="text"
              maxLength={28}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              data-testid="live-join-name"
              className="mt-1.5 w-full min-h-[46px] px-3.5 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.1] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#9AA3B5]/60"
            />
          </label>
        )}
        {error && (
          <p role="alert" className="text-[13px] text-[#FCA5A5]">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <button type="button" onClick={onDismiss} className={`${QUIET_BUTTON} flex-1`}>
            Not now
          </button>
          <button type="submit" disabled={busy} data-testid="live-join-button" className={`${GOLD_BUTTON} flex-1`}>
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {isRejoin ? 'Go back' : 'Join game'}
          </button>
        </div>
      </form>
    </div>
  );
};

/** Shown while looking for a stranger. */
export const LiveSearchDialog: React.FC<{
  search: { since: number; connected: boolean } | null;
  onCancel: () => void;
}> = ({ search, onCancel }) => {
  const [seconds, setSeconds] = useState(0);
  const since = search?.since ?? 0;
  useEffect(() => {
    if (!since) return;
    const update = () => setSeconds(Math.floor((Date.now() - since) / 1000));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [since]);
  if (!search) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-search-title"
      data-testid="live-search"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-sm rounded-3xl bg-[#141824] ring-1 ring-[#D4AF37]/45 p-5 space-y-4">
        <div>
          <h2 id="live-search-title" className="font-display text-[19px] font-bold text-[#F4EFE6]">
            Looking for an opponent
          </h2>
          <p role="status" className="mt-1 text-[14px] text-[#9AA3B5] leading-snug">
            {!search.connected && seconds > 8
              ? 'Still connecting. Check your internet.'
              : seconds < 40
                ? 'Keep the app open. The game starts by itself.'
                : 'Nobody else is looking right now. You can keep waiting, or invite a friend instead.'}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-[14px] tabular-nums text-[#F4EFE6]">
            <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
          </span>
          <button type="button" autoFocus onClick={onCancel} data-testid="live-search-cancel" className={QUIET_BUTTON}>
            <X className="w-4 h-4" />
            Stop looking
          </button>
        </div>
      </div>
    </div>
  );
};

/** Offers to alert this phone when the friend moves. Hidden where that cannot work. */
const AlertButton: React.FC<{ onEnable: () => Promise<boolean>; label: string }> = ({ onEnable, label }) => {
  const [state, setState] = useState<'ask' | 'busy' | 'failed'>('ask');
  const supported =
    typeof Notification !== 'undefined' && typeof PushManager !== 'undefined' && Notification.permission !== 'denied';
  if (state === 'failed') {
    return <p className="text-[13px] text-[#9AA3B5]">Alerts could not be turned on for this phone.</p>;
  }
  if (!supported) return null;
  return (
    <button
      type="button"
      disabled={state === 'busy'}
      data-testid="live-alerts"
      className={`${QUIET_BUTTON} w-full`}
      onClick={() => {
        setState('busy');
        void onEnable().then((ok) => setState(ok ? 'ask' : 'failed'));
      }}
    >
      <Bell className="w-4 h-4 text-[#D4AF37]" />
      {label}
    </button>
  );
};

interface LiveWaitingCardProps {
  snapshot: LiveSnapshot;
  inviteUrl: string;
  onCancel: () => void;
  onEnableAlerts: () => Promise<boolean>;
}

/** Covers the board until both players are in. */
export const LiveWaitingCard: React.FC<LiveWaitingCardProps> = ({ snapshot, inviteUrl, onCancel, onEnableAlerts }) => {
  const [copied, setCopied] = useState(false);
  const { phase, connected, timeControl, stranger } = snapshot;
  if (phase !== 'waiting' && phase !== 'joining' && phase !== 'full') return null;

  const clockLabel = TIME_CONTROLS.find((t) => t.id === timeControl)?.label ?? 'No clock';
  const text = say('Play me live at chess on Arcane Gambit ({0}). Open this link and tap Join: {1}', clockLabel, inviteUrl);

  return (
    <div
      data-testid="live-waiting-card"
      data-phase={phase}
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 p-3"
    >
      <div className="w-full max-w-sm rounded-3xl bg-[#141824] ring-1 ring-[#D4AF37]/45 p-5 space-y-4" role="status">
        <div>
          <h2 className="font-display text-[19px] font-bold text-[#F4EFE6]">
            {stranger ? 'Opponent found' : phase === 'waiting' ? 'Send this link to your friend' : phase === 'joining' ? 'Joining the game' : 'This game is full'}
          </h2>
          <p className="mt-1 text-[14px] text-[#9AA3B5] leading-snug">
            {stranger
              ? 'Starting the game.'
              : phase === 'waiting'
              ? 'The game starts as soon as they join. If you leave the app to send it, come back here after.'
              : phase === 'joining'
                ? 'Waiting for your friend’s phone. If they closed Arcane Gambit, the game starts when they open it.'
                : 'Two people are already playing with this link. Ask your friend for a new one.'}
          </p>
        </div>

        {phase === 'waiting' && !stranger && (
          <div className="grid grid-cols-2 gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noreferrer"
              data-testid="live-share-whatsapp"
              className={GOLD_BUTTON}
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
            <button
              type="button"
              data-testid="live-copy-link"
              className={QUIET_BUTTON}
              onClick={() => {
                navigator.clipboard
                  ?.writeText(inviteUrl)
                  .then(() => {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1800);
                  })
                  .catch(() => {});
              }}
            >
              {copied ? <Check className="w-4 h-4 text-[#34D399]" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
        )}

        {phase !== 'full' && !stranger && !snapshot.alertsOn && (
          <AlertButton onEnable={onEnableAlerts} label={phase === 'waiting' ? 'Alert me when they join' : 'Alert me when it starts'} />
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 flex items-center gap-2 text-[13px] text-[#9AA3B5]">
            {phase === 'full' ? null : connected ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37] shrink-0" />
                <span>{phase === 'waiting' ? 'Waiting for them' : 'Looking for them'}</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-[#F0C15C] shrink-0" />
                <span>Connecting…</span>
              </>
            )}
          </span>
          <button type="button" onClick={onCancel} data-testid="live-cancel" className={QUIET_BUTTON}>
            <X className="w-4 h-4" />
            {phase === 'full' ? 'Close' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface LiveGameBarProps {
  snapshot: LiveSnapshot;
  isMyTurn: boolean;
  game: LiveGame | null;
  onEnableAlerts: () => Promise<boolean>;
}

/** Status and the actions of a running live game: draw, resign, and claiming an abandoned game. */
export const LiveGameBar: React.FC<LiveGameBarProps> = ({ snapshot, isMyTurn, game, onEnableAlerts }) => {
  const [confirmResign, setConfirmResign] = useState(false);
  useEffect(() => {
    if (!confirmResign) return;
    const timer = window.setTimeout(() => setConfirmResign(false), 3500);
    return () => window.clearTimeout(timer);
  }, [confirmResign]);
  if (snapshot.phase !== 'playing') return null;

  const { friendName, connected, friendOnline, drawOffer, canClaimWin, friendAlert } = snapshot;
  const isUntimed = snapshot.timeControl === 'none' && !snapshot.stranger;
  const theirOffer = drawOffer === 'theirs';
  const status = !connected
    ? 'Reconnecting…'
    : theirOffer
      ? `${friendName} offers a draw`
      : !friendOnline
        ? `${friendName} is away${friendAlert === 'sent' ? ', alert sent' : ''}`
        : drawOffer === 'mine'
          ? 'Draw offered'
          : isMyTurn
            ? 'Your move'
            : `${friendName} to move`;

  return (
    <>
    {isUntimed && !snapshot.alertsOn && (
      <div className="w-full max-w-2xl mx-auto mb-1.5">
        <AlertButton onEnable={onEnableAlerts} label="Alert me when it’s my move" />
      </div>
    )}
    <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2 min-h-[44px]" data-testid="live-game-bar">
      <span role="status" className="min-w-0 flex items-center gap-2 text-[14px] font-medium text-[#F4EFE6]">
        <span
          aria-hidden="true"
          className={`w-2 h-2 rounded-full shrink-0 ${connected && friendOnline ? 'bg-[#34D399]' : 'bg-[#F0C15C]'}`}
        />
        <span className="truncate">{status}</span>
      </span>
      <div className="flex items-center gap-1.5 shrink-0">
        {theirOffer ? (
          <>
            <button type="button" className={QUIET_BUTTON} onClick={() => game?.declineDraw()}>
              Decline
            </button>
            <button type="button" className={GOLD_BUTTON} data-testid="live-accept-draw" onClick={() => game?.offerDraw()}>
              Accept
            </button>
          </>
        ) : (
          <>
            {canClaimWin ? (
              <button type="button" className={GOLD_BUTTON} data-testid="live-claim" onClick={() => game?.claimWin()}>
                Claim win
              </button>
            ) : (
              <button
                type="button"
                className={QUIET_BUTTON}
                data-testid="live-draw"
                disabled={drawOffer === 'mine'}
                onClick={() => game?.offerDraw()}
              >
                Draw
              </button>
            )}
            <button
              type="button"
              data-testid="live-resign"
              className={`${QUIET_BUTTON} ${confirmResign ? 'text-[#FECACA] ring-[#F87171]/70' : ''}`}
              onClick={() => (confirmResign ? game?.resign() : setConfirmResign(true))}
            >
              {confirmResign ? 'Tap to confirm' : 'Resign'}
            </button>
          </>
        )}
      </div>
    </div>
    </>
  );
};

/** Sits above the review of a finished live game. */
export const LiveRematchBar: React.FC<{ snapshot: LiveSnapshot; game: LiveGame | null }> = ({ snapshot, game }) => {
  if (snapshot.phase !== 'over') return null;
  const { rematch, friendName, friendOnline } = snapshot;
  return (
    <div
      data-testid="live-rematch-bar"
      className="fixed inset-x-0 top-0 z-50 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] flex justify-center pointer-events-none"
    >
      <div className="pointer-events-auto w-full max-w-md flex items-center justify-between gap-2 rounded-2xl bg-[#141824] ring-1 ring-[#D4AF37]/50 pl-4 pr-1.5 py-1.5">
        <span role="status" className="min-w-0 truncate text-[14px] text-[#F4EFE6]">
          {rematch === 'theirs'
            ? `${friendName} wants a rematch`
            : !friendOnline
              ? `${friendName} has left`
              : rematch === 'mine'
                ? `Waiting for ${friendName}…`
                : snapshot.stranger
                  ? 'Play them again?'
                  : `Play ${friendName} again?`}
        </span>
        {rematch !== 'mine' && (
          <button type="button" className={GOLD_BUTTON} data-testid="live-rematch" onClick={() => game?.requestRematch()}>
            {rematch === 'theirs' ? 'Accept' : 'Rematch'}
          </button>
        )}
      </div>
    </div>
  );
};
