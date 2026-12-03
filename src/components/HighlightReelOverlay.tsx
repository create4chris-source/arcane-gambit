import React from 'react';
import { ArrowLeft, Film } from 'lucide-react';
import type { HighlightMoment } from '../chess/highlights';

interface HighlightReelOverlayProps {
  isPlaying: boolean;
  moments: HighlightMoment[];
  activeIndex: number;
  phase: 'setup' | 'impact';
  onSkipToReview: () => void;
}

export const HighlightReelOverlay: React.FC<HighlightReelOverlayProps> = ({
  isPlaying,
  moments,
  activeIndex,
  phase,
  onSkipToReview,
}) => {
  if (!isPlaying || moments.length === 0) return null;
  const active = moments[activeIndex];
  if (!active) return null;

  const isImpact = phase === 'impact';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 sm:p-5"
      data-testid="highlight-reel-overlay"
      aria-live="polite"
    >
      {/* Top-Center Compact Cinematic Callout (No backdrop-blur over WebGL) */}
      <div className="w-full max-w-md mx-auto pt-[max(0.25rem,env(safe-area-inset-top))] space-y-2">
        {/* Progress Segments + Counter */}
        <div className="flex items-center gap-2 px-1">
          <div className="flex-1 flex items-center gap-1.5" aria-hidden="true">
            {moments.map((m, i) => (
              <div
                key={m.ply}
                className="h-1 flex-1 rounded-full overflow-hidden bg-white/15"
              >
                <div
                  className="h-full w-full rounded-full bg-[#D4AF37] origin-left transition-transform duration-300 motion-reduce:transition-none"
                  style={{
                    transform:
                      i < activeIndex
                        ? 'scaleX(1)'
                        : i === activeIndex
                          ? isImpact
                            ? 'scaleX(1)'
                            : 'scaleX(0.32)'
                          : 'scaleX(0)',
                  }}
                />
              </div>
            ))}
          </div>
          <span className="text-[12px] font-semibold tabular-nums text-[#E8C967] whitespace-nowrap shrink-0">
            {activeIndex + 1} / {moments.length}
          </span>
        </div>

        {/* Flashed Move Badge + 1-Line Subtitle Banner */}
        <div
          key={`${active.ply}-${phase}`}
          className={`rounded-2xl bg-[#0B0D14]/92 border px-3.5 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.68)] flex items-center gap-3 transition-[transform,opacity] duration-200 motion-reduce:transition-none [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
            isImpact
              ? 'border-[#D4AF37]/55 opacity-100 translate-y-0 scale-100'
              : 'border-white/[0.10] opacity-85 -translate-y-0.5 scale-[0.98]'
          }`}
        >
          {/* Flashed Move Badge (!! / ! / ?? / # / ♛) */}
          <div
            data-testid="highlight-reel-badge"
            className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-bold text-[14px] tabular-nums border-2 border-[#0B0D14] shadow-md transition-transform duration-200 motion-reduce:transition-none ${
              isImpact ? 'scale-105' : 'scale-90 opacity-75'
            }`}
            style={{
              backgroundColor: active.badgeBg,
              color: active.badgeTextColor,
            }}
            aria-label={active.badgeLabel}
          >
            {active.badgeSymbol}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[12px] text-[#9AA3B5]">
              <Film className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span className="font-medium text-[#E8C967]">Highlight Reel</span>
              <span aria-hidden="true">·</span>
              <span
                className="font-semibold truncate"
                style={{ color: active.badgeColor }}
              >
                {active.badgeLabel}
              </span>
            </div>
            <div
              data-testid="highlight-reel-subtitle"
              className="mt-0.5 text-[15px] font-semibold text-[#F4EFE6] truncate leading-snug"
            >
              {active.subtitle}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-Right Compact "Skip / Back to Review" Control Pill */}
      <div className="flex justify-end pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={onSkipToReview}
          data-testid="highlight-reel-skip-btn"
          className="pointer-events-auto ui-press min-h-[44px] px-4 rounded-full bg-[#141824]/95 hover:bg-[#1B2133] border border-[#D4AF37]/45 text-[#F4EFE6] text-[13px] font-semibold shadow-[0_10px_30px_rgba(0,0,0,0.65)] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#D4AF37] shrink-0" />
          <span>Skip / Back to Review</span>
        </button>
      </div>
    </div>
  );
};
