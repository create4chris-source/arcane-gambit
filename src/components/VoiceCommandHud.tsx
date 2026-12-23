import React from 'react';
import { Notice } from './GameParts';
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

/** What the microphone heard, in the strip above the board. */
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
    <Notice
      testId="voice-command-pill"
      tint={isError ? '#E2575A' : isAmbiguous ? '#E58F2A' : isConfirmed ? '#34D399' : undefined}
      mark={
        isAmbiguous || isError ? (
          <AlertTriangle className="w-7 h-7" />
        ) : isConfirmed ? (
          <Check className="w-7 h-7" />
        ) : (
          <span className="flex items-center gap-[3px] h-6">
            {WAVE_BARS.map((bar, idx) => (
              <span key={idx} className={`voice-wave-bar w-[3px] bg-void ${bar.height}`} style={{ animationDelay: bar.delay }} />
            ))}
          </span>
        )
      }
      action={
        isListening && (
          <button
            type="button"
            onClick={onStopListening}
            aria-label="Stop listening"
            data-testid="voice-command-stop-btn"
            className="ui-press w-11 h-11 shrink-0 grid place-items-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        )
      }
    >
      <span data-testid="voice-command-text">{displayText}</span>
    </Notice>
  );
};
