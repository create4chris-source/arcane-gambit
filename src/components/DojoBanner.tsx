import React from 'react';
import {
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
      className="relative z-20 shrink-0 px-2.5 sm:px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1 flex flex-col gap-1.5"
      data-testid="dojo-banner"
    >
      {/* Top Compact Row: Back + Drill Title + Moves & Star Target + Coach Overlay Toggle + Mute */}
      <div className="flex items-center justify-between gap-2 bg-[#121624]/92 border border-white/10 rounded-xl px-2.5 py-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackToTitle}
            aria-label="Back to Title"
            className="ui-press min-w-[36px] min-h-[36px] rounded-lg bg-white/5 hover:bg-white/10 text-[#A9B1C2] hover:text-[#F3EFE6] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span className="font-display text-xs sm:text-sm font-semibold text-[#F3EFE6] truncate">
                {drill.title}
              </span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[10px] font-mono-chess font-semibold text-[#E8C967] whitespace-nowrap">
                {drill.objectiveLabel}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#A9B1C2]">
              <span className="font-mono-chess tabular-nums">
                Move <strong className="text-[#F3EFE6]">{playerMoves}</strong>/{drill.maxMoves}
              </span>
              <span className="text-white/20">•</span>
              <span className="inline-flex items-center gap-0.5" aria-label={`Projected ${projectedStars} stars`}>
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`w-3 h-3 ${
                      n <= projectedStars
                        ? 'text-[#E8C967] fill-[#E8C967]'
                        : 'text-white/15'
                    }`}
                  />
                ))}
              </span>
              {isThinking && (
                <>
                  <span className="text-white/20">•</span>
                  <span className="text-[#7CEAE4] font-medium">GM thinking…</span>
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
            className={`ui-press min-h-[36px] px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
              coachOverlayEnabled
                ? 'bg-[#1BADA6]/20 border-[#7CEAE4]/50 text-[#9CF5EE]'
                : 'bg-white/5 border-white/10 text-[#A9B1C2] hover:text-[#F3EFE6]'
            }`}
          >
            {coachOverlayEnabled ? (
              <Eye className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden xs:inline sm:inline">Coach</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
            className="ui-press min-w-[36px] min-h-[36px] rounded-lg bg-white/5 hover:bg-white/10 text-[#A9B1C2] hover:text-[#F3EFE6] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Live 1-Sentence Tactical Tip Bar (shown whenever Coach Overlay is enabled) */}
      {coachOverlayEnabled && guide && status === 'playing' && (
        <div
          data-testid="dojo-coach-tip"
          className={`flex items-center gap-2 rounded-xl px-3 py-2 border text-xs leading-snug ${
            ros?.kingInside
              ? 'bg-[#2A1B10]/92 border-[#E58F2A]/50 text-[#FFD9AA]'
              : 'bg-[#101926]/92 border-[#7CEAE4]/30 text-[#D7ECEB]'
          }`}
        >
          <Sparkles
            className={`w-3.5 h-3.5 shrink-0 ${
              ros?.kingInside ? 'text-[#FFA94D]' : 'text-[#7CEAE4]'
            }`}
          />
          <p className="min-w-0 flex-1">{guide.tip}</p>
        </div>
      )}
    </header>
  );
};
