import { useCallback, useRef, type RefObject } from 'react';

/** The result of a game waits for the last animation. */
export function useGameEndDelay(gameSessionIdRef: RefObject<number>) {
  const pendingRef = useRef<{ run: () => void; timer: number; session: number } | null>(null);
  /** Opens the result once the final animation has played, or at once when it is skipped. */
  const schedule = useCallback((run: () => void, delayMs: number) => {
    const end = () => {
      pendingRef.current = null;
      run();
    };
    pendingRef.current = { run: end, timer: window.setTimeout(end, delayMs), session: gameSessionIdRef.current };
  }, [gameSessionIdRef]);
  const skip = useCallback(() => {
    if (!pendingRef.current) return;
    window.clearTimeout(pendingRef.current.timer);
    pendingRef.current.run();
  }, []);
  return { schedule, skip, pendingRef };
}
