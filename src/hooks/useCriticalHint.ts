import { useEffect, useState } from 'react';
import { engineClient } from '../chess/engineClient';
import type { CriticalPositionHint } from '../chess/types';

/** Looks at the position before the player moves, and says so when it needs care. */
export function useCriticalHint(fen: string, isWanted: boolean): CriticalPositionHint | null {
  const [hint, setHint] = useState<CriticalPositionHint | null>(null);
  useEffect(() => {
    setHint(null);
    if (!isWanted) return;
    let cancelled = false;
    engineClient
      .detectCriticalPosition(fen)
      .then((found) => !cancelled && found.isCritical && setHint(found))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [fen, isWanted]);
  return hint;
}
