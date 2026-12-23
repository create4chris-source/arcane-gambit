import React from 'react';
import { ArrowRight, Check, Star, X } from './icons';
import type { EndgameDrill } from '../chess/types';
import { useBackLayer } from '../services/backButton';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { GOLD_BUTTON, QUIET_BUTTON } from './home/ui';
import { Fact, Slab, SlabBody, SlabHead } from './Slab';
import type { DojoSessionStatus } from '../hooks/useDojoSession';

interface DojoResultCardProps {
  open: boolean;
  drill: EndgameDrill | null;
  status: DojoSessionStatus;
  reason: string;
  movesUsed: number;
  stars: 1 | 2 | 3 | null;
  totalStars: number;
  maxStars: number;
  hasNextDrill: boolean;
  onNextDrill: () => void;
  onRetry: () => void;
  onOpenDojoMenu: () => void;
  onClose: () => void;
}

export const DojoResultCard: React.FC<DojoResultCardProps> = ({
  open,
  drill,
  status,
  reason,
  movesUsed,
  stars,
  totalStars,
  maxStars,
  hasNextDrill,
  onNextDrill,
  onRetry,
  onOpenDojoMenu,
  onClose,
}) => {
  const { mounted, shown } = useAnimatedPresence(open && Boolean(drill) && status !== 'playing', 240);
  useBackLayer(open, onClose);
  if (!mounted || !drill) return null;

  const isWin = status === 'won';

  const title = isWin ? 'Endgame solved' : 'Not this time';
  return (
    <Slab
      modal
      shown={shown}
      onClose={onClose}
      closeLabel="Look at the board"
      label={title}
      testId="dojo-result-card"
      actions={
        <>
          {isWin && hasNextDrill ? (
            <button type="button" onClick={onNextDrill} className={GOLD_BUTTON}>
              <span>Next endgame</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button type="button" onClick={onRetry} className={GOLD_BUTTON}>
              {isWin ? 'Play it again' : 'Try again'}
            </button>
          )}
          <div className="grid grid-flow-col auto-cols-fr gap-2.5">
            {isWin && hasNextDrill && (
              <button type="button" onClick={onRetry} className={QUIET_BUTTON}>
                Play it again
              </button>
            )}
            <button type="button" onClick={onOpenDojoMenu} className={QUIET_BUTTON}>
              All endgames
            </button>
          </div>
        </>
      }
    >
      <SlabHead
        mark={
          isWin ? (
            <span className="grid place-items-center mark-green">
              <Check />
            </span>
          ) : (
            <span className="grid place-items-center bg-danger text-ivory">
              <X />
            </span>
          )
        }
        title={title}
        detail={drill.title}
      />
      <SlabBody>
        {isWin && stars && (
          <div className="flex gap-1" role="img" aria-label={`${stars} of 3 stars`} data-testid="dojo-earned-stars">
            {[1, 2, 3].map((n) => (
              <Star key={n} className={`w-9 h-9 ${n <= stars ? 'text-gold' : 'text-slate'}`} />
            ))}
          </div>
        )}
        <p>{reason}</p>
        <dl className="grid grid-cols-2 gap-4">
          <Fact name="Moves used" value={`${movesUsed} / ${drill.maxMoves}`} />
          <Fact name="Stars, all endgames" value={`${totalStars} / ${maxStars}`} />
        </dl>
      </SlabBody>
    </Slab>
  );
};
