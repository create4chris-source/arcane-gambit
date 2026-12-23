import { useEffect, useRef, useState } from 'react';
import type { LastMoveVisual } from '../chess/types';

/** True for a moment after a pawn is taken en passant, which surprises people who do not know the rule. */
export function useEnPassantNotice(fen: string, lastMove: LastMoveVisual | null): boolean {
  const [isShown, setIsShown] = useState(false);
  const lastKeyRef = useRef('');
  useEffect(() => {
    if (!lastMove?.isEnPassant) {
      setIsShown(false);
      return;
    }
    const key = `${fen}|${lastMove.from}-${lastMove.to}`;
    if (key === lastKeyRef.current) return;
    lastKeyRef.current = key;
    setIsShown(true);
    const timer = window.setTimeout(() => setIsShown(false), 1650);
    return () => window.clearTimeout(timer);
  }, [fen, lastMove]);
  return isShown;
}
