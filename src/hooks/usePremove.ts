import { useCallback, useRef, useState } from 'react';
import type { Chess, Color, Square } from 'chess.js';
import { resolvePremoveTap } from '../chess/competitiveRules';
import type { PremoveSpec } from '../chess/types';

/** A move chosen while the bot is still thinking. The refs hold the same values, for code that runs after a wait. */
export function usePremove() {
  const [origin, setOrigin] = useState<Square | null>(null);
  const [queued, setQueued] = useState<PremoveSpec | null>(null);
  const originRef = useRef<Square | null>(null);
  const queuedRef = useRef<PremoveSpec | null>(null);

  const set = useCallback((nextOrigin: Square | null, nextQueued: PremoveSpec | null) => {
    originRef.current = nextOrigin;
    queuedRef.current = nextQueued;
    setOrigin(nextOrigin);
    setQueued(nextQueued);
  }, []);
  const clear = useCallback(() => set(null, null), [set]);

  /** Picks the piece, queues its move or calls it off. Returns whether the tap did anything. */
  const tap = useCallback(
    (chess: Chess, playerColor: Color, square: Square): boolean => {
      const outcome = resolvePremoveTap(chess, playerColor, square, originRef.current, queuedRef.current);
      if (outcome.action === 'selected_origin') set(outcome.origin, null);
      else if (outcome.action === 'queued') set(null, outcome.queued);
      else if (outcome.action === 'cancelled') clear();
      else return false;
      return true;
    },
    [set, clear],
  );

  return { origin, queued, originRef, queuedRef, clear, tap };
}
