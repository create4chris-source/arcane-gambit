import { useCallback, useEffect, useState } from 'react';

/** True once `pending` has lasted `delayMs`, so a result waits for the last move to finish on the board. */
export function useAfterMove(pending: boolean, delayMs: number): [ready: boolean, showNow: () => void] {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!pending) {
      setReady(false);
      return;
    }
    const timer = window.setTimeout(() => setReady(true), delayMs);
    return () => window.clearTimeout(timer);
    // The delay belongs to the move that ended it and is read once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);
  const showNow = useCallback(() => setReady(true), []);
  return [pending && ready, showNow];
}
