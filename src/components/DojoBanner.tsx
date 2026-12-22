import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  GraduationCap,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { DojoCoachGuide, EndgameDrill } from '../chess/types';
import type { DojoSessionStatus } from '../hooks/useDojoSession';

interface DojoBannerProps {
  drill: EndgameDrill;
  playerMoves: number;
  status: DojoSessionStatus;
  isThinking: boolean;
  coachOverlayEnabled: boolean;
  guide: DojoCoachGuide | null;
  /** Set when the last move gave away the drill's result. */
  slip: string | null;
  muted: boolean;
  onToggleCoachOverlay: () => void;
  onToggleMute: () => void;
  onBackToTitle: () => void;
}

export const DojoBanner: React.FC<DojoBannerProps> = ({
  drill,
  playerMoves,
  status,
  isThinking,
  coachOverlayEnabled,
  guide,
  slip,
  muted,
  onToggleCoachOverlay,
  onToggleMute,
  onBackToTitle,
}) => {
  const [threeMax, twoMax] = drill.starThresholds;
  const projectedStars: 1 | 2 | 3 =
    drill.objective === 'hold_draw'
      ? 3
      : playerMoves <= threeMax
        ? 3
        : playerMoves <= twoMax
          ? 2
          : 1;

  const ros = guide?.ruleOfSquare;

  return (
    <header
      className="relative z-20 shrink-0 px-3 sm:px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1 flex flex-col gap-2"
      data-testid="dojo-banner"
    >
      {/* Top Compact Row: Back + Drill Title + Moves & Star Target + Coach Overlay Toggle + Mute */}
      <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2 bg-[#141824] border border-white/[0.08] rounded-2xl px-2.5 py-2 shadow-lg">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToTitle}
            aria-label="Back to home"
            className="ui-press min-w-[44px] min-h-[44px] rounded-xl bg-[#1B2133] border border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span className="text-[15px] font-semibold text-[#F4EFE6] truncate">
                {drill.title}
              </span>
              <span className="hidden roomy:inline-flex items-center px-2 py-0.5 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[12px] tabular-nums font-semibold text-[#D4AF37] whitespace-nowrap">
                {drill.objectiveLabel}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[12px] text-[#9AA3B5] whitespace-nowrap overflow-hidden">
              <span className="tabular-nums">
                Move <strong className="text-[#F4EFE6]">{playerMoves}</strong>/{drill.maxMoves}
              </span>
              <span className="text-white/20">•</span>
              <span className="inline-flex items-center gap-0.5" aria-label={`Projected ${projectedStars} stars`}>
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`w-3.5 h-3.5 ${
                      n <= projectedStars
                        ? 'text-[#D4AF37] fill-[#D4AF37]'
                        : 'text-white/15'
                    }`}
                  />
                ))}
              </span>
              {isThinking && (
                <>
                  <span className="text-white/20">•</span>
                  <span className="text-[#34D399] font-medium">Thinking…</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleCoachOverlay}
            aria-pressed={coachOverlayEnabled}
            data-testid="dojo-coach-toggle"
            className={`ui-press min-h-[44px] px-3 rounded-xl border text-[13px] font-medium flex short:hidden items-center gap-1.5 cursor-pointer ${
              coachOverlayEnabled
                ? 'bg-[#34D399]/15 border-[#34D399]/40 text-[#34D399]'
                : 'bg-[#1B2133] border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6]'
            }`}
          >
            {coachOverlayEnabled ? (
              <Eye className="w-4 h-4 shrink-0" />
            ) : (
              <EyeOff className="w-4 h-4 shrink-0" />
            )}
            <span className="hidden sm:inline">Coach</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
            className="ui-press min-w-[44px] min-h-[44px] rounded-xl bg-[#1B2133] border border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6] flex items-center justify-center cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#CA3431]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#D4AF37]" />
            )}
          </button>
        </div>
      </div>

      {/* The last move gave the result away. Shown even with the coach off. */}
      {slip && status === 'playing' && (
        <div
          role="status"
          data-testid="dojo-slip"
          className="w-full max-w-2xl mx-auto flex items-center gap-2 rounded-2xl px-3.5 py-2.5 border text-[13px] leading-snug bg-[#2A1B10] border-[#E58F2A]/50 text-[#FFD9AA]"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 text-[#FFA94D]" />
          <p className="min-w-0 flex-1">{slip}</p>
        </div>
      )}

      {/* Live 1-Sentence Tactical Tip Bar (shown whenever Coach Overlay is enabled) */}
      {coachOverlayEnabled && guide && !slip && status === 'playing' && (
        <div
          data-testid="dojo-coach-tip"
          className={`w-full max-w-2xl mx-auto flex items-center gap-2 rounded-2xl px-3.5 py-2.5 border text-[13px] leading-snug ${
            ros?.kingInside
              ? 'bg-[#2A1B10] border-[#E58F2A]/50 text-[#FFD9AA]'
              : 'bg-[#141824] border-[#34D399]/35 text-[#F4EFE6]'
          }`}
        >
          <Sparkles
            className={`w-4 h-4 shrink-0 ${
              ros?.kingInside ? 'text-[#FFA94D]' : 'text-[#34D399]'
            }`}
          />
          <p className="min-w-0 flex-1">{guide.tip}</p>
        </div>
      )}
    </header>
  );
};
