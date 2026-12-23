import { useCallback, useRef, useState, type RefObject } from 'react';
import { engineClient } from '../chess/engineClient';
import type { TacticalMotif } from '../chess/types';
import { audioEngine } from '../services/audio';

/** Shows a fork, pin, skewer or discovered check for a moment after the move that made it. */
export function useTacticalMotif(gameSessionIdRef: RefObject<number>) {
  const [motif, setMotif] = useState<TacticalMotif | null>(null);
  const [isShown, setIsShown] = useState<boolean>(false);
  const nonceRef = useRef<number>(1);
  const timerRef = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsShown(false);
    setMotif(null);
  }, []);

  const detect = useCallback(
    (fenBefore: string, moveUci: string, fenAfter: string, sessionId: number) => {
      engineClient
        .detectMotif(fenBefore, moveUci, fenAfter)
        .then((found) => {
          if (gameSessionIdRef.current !== sessionId || !found) return;
          const stamped: TacticalMotif = {
            ...found,
            nonce: ++nonceRef.current,
          };
          audioEngine.playTacticalMotif(stamped.type);
          setMotif(stamped);
          setIsShown(true);

          if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
          }
          timerRef.current = window.setTimeout(() => {
            setIsShown(false);
            setMotif(null);
            timerRef.current = null;
          }, 1450);
        })
        .catch(() => {});
    },
    [gameSessionIdRef],
  );

  return { motif, isShown, detect, clear };
}
