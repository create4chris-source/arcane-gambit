import React from 'react';
import { ArrowLeft } from './icons';
import { QUIET_BUTTON } from './home/ui';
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
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between" data-testid="highlight-reel-overlay" aria-live="polite">
      <div className="w-full pt-[env(safe-area-inset-top)] page-blue">
        <div className="flex gap-px" aria-hidden="true">
          {moments.map((m, i) => (
            <span key={m.ply} className="relative flex-1 h-2 rounded-full bg-[#050a1b] overflow-hidden">
              <span
                className="absolute inset-0 bg-gold origin-left transition-transform duration-300 motion-reduce:transition-none"
                style={{ transform: `scaleX(${i < activeIndex ? 1 : i === activeIndex ? (isImpact ? 1 : 0.32) : 0})` }}
              />
            </span>
          ))}
        </div>
        <div className="mx-auto w-full max-w-3xl min-h-[84px] flex items-stretch">
          <span
            data-testid="highlight-reel-badge"
            className="w-20 shrink-0 grid place-items-center text-[30px] font-bold leading-none tabular-nums"
            style={{ backgroundColor: active.badgeBg, color: active.badgeTextColor }}
            aria-label={active.badgeLabel}
          >
            {active.badgeSymbol}
          </span>
          <div className="min-w-0 flex-1 px-4 py-3 flex flex-col justify-center">
            <p className="font-display text-[21px] font-bold leading-tight" style={{ color: active.badgeColor }}>
              {active.badgeLabel}
            </p>
            <p data-testid="highlight-reel-subtitle" className="mt-0.5 text-[17px] leading-snug text-ivory line-clamp-2">
              {active.subtitle}
            </p>
          </div>
          <span className="shrink-0 pr-4 self-center text-[17px] font-semibold tabular-nums text-soft">
            {activeIndex + 1} / {moments.length}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onSkipToReview}
        data-testid="highlight-reel-skip-btn"
        className={`${QUIET_BUTTON} pointer-events-auto w-full min-h-[60px] mb-[env(safe-area-inset-bottom)] sm:w-auto sm:self-end`}
      >
        <ArrowLeft className="w-6 h-6" />
        <span>Back to the review</span>
      </button>
    </div>
  );
};
