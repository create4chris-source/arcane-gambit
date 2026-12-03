import React from 'react';
import { Eye, Sparkles } from 'lucide-react';
import type { GuidedPlayMode } from '../chess/types';

interface CriticalPositionPillProps {
  visible: boolean;
  mode: GuidedPlayMode;
}

/**
 * Sixth-Sense critical turning point alert shown above the board BEFORE the player commits a move.
 * Uses solid obsidian fill (zero backdrop-blur over WebGL) and GPU-only subtle pulse.
 */
export const CriticalPositionPill: React.FC<CriticalPositionPillProps> = ({
  visible,
  mode,
}) => {
  if (!visible || mode === 'off') return null;

  return (
    <div
      data-testid="critical-position-pill"
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-25 max-w-[calc(100%-24px)]"
    >
      <div className="critical-pill-pulse inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#151208]/95 border border-[#D4AF37]/75 shadow-[0_8px_24px_rgba(0,0,0,0.68),0_0_18px_rgba(212,175,55,0.22)]">
        {mode === 'aura' ? (
          <Sparkles className="w-3.5 h-3.5 text-[#F7DF84] shrink-0" aria-hidden="true" />
        ) : (
          <Eye className="w-3.5 h-3.5 text-[#F7DF84] shrink-0" aria-hidden="true" />
        )}
        <span className="text-[11px] sm:text-[12px] font-bold tracking-[0.06em] uppercase text-[#F7DF84] whitespace-nowrap">
          CRITICAL POSITION — THINK TWICE
        </span>
      </div>
    </div>
  );
};
