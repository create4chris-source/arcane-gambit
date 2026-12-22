import React, { useEffect, useState } from 'react';
import { RUSH_MODES } from '../chess/rush';
import { hasPlayedSeed, readChallenge, type RushChallenge } from '../chess/challenge';
import type { RushMode } from '../chess/types';
import { replaceUrl, useBackLayer } from '../services/backButton';
import { GOLD_BUTTON, QUIET_BUTTON } from './home/ui';

interface ChallengeSheetProps {
  ready: boolean;
  onAccept: (mode: RushMode, challenge: RushChallenge) => Promise<'started' | 'offline' | 'update'>;
}

const TROUBLE = {
  offline: 'The puzzles have not been downloaded yet. Connect to the internet and try again.',
  update: 'Your friend has a different version of the game, so the puzzles would not match. You both need the latest version.',
};

/** Opens when a friend's Rush link does. */
export const ChallengeSheet: React.FC<ChallengeSheetProps> = ({ ready, onAccept }) => {
  const [challenge, setChallenge] = useState<RushChallenge | null>(null);
  const [trouble, setTrouble] = useState<keyof typeof TROUBLE | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const read = () => {
      const found = readChallenge(window.location.hash);
      if (!found) return;
      replaceUrl(window.location.pathname + window.location.search);
      setTrouble(null);
      setChallenge(found);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const open = ready && challenge !== null;
  const close = () => setChallenge(null);
  useBackLayer(open, close);
  if (!open) return null;

  const spec = RUSH_MODES.find((m) => m.id === challenge.mode)!;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="challenge-title" data-testid="challenge-sheet" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75">
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#141824] px-5 pt-7 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <p className="text-center text-[72px] font-bold leading-none tabular-nums text-[#F0D27A]">{challenge.score}</p>
        <h2 id="challenge-title" className="mt-3 text-center text-[20px] font-bold leading-snug text-[#F4EFE6] text-balance">
          <bdi>{challenge.name}</bdi> challenges you to beat this
        </h2>
        <p className="mt-2 text-center text-[14px] leading-relaxed text-[#C8CFDC]">
          Puzzle Rush, {spec.seconds === null ? 'no clock' : spec.name}. You get the same puzzles in the same order, and three mistakes end the run.
        </p>
        {hasPlayedSeed(challenge.seed) && (
          <p className="mt-3 text-center text-[13px] text-[#F0C15C]">You have played these puzzles before, so this run is only for fun.</p>
        )}
        {trouble && (
          <p role="alert" className="mt-3 text-center text-[13px] text-[#FCA5A5]">
            {TROUBLE[trouble]}
          </p>
        )}
        <button
          type="button"
          disabled={busy}
          data-testid="challenge-accept"
          onClick={async () => {
            setBusy(true);
            const outcome = await onAccept(challenge.mode, challenge);
            setBusy(false);
            if (outcome === 'started') close();
            else setTrouble(outcome);
          }}
          className={`${GOLD_BUTTON} mt-5 w-full`}
        >
          {busy ? 'Getting the puzzles…' : 'Start'}
        </button>
        <button type="button" onClick={close} className={`${QUIET_BUTTON} mt-2 w-full`}>
          Not now
        </button>
      </div>
    </div>
  );
};
