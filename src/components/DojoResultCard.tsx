import React from 'react';
import { ArrowRight, GraduationCap, RotateCcw, Star, Trophy, AlertTriangle } from 'lucide-react';
import type { EndgameDrill } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import type { DojoSessionStatus } from '../hooks/useDojoSession';

interface DojoResultCardProps {
  open: boolean;
  drill: EndgameDrill | null;
  status: DojoSessionStatus;
  reason: string;
  movesUsed: number;
  stars: 1 | 2 | 3 | null;
  totalStars: number;
  maxStars: number;
  hasNextDrill: boolean;
  onNextDrill: () => void;
  onRetry: () => void;
  onOpenDojoMenu: () => void;
}

export const DojoResultCard: React.FC<DojoResultCardProps> = ({
  open,
  drill,
  status,
  reason,
  movesUsed,
  stars,
  totalStars,
  maxStars,
  hasNextDrill,
  onNextDrill,
  onRetry,
  onOpenDojoMenu,
}) => {
  const { mounted, shown } = useAnimatedPresence(open && Boolean(drill) && status !== 'playing', 240);
  if (!mounted || !drill) return null;

  const isWin = status === 'won';

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070910]/72 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none ${
        shown ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={isWin ? 'Endgame Drill Mastered' : 'Endgame Drill Attempt Ended'}
      data-testid="dojo-result-card"
    >
      <div
        className={`w-full max-w-sm rounded-2xl bg-[#121624] border shadow-2xl p-5 text-center transition-[transform,opacity] duration-200 motion-reduce:transition-none [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
          isWin ? 'border-[#D4AF37]/45' : 'border-[#E58F2A]/45'
        } ${shown ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2'}`}
      >
        {/* Header Icon */}
        <div
          className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center mb-3 border ${
            isWin
              ? 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-[#E8C967]'
              : 'bg-[#E58F2A]/15 border-[#E58F2A]/40 text-[#FFA94D]'
          }`}
        >
          {isWin ? <Trophy className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
        </div>

        <h2 className="font-display text-lg font-bold text-[#F3EFE6]">
          {isWin ? 'Drill Mastered!' : 'Try Again'}
        </h2>
        <p className="text-xs text-[#A9B1C2] mt-1">{drill.title}</p>

        {/* 1-to-3 Gold Star Rating Display */}
        {isWin && stars && (
          <div
            className="flex items-center justify-center gap-2 my-4"
            aria-label={`Earned ${stars} out of 3 gold stars`}
            data-testid="dojo-earned-stars"
          >
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-8 h-8 ${
                  n <= stars
                    ? 'text-[#E8C967] fill-[#E8C967] drop-shadow-[0_0_10px_rgba(232,201,103,0.45)]'
                    : 'text-white/15'
                }`}
              />
            ))}
          </div>
        )}

        <p className="text-xs sm:text-sm text-[#D7DCE8] leading-relaxed mt-2 mb-4">{reason}</p>

        {/* Efficiency Stats Row */}
        <div className="grid grid-cols-2 gap-2 mb-4 text-left">
          <div className="rounded-xl bg-[#0C0F1A] border border-white/8 px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[#768096]">Moves Used</div>
            <div className="font-mono-chess text-sm font-semibold text-[#F3EFE6] tabular-nums">
              {movesUsed} / {drill.maxMoves}
            </div>
          </div>
          <div className="rounded-xl bg-[#0C0F1A] border border-white/8 px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[#768096]">Dojo Mastery</div>
            <div className="font-mono-chess text-sm font-semibold text-[#E8C967] tabular-nums">
              {totalStars} / {maxStars} ★
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          {isWin && hasNextDrill && (
            <button
              type="button"
              onClick={onNextDrill}
              className="ui-press w-full min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89027] text-[#0B0D14] font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Next Endgame Drill</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onRetry}
            className={`ui-press w-full min-h-[44px] px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
              !isWin
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#B89027] text-[#0B0D14]'
                : 'bg-[#1B2235] hover:bg-[#242D45] border border-white/10 text-[#F3EFE6]'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isWin ? 'Replay for 3 Stars' : 'Retry Drill'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenDojoMenu}
            className="ui-press w-full min-h-[42px] px-4 rounded-xl bg-transparent hover:bg-white/5 border border-white/10 text-[#A9B1C2] hover:text-[#F3EFE6] text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-[#7CEAE4]" />
            <span>All Endgame Drills</span>
          </button>
        </div>
      </div>
    </div>
  );
};
