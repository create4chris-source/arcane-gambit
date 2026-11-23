import React from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import { CLASSIFICATION_META, type EvaluatedMove } from '../chess/types';
import { formatEvalLabel } from '../chess/review';

interface CoachPillProps {
  latestMove: EvaluatedMove | null;
  openingName: string;
  isEvaluating: boolean;
  isBotThinking: boolean;
  botName: string;
  expanded: boolean;
  onToggleExpand: () => void;
  showBestMoveArrow: boolean;
  onToggleBestMoveArrow: () => void;
  canRewindBlunder: boolean;
  onRewindBlunder: () => void;
}

export const CoachPill: React.FC<CoachPillProps> = ({
  latestMove,
  openingName,
  isEvaluating,
  isBotThinking,
  botName,
  expanded,
  onToggleExpand,
  showBestMoveArrow,
  onToggleBestMoveArrow,
  canRewindBlunder,
  onRewindBlunder,
}) => {
  const meta = latestMove ? CLASSIFICATION_META[latestMove.classification] : null;
  const isBlunder = latestMove?.classification === 'blunder';

  return (
    <div className="relative z-20 w-full max-w-2xl mx-auto">
      {/* Compact Top Coach Pill */}
      <div className="flex items-center gap-2 rounded-xl bg-[#141824] border border-white/10 px-2.5 py-1.5 shadow-lg">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          aria-label="Toggle Coach Move Explanation"
          data-testid="coach-pill-toggle"
          className="flex-1 min-w-0 flex items-center gap-2.5 text-left min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4AF37] rounded-lg px-1"
        >
          {/* Classification Badge Symbol */}
          {meta ? (
            <span
              className="flex items-center justify-center w-8 h-8 rounded-full font-mono-chess font-bold text-xs shrink-0 border border-black/30"
              style={{
                backgroundColor: meta.bgColor,
                color: meta.textColor,
              }}
            >
              {meta.symbol}
            </span>
          ) : (
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#1E2436] text-[#D4AF37] shrink-0 border border-[#D4AF37]/30">
              <Sparkles className="w-4 h-4" />
            </span>
          )}

          {/* Primary Text Readout */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {meta && latestMove ? (
                <>
                  <span
                    className="text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                    style={{ color: meta.color }}
                  >
                    {meta.label}
                  </span>
                  <span className="font-mono-chess text-xs text-[#F3EFE6] font-medium whitespace-nowrap shrink-0">
                    {Math.ceil(latestMove.ply / 2)}.{latestMove.color === 'b' ? '..' : ''} {latestMove.san}
                  </span>
                  <span className="text-[11px] font-mono-chess text-[#A9B1C2] whitespace-nowrap shrink-0">
                    {formatEvalLabel(latestMove.evalAfterCp, latestMove.mateIn ?? null)}
                  </span>
                </>
              ) : (
                <span className="text-xs sm:text-sm font-medium text-[#F3EFE6] truncate">
                  {isBotThinking ? `${botName} is calculating…` : 'Arcane Coach Ready'}
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-[#A9B1C2] truncate">
              {isBotThinking
                ? `Evaluating tactical lines against ${botName}`
                : isEvaluating
                  ? 'Analyzing move accuracy…'
                  : openingName || (latestMove ? latestMove.explanation : 'Tap any piece to begin your opening')}
            </p>
          </div>

          <span className="text-[#A9B1C2] shrink-0">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {/* Time-Turner 1-Tap Blunder Rewind Button */}
        {isBlunder && canRewindBlunder && (
          <button
            type="button"
            onClick={onRewindBlunder}
            className="flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg bg-[#CA3431] hover:bg-[#DC423F] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            aria-label="Rewind Blunder Move with Time-Turner"
            data-testid="time-turner-rewind"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Rewind</span>
          </button>
        )}
      </div>

      {/* Expanded Plain-English Coach Explainer Drawer */}
      {expanded && (
        <div
          className="mt-1.5 rounded-xl bg-[#141824] border border-[#D4AF37]/25 p-3.5 shadow-2xl text-sm"
          data-testid="coach-explainer-panel"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/8">
            <div className="flex items-center gap-2 text-xs text-[#A9B1C2]">
              <span className="font-semibold text-[#F3EFE6]">Coach Analysis</span>
              {openingName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#D4AF37]">{openingName}</span>
                </>
              )}
            </div>
            {latestMove && (
              <span className="font-mono-chess text-xs text-[#A9B1C2]">
                Accuracy {latestMove.accuracy}% · Loss {latestMove.cpLoss} cp
              </span>
            )}
          </div>

          <p className="mt-2.5 text-sm text-[#F3EFE6] leading-relaxed">
            {latestMove
              ? latestMove.explanation
              : 'Play your first move to receive live centipawn evaluation, tactical motif explanations, and engine best-move arrows.'}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {latestMove?.bestMoveUci && (
              <button
                type="button"
                onClick={onToggleBestMoveArrow}
                className={`flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showBestMoveArrow
                    ? 'bg-[#96BC4B]/20 border-[#96BC4B]/60 text-[#C9E68C]'
                    : 'bg-[#1A1F2E] border-white/10 text-[#F3EFE6] hover:border-[#D4AF37]/40'
                }`}
              >
                {showBestMoveArrow ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>
                  {showBestMoveArrow ? 'Hide' : 'Show'} Best Move
                  {latestMove.bestMoveSan ? ` (${latestMove.bestMoveSan})` : ''}
                </span>
              </button>
            )}

            {isBlunder && canRewindBlunder && (
              <button
                type="button"
                onClick={onRewindBlunder}
                className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#CA3431]/20 border border-[#CA3431]/50 text-[#FFB4B2] hover:bg-[#CA3431]/35 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Time-Turner Rewind</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
