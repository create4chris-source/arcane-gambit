import React, { useEffect, useRef } from 'react';
import { DANGER_BUTTON, QUIET_BUTTON } from './home/ui';
import { Slab, SlabBody, SlabHead } from './Slab';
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
  return (
    <Slab
      modal
      shown
      role="alertdialog"
      labelledBy="confirm-title"
      describedBy="confirm-body"
      testId="confirm-dialog"
      zClass="z-[70]"
      onOutside={onClose}
      actions={
        <div className="grid grid-cols-2 gap-2.5">
          <button ref={cancelRef} type="button" onClick={onClose} className={`${QUIET_BUTTON} min-h-[60px]`}>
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
            className={`${DANGER_BUTTON} min-h-[60px]`}
          >
            {request.confirmLabel}
          </button>
        </div>
      }
    >
      <SlabHead titleId="confirm-title" title={request.title} />
      <SlabBody>
        <p id="confirm-body">{request.body}</p>
      </SlabBody>
    </Slab>
  );
};
