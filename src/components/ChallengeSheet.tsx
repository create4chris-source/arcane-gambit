import React, { useEffect, useState } from 'react';
import { RUSH_MODES } from '../chess/rush';
import { hasPlayedSeed, readChallenge, type RushChallenge } from '../chess/challenge';
import type { RushMode } from '../chess/types';
import { replaceUrl, useBackLayer } from '../services/backButton';
import { Slab, SlabBody } from './Slab';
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
    <Slab
      modal
      shown
      labelledBy="challenge-title"
      testId="challenge-sheet"
      zClass="z-50"
      actions={
        <div className="grid grid-cols-[1fr_2fr] gap-2.5">
          <button type="button" onClick={close} className={`${QUIET_BUTTON} min-h-[60px]`}>
            Not now
          </button>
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
            className={GOLD_BUTTON}
          >
            {busy ? 'Getting the puzzles…' : 'Start'}
          </button>
        </div>
      }
    >
      <div className="flex items-stretch gap-4 px-4 pt-4">
        <p className="min-w-28 px-4 py-3 rounded-[22px] grid place-items-center mark-gold text-[72px] font-bold leading-none tabular-nums">{challenge.score}</p>
        <h2 id="challenge-title" className="px-4 py-6 font-display text-[23px] font-bold leading-[1.15] text-ivory text-balance">
          <bdi>{challenge.name}</bdi> challenges you to beat this
        </h2>
      </div>
      <SlabBody>
        <p>
          Puzzle Rush, {spec.seconds === null ? 'no clock' : spec.name}. You get the same puzzles in the same order, and three mistakes end the run.
        </p>
        {hasPlayedSeed(challenge.seed) && <p className="text-mute">You have played these puzzles before, so this run is only for fun.</p>}
        {trouble && (
          <p role="alert" className="text-danger-ink">
            {TROUBLE[trouble]}
          </p>
        )}
      </SlabBody>
    </Slab>
  );
};
