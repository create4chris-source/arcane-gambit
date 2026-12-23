import { say } from '../i18n/language';
import React, { useEffect, useState } from 'react';
import { Bell, Check, Copy, Loader2, MessageCircle, Search, Users, WifiOff } from './icons';
import { TIME_CONTROLS, type TimeControlId } from '../chess/clock';
import type { LiveGame, LiveSnapshot } from '../live/game';
import { FIELD_CLASS, GOLD_BUTTON, QUIET_BUTTON, Section } from './home/ui';
import { Slab, SlabBody, SlabHead } from './Slab';
import { TimeControlPicker } from './TimeControlPicker';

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
    <div data-testid={testId}>
      <Section
        title="Play a friend live"
        note={
          timeControl === 'none'
            ? 'No clock. Play now, or close the app and move when you like.'
            : 'With a clock, you both need to be online at the same time.'
        }
      >
        <TimeControlPicker value={timeControl} onChange={onChangeTimeControl} testId={`${testId}-clock`} />
        <div className="mt-3 flex flex-col gap-2.5">
          <button type="button" onClick={run} disabled={busy} data-testid={`${testId}-create`} className={GOLD_BUTTON}>
            {busy ? <Loader2 className="w-6 h-6 animate-spin" /> : <Users className="w-7 h-7" />}
            <span>Create a live invite</span>
          </button>
          <button type="button" onClick={onFindOpponent} data-testid={`${testId}-find`} className={QUIET_BUTTON}>
            <Search className="w-6 h-6" />
            <span>Find someone to play</span>
          </button>
        </div>
        <p className="mt-2.5 text-[15px] text-mute leading-snug">A stranger, 10 minutes each. No names or chat, and your rating does not change.</p>
        {error && (
          <p role="alert" className="mt-2 text-[16px] text-danger-ink leading-snug">
            {error}
          </p>
        )}
      </Section>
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
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void run();
      }}
    >
      <Slab
        modal
        shown
        labelledBy="live-join-title"
        testId="live-join-sheet"
        zClass="z-50"
        actions={
          <div className="grid grid-cols-[1fr_2fr] gap-2.5">
            <button type="button" onClick={onDismiss} className={`${QUIET_BUTTON} min-h-[60px]`}>
              Not now
            </button>
            <button type="submit" disabled={busy} data-testid="live-join-button" className={GOLD_BUTTON}>
              {busy && <Loader2 className="w-6 h-6 animate-spin" />}
              {isRejoin ? 'Go back' : 'Join game'}
            </button>
          </div>
        }
      >
        <SlabHead
          titleId="live-join-title"
          title={isRejoin ? 'Go back to your live game' : 'Join a live game'}
          detail={isRejoin ? 'Your game is still open.' : 'A friend invited you to play chess now. No account needed.'}
        />
        {(!isRejoin || error) && (
          <SlabBody>
            {!isRejoin && (
              <label className="block">
                <span className="text-[16px] font-semibold text-soft">Your name</span>
                <input
                  type="text"
                  maxLength={28}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  data-testid="live-join-name"
                  className={`${FIELD_CLASS} mt-1.5`}
                />
              </label>
            )}
            {error && (
              <p role="alert" className="text-danger-ink">
                {error}
              </p>
            )}
          </SlabBody>
        )}
      </Slab>
    </form>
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
    <Slab
      modal
      shown
      labelledBy="live-search-title"
      testId="live-search"
      zClass="z-50"
      actions={
        <button type="button" autoFocus onClick={onCancel} data-testid="live-search-cancel" className={`${QUIET_BUTTON} min-h-[60px]`}>
          Stop looking
        </button>
      }
    >
      <SlabHead
        titleId="live-search-title"
        title="Looking for an opponent"
        detail={
          <span role="status">
            {!search.connected && seconds > 8
              ? 'Still connecting. Check your internet.'
              : seconds < 40
                ? 'Keep the app open. The game starts by itself.'
                : 'Nobody else is looking right now. You can keep waiting, or invite a friend instead.'}
          </span>
        }
        aside={
          <span className="text-[26px] font-bold leading-none text-ivory">
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
          </span>
        }
      />
    </Slab>
  );
};

/** Offers to alert this phone when the friend moves. Hidden where that cannot work. */
const AlertButton: React.FC<{ onEnable: () => Promise<boolean>; label: string }> = ({ onEnable, label }) => {
  const [state, setState] = useState<'ask' | 'busy' | 'failed'>('ask');
  const supported =
    typeof Notification !== 'undefined' && typeof PushManager !== 'undefined' && Notification.permission !== 'denied';
  if (state === 'failed') {
    return <p className="px-4 py-3 text-[16px] text-mute">Alerts could not be turned on for this phone.</p>;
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
      <Bell className="w-6 h-6" />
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
    <div data-testid="live-waiting-card" data-phase={phase} className="card-stage z-30 bg-[#020612]/60">
      <div className="card max-w-[22rem] pb-4" role="status">
        <SlabHead
          title={
            stranger
              ? 'Opponent found'
              : phase === 'waiting'
                ? 'Send this link to your friend'
                : phase === 'joining'
                  ? 'Joining the game'
                  : 'This game is full'
          }
          detail={
            stranger
              ? 'Starting the game.'
              : phase === 'waiting'
                ? 'The game starts as soon as they join. If you leave the app to send it, come back here after.'
                : phase === 'joining'
                  ? 'Waiting for your friend’s phone. If they closed Arcane Gambit, the game starts when they open it.'
                  : 'Two people are already playing with this link. Ask your friend for a new one.'
          }
        />
        <div className="px-4 mt-4 flex flex-col gap-2.5">
          {phase === 'waiting' && !stranger && (
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(text)}`}
                target="_blank"
                rel="noreferrer"
                data-testid="live-share-whatsapp"
                className={GOLD_BUTTON}
              >
                <MessageCircle className="w-6 h-6" />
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
                {copied ? <Check className="w-6 h-6 text-win" /> : <Copy className="w-6 h-6" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
            </div>
          )}
          {phase !== 'full' && !stranger && !snapshot.alertsOn && (
            <AlertButton onEnable={onEnableAlerts} label={phase === 'waiting' ? 'Alert me when they join' : 'Alert me when it starts'} />
          )}
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 py-2 flex items-center gap-2.5 text-[16px] text-soft">
              {phase === 'full' ? null : connected ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin shrink-0" />
                  <span>{phase === 'waiting' ? 'Waiting for them' : 'Looking for them'}</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-6 h-6 shrink-0" />
                  <span>Connecting…</span>
                </>
              )}
            </span>
            <button type="button" onClick={onCancel} data-testid="live-cancel" className={`${QUIET_BUTTON} shrink-0`}>
              {phase === 'full' ? 'Close' : 'Cancel'}
            </button>
          </div>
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
        : canClaimWin
          ? `${friendName} stopped playing`
        : drawOffer === 'mine'
          ? 'Draw offered'
          : isMyTurn
            ? 'Your move'
            : `${friendName} to move`;

  return (
    <>
    {isUntimed && !snapshot.alertsOn && (
      <div className="game-row message-bar">
        <AlertButton onEnable={onEnableAlerts} label="Alert me when it’s my move" />
      </div>
    )}
    <div className="slab game-row message-bar p-1 flex short:flex-wrap items-stretch justify-between gap-2" data-testid="live-game-bar">
      <span role="status" className="min-w-0 min-h-[40px] pl-2 flex items-center gap-2 text-[15px] font-semibold text-ivory">
        <span
          aria-hidden="true"
          className={`w-2.5 h-2.5 rounded-full shrink-0 ${connected && friendOnline ? 'bg-go' : 'bg-[#EA8C0B]'}`}
        />
        <span className="truncate">{status}</span>
      </span>
      <div className="flex items-stretch gap-1.5 shrink-0">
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
              className={`${QUIET_BUTTON} ${confirmResign ? 'ruby' : ''}`}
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
      className="fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] flex justify-center pointer-events-none"
    >
      <div className="pointer-events-auto w-full max-w-lg slab m-2 p-1.5 min-h-[56px] pl-4 flex items-center justify-between gap-3">
        <span role="status" className="min-w-0 truncate text-[17px] font-semibold text-ivory">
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
