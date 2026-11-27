import { useEffect, useState } from 'react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Interruptible CSS-transition mount/unmount lifecycle hook.
 * Keeps elements mounted just long enough for GPU-only exit transitions to finish,
 * and seamlessly retargets mid-flight if `open` flips back to `true` before unmount.
 */
export function useAnimatedPresence(open: boolean, exitDurationMs = 200): {
  mounted: boolean;
  shown: boolean;
} {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(open);

  useEffect(() => {
    const reduced = prefersReducedMotion();

    if (open) {
      setMounted(true);
      if (reduced) {
        setShown(true);
        return;
      }
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setShown(true);
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    } else {
      setShown(false);
      if (reduced || exitDurationMs <= 0) {
        setMounted(false);
        return;
      }
      const timer = window.setTimeout(() => {
        setMounted(false);
      }, exitDurationMs);
      return () => window.clearTimeout(timer);
    }
  }, [open, exitDurationMs]);

  return { mounted, shown };
}
