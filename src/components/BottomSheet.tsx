import React, { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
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

/**
 * Touch-native iOS/Android Swipeable Bottom Sheet:
 * - Rounded 24px top corners, visible pill drag handle, dimmed backdrop scrim
 * - 60fps GPU-only pointer swipe-down-to-dismiss (handle/header + body top overscroll)
 * - Pinned header/subHeader & internal scrolling body padded for env(safe-area-inset-bottom)
 * - Interruptible 340ms cubic-bezier(0.22, 1, 0.36, 1) CSS transitions
 */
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
      className="ui-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/72 backdrop-blur-[2px] p-0 sm:px-4 sm:pb-4"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      data-testid={testId}
      onClick={onClose}
    >
      <div
        ref={sheetRef}
        data-state={shown ? 'open' : 'closed'}
        className={`ui-sheet w-full sm:max-w-lg ${maxHeightClass} flex flex-col rounded-t-[24px] sm:rounded-[24px] bg-[#141824]/96 backdrop-blur-xl shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_-18px_60px_rgba(0,0,0,0.72)] overflow-hidden`}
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
          {/* Visible Native Pill Drag Handle */}
          <div className="w-full pt-2.5 pb-1 flex items-center justify-center" aria-hidden="true">
            <span
              data-testid="bottom-sheet-handle"
              className="w-10 h-1.5 rounded-full bg-white/25"
            />
          </div>

          {/* Pinned Sheet Header */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 pt-1 pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {headerLeft}
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-[17px] sm:text-[18px] font-bold text-[#F4EFE6] truncate">
                  {title}
                </h2>
                {subtitle && (
                  <div className="text-[13px] text-[#9AA3B5] truncate mt-0.5">{subtitle}</div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${ariaLabel}`}
              data-testid="bottom-sheet-close"
              className="ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#9AA3B5] hover:text-[#F4EFE6] hover:bg-[#1B2133] shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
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
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        >
          {children}
        </div>

        {/* Optional Pinned Footer */}
        {footer && (
          <div className="shrink-0 px-4 sm:px-5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-[#0B0D14]/95 border-t border-white/[0.08]">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};
