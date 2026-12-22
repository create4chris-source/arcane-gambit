import React, { useEffect, useRef } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { useBackLayer } from '../services/backButton';

export interface SafetyWarning {
  title: string;
  body: string;
  onPlay: () => void;
}

/** Asks before a move that loses a piece. It sits below the board, so the position stays in view. */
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
  const button = 'ui-press min-h-[50px] px-3 rounded-xl text-[15px] font-semibold cursor-pointer';
  return (
    <div
      role="alertdialog"
      aria-labelledby="safety-title"
      aria-describedby="safety-body"
      data-testid="safety-prompt"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="fixed inset-x-0 bottom-0 z-[45] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none flex justify-center"
    >
      <div
        data-state={shown ? 'open' : 'closed'}
        className={`ui-toast w-full max-w-lg rounded-3xl bg-[#141824] ring-1 ring-[#E58F2A]/60 p-4 shadow-[0_18px_50px_rgba(0,0,0,0.7)] ${warning ? 'pointer-events-auto' : ''}`}
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 w-6 h-6 shrink-0 text-[#FFB566]" aria-hidden="true" />
          <div className="min-w-0">
            <h2 id="safety-title" className="text-[18px] font-bold leading-tight text-[#F4EFE6]">
              {text.title}
            </h2>
            <p id="safety-body" className="mt-1 text-[14px] leading-snug text-[#C8CFDC]">
              {text.body} Play it anyway?
            </p>
          </div>
        </div>
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button ref={backRef} type="button" onClick={onClose} data-testid="safety-back" className={`${button} bg-[#D4AF37] text-[#0B0D14]`}>
            Choose again
          </button>
          <button
            type="button"
            data-testid="safety-play"
            onClick={() => {
              onClose();
              text.onPlay();
            }}
            className={`${button} bg-[#1B2133] hover:bg-[#232B42] text-[#F4EFE6]`}
          >
            Play it
          </button>
        </div>
        <button
          type="button"
          onClick={onTurnOff}
          data-testid="safety-off"
          className="mt-1.5 -mb-1.5 w-full min-h-[44px] text-[13px] font-medium text-[#9AA3B5] hover:text-[#F4EFE6] cursor-pointer"
        >
          Stop warning me
        </button>
      </div>
    </div>
  );
};
