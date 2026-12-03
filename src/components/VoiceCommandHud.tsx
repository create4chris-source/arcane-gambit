import React from 'react';
import { AlertTriangle, Check, Mic, X } from 'lucide-react';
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

/**
 * Sleek bottom-of-board pulsing gold waveform mic pill & ambiguity/confirmation toast.
 * Uses solid obsidian surface (zero backdrop-blur over WebGL) and GPU-only waveform scaleY.
 */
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

  const containerStyle = isAmbiguous
    ? 'bg-[#1D1508]/95 border-[#F59E0B]/70 text-[#FEF3C7]'
    : isError
      ? 'bg-[#211014]/95 border-[#F87171]/60 text-[#FECACA]'
      : isConfirmed
        ? 'bg-[#151810]/95 border-[#D4AF37]/80 text-[#F7E396]'
        : 'bg-[#0E111B]/94 border-[#D4AF37]/55 text-[#F4EFE6]';

  const displayText =
    feedbackMessage
      ? feedbackMessage
      : liveTranscript
        ? `Listening… '${liveTranscript}'`
        : "Listening… say a move (e.g. 'Knight to F3')";

  return (
    <div
      data-testid="voice-command-pill"
      data-voice-tone={feedbackTone}
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 z-25 w-[min(calc(100%-1rem),26rem)] flex justify-center"
    >
      <div
        className={`pointer-events-auto min-h-[44px] max-w-full rounded-full border px-3.5 py-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.68)] flex items-center gap-2.5 transition-colors duration-200 ${containerStyle}`}
      >
        {/* Left Visual Indicator: Pulsing Gold Waveform (listening) / Check (confirmed) / Alert (ambiguous or error) */}
        {isAmbiguous ? (
          <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
        ) : isError ? (
          <AlertTriangle className="w-4 h-4 text-[#F87171] shrink-0" aria-hidden="true" />
        ) : isConfirmed ? (
          <span className="w-5 h-5 rounded-full bg-[#D4AF37]/25 border border-[#D4AF37]/70 flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5 text-[#F4D36E]" aria-hidden="true" />
          </span>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <Mic className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <div className="flex items-end gap-[2.5px] h-5 py-0.5">
              {WAVE_BARS.map((bar, idx) => (
                <span
                  key={idx}
                  className={`voice-wave-bar w-[2.5px] rounded-full bg-[#E8C967] ${bar.height}`}
                  style={{ animationDelay: bar.delay }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Live Recognized Transcript / Disambiguation Prompt */}
        <span
          data-testid="voice-command-text"
          className="text-[13px] font-medium leading-snug truncate"
        >
          {displayText}
        </span>

        {/* Quick Stop Listening Button when active */}
        {isListening && (
          <button
            type="button"
            onClick={onStopListening}
            aria-label="Stop Wizard Voice Command"
            data-testid="voice-command-stop-btn"
            className="ui-press w-7 h-7 -mr-1 rounded-full flex items-center justify-center text-[#9AA3B5] hover:text-[#F4EFE6] hover:bg-white/10 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
