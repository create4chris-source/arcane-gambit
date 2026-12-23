import React, { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from './icons';
import { useBackLayer } from '../services/backButton';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  headerLeft?: React.ReactNode;
  subHeader?: React.ReactNode;
  footer?: React.ReactNode;
  ariaLabel: string;
  testId?: string;
  maxHeightClass?: string;
  children: React.ReactNode;
}

/** A slab that rises from the bottom edge. Swipe it down, tap outside or press Escape to close it. */
export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  headerLeft,
  subHeader,
  footer,
  ariaLabel,
  testId,
  maxHeightClass = 'max-h-[86dvh]',
  children,
}) => {
  const { mounted, shown } = useAnimatedPresence(open, 340);
  useBackLayer(open, onClose);

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startY: number;
    lastY: number;
    lastTime: number;
    velocityY: number;
    deltaY: number;
    fromBody: boolean;
  }>({
    active: false,
    pointerId: -1,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    velocityY: 0,
    deltaY: 0,
    fromBody: false,
  });

  // Reset any leftover inline drag transform whenever sheet re-opens
  useEffect(() => {
    if (open && sheetRef.current) {
      sheetRef.current.style.transform = '';
      sheetRef.current.style.transition = '';
    }
    if (open && backdropRef.current) {
      backdropRef.current.style.opacity = '';
      backdropRef.current.style.transition = '';
    }
  }, [open, mounted]);

  // Dismiss on Escape key
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const applyDragTransform = useCallback((dy: number) => {
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (!sheet) return;
    sheet.style.transition = 'none';
    sheet.style.transform = `translate3d(0, ${dy}px, 0)`;
    if (backdrop) {
      backdrop.style.transition = 'none';
      const fade = Math.max(0.15, 1 - dy / 340);
      backdrop.style.opacity = String(fade);
    }
  }, []);

  const resetDragTransform = useCallback(() => {
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (sheet) {
      sheet.style.transition = '';
      sheet.style.transform = '';
    }
    if (backdrop) {
      backdrop.style.transition = '';
      backdrop.style.opacity = '';
    }
  }, []);

  const handleDragStart = useCallback((e: React.PointerEvent, fromBody: boolean) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (fromBody && bodyRef.current && bodyRef.current.scrollTop > 2) return;
    const target = e.target as HTMLElement | null;
    if (!fromBody && target?.closest('button, a, input, select, textarea')) return;

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: performance.now(),
      velocityY: 0,
      deltaY: 0,
      fromBody,
    };

    if (!fromBody) {
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }
  }, []);

  const handleDragMove = useCallback(
    (e: React.PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.active || ds.pointerId !== e.pointerId) return;

      const rawDy = e.clientY - ds.startY;
      // If initiated inside scrollable body, cancel sheet drag if user scrolls upward into content
      if (ds.fromBody && rawDy < 0 && ds.deltaY === 0) {
        ds.active = false;
        return;
      }

      const now = performance.now();
      const dt = Math.max(1, now - ds.lastTime);
      ds.velocityY = (e.clientY - ds.lastY) / dt;
      ds.lastY = e.clientY;
      ds.lastTime = now;

      // Clamp upward drag to 0 so the sheet never detaches from the bottom edge
      const clampedDy = Math.max(0, rawDy);
      ds.deltaY = clampedDy;

      if (clampedDy > 2) {
        applyDragTransform(clampedDy);
      }
    },
    [applyDragTransform],
  );

  const handleDragEnd = useCallback(
    (e: React.PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.active || ds.pointerId !== e.pointerId) return;
      ds.active = false;

      const shouldDismiss = ds.deltaY > 88 || (ds.deltaY > 36 && ds.velocityY > 0.45);
      if (shouldDismiss) {
        resetDragTransform();
        onClose();
      } else if (ds.deltaY > 0) {
        resetDragTransform();
      }
    },
    [onClose, resetDragTransform],
  );

  if (!mounted) return null;

  // Rendered on the page body so no parent can place it underneath the bottom controls
  return createPortal(
    <div
      ref={backdropRef}
      data-state={shown ? 'open' : 'closed'}
      className="ui-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      data-testid={testId}
      onClick={onClose}
    >
      <div
        ref={sheetRef}
        data-state={shown ? 'open' : 'closed'}
        className={`ui-sheet w-full sm:max-w-lg ${maxHeightClass} sheet flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Swipeable Handle + Pinned Header Zone */}
        <div
          onPointerDown={(e) => handleDragStart(e, false)}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="shrink-0 select-none touch-none cursor-grab active:cursor-grabbing"
        >
          <span className="block mx-auto mt-2.5 -mb-1 w-11 h-1.5 rounded-full bg-[#050a1b] shadow-[0_1px_0_rgba(150,178,245,0.3)] sm:hidden" aria-hidden="true" />
          <div className="flex items-stretch" data-testid="bottom-sheet-handle">
            {headerLeft}
            <div className="min-w-0 flex-1 px-4 py-3 flex flex-col justify-center">
              <h2 className="font-display text-[25px] font-bold leading-[1.15] text-ivory text-balance">{title}</h2>
              {subtitle && <div className="mt-0.5 text-[16px] leading-snug text-mute">{subtitle}</div>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${ariaLabel}`}
              data-testid="bottom-sheet-close"
              className="w-16 min-h-[64px] shrink-0 grid place-items-center ui-press text-soft hover:text-ivory cursor-pointer -outline-offset-2"
            >
              <X className="w-7 h-7" />
            </button>
          </div>
        </div>

        {/* Optional Pinned SubHeader (e.g. Segmented Tabs) */}
        {subHeader && <div className="shrink-0">{subHeader}</div>}

        {/* Internal Scrolling Body (Header stays pinned!) */}
        <div
          ref={bodyRef}
          onPointerDown={(e) => handleDragStart(e, true)}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain gutter in-sheet pt-2 pb-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          {children}
        </div>

        {/* Optional Pinned Footer */}
        {footer && (
          <div className="shrink-0 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};
