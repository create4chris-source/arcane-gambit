import React, { useEffect, useRef } from 'react';
import { ShieldAlert } from './icons';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { GOLD_BUTTON, QUIET_BUTTON } from './home/ui';
import { Slab, SlabHead } from './Slab';
import { useBackLayer } from '../services/backButton';

export interface SafetyWarning {
  title: string;
  /** Why the move is risky. Without it, this only asks to confirm the move. */
  body?: string;
  onPlay: () => void;
}

/** Asks before a move that loses a piece, or before every move for those who want that. It sits below the board, so the position stays in view. */
export const SafetyPrompt: React.FC<{ warning: SafetyWarning | null; onClose: () => void; onTurnOff: () => void }> = ({
  warning,
  onClose,
  onTurnOff,
}) => {
  const { mounted, shown } = useAnimatedPresence(Boolean(warning), 200);
  const last = useRef<SafetyWarning | null>(warning);
  if (warning) last.current = warning;
  const backRef = useRef<HTMLButtonElement>(null);
  useBackLayer(Boolean(warning), onClose);
  useEffect(() => {
    if (warning) backRef.current?.focus({ preventScroll: true });
  }, [warning]);
  const text = warning ?? last.current;
  if (!mounted || !text) return null;
  return (
    <div onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <Slab
        shown={shown}
        role="alertdialog"
        labelledBy="safety-title"
        testId="safety-prompt"
        zClass="z-[45]"
        actions={
          <div className="grid grid-cols-2 gap-2.5">
            <button ref={backRef} type="button" onClick={onClose} data-testid="safety-back" className={text.body ? GOLD_BUTTON : `${QUIET_BUTTON} min-h-[56px]`}>
              Choose again
            </button>
            <button
              type="button"
              data-testid="safety-play"
              onClick={() => {
                onClose();
                text.onPlay();
              }}
              className={text.body ? `${QUIET_BUTTON} min-h-[56px]` : GOLD_BUTTON}
            >
              Play it
            </button>
          </div>
        }
      >
        <SlabHead
          titleId="safety-title"
          mark={
            text.body ? (
              <span className="grid place-items-center bg-[#E58F2A] text-void">
                <ShieldAlert className="w-11 h-11" />
              </span>
            ) : undefined
          }
          title={text.title}
          detail={
            text.body && (
              <>
                {text.body} Play it anyway?{' '}
                <button type="button" onClick={onTurnOff} data-testid="safety-off" className="block min-h-[40px] pr-4 text-left font-semibold text-mute underline underline-offset-4 cursor-pointer">
                  Stop warning me
                </button>
              </>
            )
          }
        />
      </Slab>
    </div>
  );
};
