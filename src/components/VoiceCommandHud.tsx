import React from 'react';
import { AlertTriangle, Check, X } from './icons';
import type { VoiceFeedbackTone } from '../hooks/useVoiceCommand';

interface VoiceCommandHudProps {
  isListening: boolean;
  liveTranscript: string;
  feedbackTone: VoiceFeedbackTone;
  feedbackMessage: string | null;
  onStopListening: () => void;
}

const WAVE_BARS = [
  { delay: '0ms', height: 'h-3' },
  { delay: '140ms', height: 'h-4' },
  { delay: '260ms', height: 'h-5' },
  { delay: '110ms', height: 'h-4' },
  { delay: '220ms', height: 'h-3' },
];

/** What the microphone heard, on the bottom edge of the board. */
export const VoiceCommandHud: React.FC<VoiceCommandHudProps> = ({
  isListening,
  liveTranscript,
  feedbackTone,
  feedbackMessage,
  onStopListening,
}) => {
  const showHud = isListening || Boolean(feedbackMessage);
  if (!showHud) return null;

  const isAmbiguous = feedbackTone === 'ambiguous';
  const isError = feedbackTone === 'error';
  const isConfirmed = feedbackTone === 'confirmed';

  const displayText =
    feedbackMessage
      ? feedbackMessage
      : liveTranscript
        ? `Listening: ${liveTranscript}`
        : 'Listening. Say a move, like "knight f3"';

  return (
    <div
      data-testid="voice-command-pill"
      data-voice-tone={feedbackTone}
      role="status"
      aria-live="polite"
      className="absolute bottom-0 left-1/2 -translate-x-1/2 z-25 w-max max-w-full min-h-12 flex items-stretch bg-void text-ivory"
    >
      <span
        className={`w-12 shrink-0 grid place-items-center ${
          isError ? 'bg-danger text-ivory' : isAmbiguous ? 'bg-[#E58F2A] text-void' : isConfirmed ? 'bg-go text-void' : 'bg-sand text-void'
        }`}
        aria-hidden="true"
      >
        {isAmbiguous || isError ? (
          <AlertTriangle className="w-6 h-6" />
        ) : isConfirmed ? (
          <Check className="w-7 h-7" />
        ) : (
          <span className="flex items-center gap-[3px] h-6">
            {WAVE_BARS.map((bar, idx) => (
              <span key={idx} className={`voice-wave-bar w-[3px] bg-void ${bar.height}`} style={{ animationDelay: bar.delay }} />
            ))}
          </span>
        )}
      </span>
      <span data-testid="voice-command-text" className="min-w-0 self-center px-3 py-2 text-[16px] font-semibold leading-tight">
        {displayText}
      </span>
      {isListening && (
        <button
          type="button"
          onClick={onStopListening}
          aria-label="Stop listening"
          data-testid="voice-command-stop-btn"
          className="w-12 shrink-0 grid place-items-center hover:bg-raised cursor-pointer -outline-offset-2"
        >
          <X className="w-6 h-6" />
        </button>
      )}
    </div>
  );
};
