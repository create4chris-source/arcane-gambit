import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  Check,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';
import {
  CLASSIFICATION_META,
  type MatchSummary,
  type MoveClassification,
} from '../chess/types';
import { computeReviewAnalytics } from '../chess/review';

const CLASS_ORDER: MoveClassification[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'blunder',
];

interface PostGameReviewProps {
  summary: MatchSummary;
  replayPly: number; // 0 = starting position, 1..N = move index
  onSetReplayPly: (ply: number) => void;
  onPlayAgain: () => void;
  onCloseReview: () => void;
}

export const PostGameReview: React.FC<PostGameReviewProps> = ({
  summary,
  replayPly,
  onSetReplayPly,
  onPlayAgain,
  onCloseReview,
}) => {
  const [copiedPgn, setCopiedPgn] = useState(false);
  const analytics = useMemo(() => computeReviewAnalytics(summary.moves), [summary.moves]);

  const maxCount = useMemo(() => {
    let m = 1;
    for (const c of CLASS_ORDER) {
      m = Math.max(m, analytics.whiteCounts[c], analytics.blackCounts[c]);
    }
    return m;
  }, [analytics]);

  const activeMove = replayPly > 0 ? summary.moves[replayPly - 1] : null;
  const totalPlies = summary.moves.length;

  const handleCopy = () => {
    navigator.clipboard?.writeText(summary.pgn).catch(() => {});
    setCopiedPgn(true);
    setTimeout(() => setCopiedPgn(false), 1800);
  };

  return (
    <div
      className="fixed inset-x-0 bottom-0 sm:inset-auto sm:right-4 sm:top-4 sm:bottom-4 z-40 w-full sm:w-[400px] max-h-[72vh] sm:max-h-none flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#141824] border border-[#D4AF37]/30 shadow-2xl overflow-hidden"
      role="dialog"
      aria-label="Post-Game Review and Replay"
      data-testid="post-game-review"
    >
      {/* Header Banner */}
      <div className="flex items-center justify-between px-4 py-3.5 bg-[#0F131E] border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <Trophy
            className={`w-5 h-5 ${
              summary.result === 'win'
                ? 'text-[#D4AF37]'
                : summary.result === 'draw'
                  ? 'text-[#F0C15C]'
                  : 'text-[#A9B1C2]'
            }`}
          />
          <div>
            <h2 className="font-display text-base font-bold text-[#F3EFE6]">
              {summary.result === 'win'
                ? 'Victory'
                : summary.result === 'loss'
                  ? 'Defeat'
                  : 'Draw'}
            </h2>
            <p className="text-xs text-[#A9B1C2]">
              {summary.resultReason}
              {summary.eloDelta !== 0 && (
                <span
                  className={`ml-1.5 font-mono-chess font-semibold ${
                    summary.eloDelta > 0 ? 'text-[#96BC4B]' : 'text-[#CA3431]'
                  }`}
                >
                  ({summary.eloDelta > 0 ? '+' : ''}{summary.eloDelta} Elo)
                </span>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseReview}
          aria-label="Close Post-Game Review"
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#A9B1C2] hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Review Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Accuracy Percentage Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-[#0F131E] border border-white/8 text-center">
            <div className="text-[11px] text-[#A9B1C2]">White Accuracy</div>
            <div className="mt-1 font-mono-chess text-2xl font-bold text-[#F3EFE6]">
              {analytics.whiteAccuracy}%
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#0F131E] border border-white/8 text-center">
            <div className="text-[11px] text-[#A9B1C2]">Black Accuracy</div>
            <div className="mt-1 font-mono-chess text-2xl font-bold text-[#F3EFE6]">
              {analytics.blackAccuracy}%
            </div>
          </div>
        </div>

        {/* Replay Scrubber (drives the live 3D / 2D board directly) */}
        <div className="p-3 rounded-xl bg-[#0F131E] border border-white/8 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#F3EFE6]">Step-by-Step Replay</span>
            <span className="font-mono-chess text-[#D4AF37]">
              Move {replayPly} / {totalPlies}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={totalPlies}
            value={replayPly}
            onChange={(e) => onSetReplayPly(Number(e.target.value))}
            aria-label="Replay move scrubber"
            className="w-full accent-[#D4AF37] cursor-pointer"
          />

          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => onSetReplayPly(0)}
              disabled={replayPly === 0}
              aria-label="First move"
              className="min-h-[40px] flex items-center justify-center rounded-lg bg-[#1A1F2E] text-[#F3EFE6] disabled:opacity-40 cursor-pointer"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSetReplayPly(Math.max(0, replayPly - 1))}
              disabled={replayPly === 0}
              aria-label="Previous move"
              className="min-h-[40px] flex items-center justify-center rounded-lg bg-[#1A1F2E] text-[#F3EFE6] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSetReplayPly(Math.min(totalPlies, replayPly + 1))}
              disabled={replayPly >= totalPlies}
              aria-label="Next move"
              className="min-h-[40px] flex items-center justify-center rounded-lg bg-[#1A1F2E] text-[#F3EFE6] disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSetReplayPly(totalPlies)}
              disabled={replayPly >= totalPlies}
              aria-label="Final move"
              className="min-h-[40px] flex items-center justify-center rounded-lg bg-[#1A1F2E] text-[#F3EFE6] disabled:opacity-40 cursor-pointer"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>

          {activeMove && (
            <div className="pt-2 border-t border-white/8 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center justify-center w-5 h-5 rounded-full font-mono-chess text-[10px] font-bold"
                  style={{
                    backgroundColor: CLASSIFICATION_META[activeMove.classification].bgColor,
                    color: CLASSIFICATION_META[activeMove.classification].textColor,
                  }}
                >
                  {CLASSIFICATION_META[activeMove.classification].symbol}
                </span>
                <span className="font-mono-chess font-semibold text-[#F3EFE6]">
                  {Math.ceil(activeMove.ply / 2)}.{activeMove.color === 'b' ? '..' : ''} {activeMove.san}
                </span>
                <span
                  className="font-medium"
                  style={{ color: CLASSIFICATION_META[activeMove.classification].color }}
                >
                  {CLASSIFICATION_META[activeMove.classification].label}
                </span>
              </div>
              <p className="mt-1 text-[#A9B1C2] leading-relaxed">{activeMove.explanation}</p>
            </div>
          )}
        </div>

        {/* Move Classification Breakdown Chart */}
        <div>
          <h3 className="text-xs font-semibold text-[#A9B1C2] mb-2">
            Move Classification Breakdown
          </h3>
          <div className="space-y-1.5">
            {CLASS_ORDER.map((cls) => {
              const meta = CLASSIFICATION_META[cls];
              const wCount = analytics.whiteCounts[cls];
              const bCount = analytics.blackCounts[cls];
              return (
                <div key={cls} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-2 text-right font-mono-chess text-[#F3EFE6]">
                    {wCount}
                  </span>
                  <div className="col-span-2 h-2 rounded-full bg-white/6 overflow-hidden flex justify-end">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(wCount / maxCount) * 100}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                  <div className="col-span-4 flex items-center justify-center gap-1 text-[11px] whitespace-nowrap">
                    <span className="font-mono-chess font-bold" style={{ color: meta.color }}>
                      {meta.symbol}
                    </span>
                    <span className="text-[#A9B1C2]">{meta.label}</span>
                  </div>
                  <div className="col-span-2 h-2 rounded-full bg-white/6 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(bCount / maxCount) * 100}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                  <span className="col-span-2 font-mono-chess text-[#F3EFE6]">
                    {bCount}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Turning Points */}
        {analytics.turningPoints.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-[#A9B1C2] mb-2">
              Key Turning Points
            </h3>
            <div className="space-y-1.5">
              {analytics.turningPoints.map((tp) => {
                const meta = CLASSIFICATION_META[tp.classification];
                return (
                  <button
                    key={tp.ply}
                    type="button"
                    onClick={() => onSetReplayPly(tp.ply)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      replayPly === tp.ply
                        ? 'bg-[#1D2436] border-[#D4AF37]/50'
                        : 'bg-[#0F131E] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-chess font-semibold text-[#F3EFE6]">
                        {tp.moveNumber}.{tp.color === 'b' ? '..' : ''} {tp.san}
                      </span>
                      <span className="font-semibold" style={{ color: meta.color }}>
                        {meta.label} ({meta.symbol})
                      </span>
                    </div>
                    <p className="text-[11px] text-[#A9B1C2] mt-0.5 line-clamp-2">
                      {tp.explanation}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer CTAs */}
      <div className="p-3.5 bg-[#0F131E] border-t border-white/10 flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[44px] px-3.5 rounded-xl bg-[#1A1F2E] hover:bg-[#232A3E] border border-white/10 text-xs font-medium text-[#F3EFE6] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {copiedPgn ? <Check className="w-4 h-4 text-[#96BC4B]" /> : <Copy className="w-4 h-4" />}
          <span>{copiedPgn ? 'Copied PGN' : 'Copy PGN'}</span>
        </button>

        <button
          type="button"
          data-start="true"
          onClick={onPlayAgain}
          className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Play Again</span>
        </button>
      </div>
    </div>
  );
};
