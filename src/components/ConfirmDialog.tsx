import React, { useEffect, useRef } from 'react';
import { useBackLayer } from '../services/backButton';

export interface ConfirmRequest {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
}

/** Asks before something that cannot be undone. */
export const ConfirmDialog: React.FC<{ request: ConfirmRequest | null; onClose: () => void }> = ({
  request,
  onClose,
}) => {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  useBackLayer(Boolean(request), onClose);

  useEffect(() => {
    if (!request) return;
    const previous = document.activeElement;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        (document.activeElement === cancelRef.current ? confirmRef : cancelRef).current?.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      if (previous instanceof HTMLElement) previous.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  if (!request) return null;
  const button = 'ui-press flex-1 min-h-[48px] px-3 rounded-xl text-[14px] font-semibold cursor-pointer';
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-body"
      data-testid="confirm-dialog"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-sm rounded-3xl bg-[#141824] ring-1 ring-[#D4AF37]/45 p-5 space-y-4">
        <div>
          <h2 id="confirm-title" className="text-[18px] font-bold text-[#F4EFE6]">
            {request.title}
          </h2>
          <p id="confirm-body" className="mt-1.5 text-[14px] text-[#C8CFDC] leading-snug">
            {request.body}
          </p>
        </div>
        <div className="flex gap-2">
          <button ref={cancelRef} type="button" onClick={onClose} className={`${button} bg-[#D4AF37] text-[#0B0D14]`}>
            {request.cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            data-testid="confirm-yes"
            onClick={() => {
              onClose();
              request.onConfirm();
            }}
            className={`${button} bg-[#1B2133] ring-1 ring-[#F87171]/50 text-[#FECACA]`}
          >
            {request.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
