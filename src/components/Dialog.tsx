import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from './icons';
import { useBackLayer } from '../services/backButton';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  headerLeft?: React.ReactNode;
  subHeader?: React.ReactNode;
  footer?: React.ReactNode;
  ariaLabel: string;
  testId?: string;
  children: React.ReactNode;
}

/** A card in the middle of the screen. Its title and buttons stay put while the text scrolls. Tap outside or press Escape to close it. */
export const Dialog: React.FC<DialogProps> = ({ open, onClose, title, subtitle, headerLeft, subHeader, footer, ariaLabel, testId, children }) => {
  const { mounted, shown } = useAnimatedPresence(open, 200);
  const cardRef = useRef<HTMLDivElement>(null);
  useBackLayer(open, onClose);

  useEffect(() => {
    if (!open || !mounted) return;
    const previous = document.activeElement;
    cardRef.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!mounted) return null;

  // Rendered on the page body so no parent can place it underneath the bottom controls
  return createPortal(
    <div
      data-state={shown ? 'open' : 'closed'}
      className="ui-backdrop card-stage z-50 bg-[#020612]/70"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      data-testid={testId}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div ref={cardRef} tabIndex={-1} data-state={shown ? 'open' : 'closed'} className="ui-card card max-w-[25rem] outline-none">
        <div className="shrink-0 flex items-stretch">
          {headerLeft}
          <div className="min-w-0 flex-1 pl-5 pr-1 pt-4 pb-3 flex flex-col justify-center">
            <h2 className="font-display text-[21px] font-bold leading-[1.15] text-ivory text-balance">{title}</h2>
            {subtitle && <div className="mt-0.5 text-[15px] leading-snug text-mute">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${ariaLabel}`}
            data-testid="dialog-close"
            className="w-13 min-h-[52px] shrink-0 grid place-items-center ui-press text-soft hover:text-ivory cursor-pointer -outline-offset-2"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        {subHeader && <div className="shrink-0">{subHeader}</div>}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain gutter in-sheet pt-1 pb-5">{children}</div>
        {footer && <div className="shrink-0 px-4 pt-2 pb-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
};
