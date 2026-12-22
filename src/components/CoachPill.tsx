import React from 'react';
import { ChevronUp, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import { CLASSIFICATION_META, type EvaluatedMove } from '../chess/types';
import { formatEvalLabel } from '../chess/review';
import { BottomSheet } from './BottomSheet';

interface CoachPillProps {
  latestMove: EvaluatedMove | null;
  /** Blind Radar trial: no evaluation numbers and no engine move */
  evalSealed?: boolean;
  openingName: string;
  isEvaluating: boolean;
  isBotThinking: boolean;
  botName: string;
  expanded: boolean;
  onToggleExpand: () => void;
  onCloseExpand?: () => void;
  showBestMoveArrow: boolean;
  onToggleBestMoveArrow: () => void;
  canRewindBlunder: boolean;
  onRewindBlunder: () => void;
}

export const CoachPill: React.FC<CoachPillProps> = ({
  latestMove,
  evalSealed = false,
  openingName,
  isEvaluating,
  isBotThinking,
  botName,
  expanded,
  onToggleExpand,
  onCloseExpand,
  showBestMoveArrow,
  onToggleBestMoveArrow,
  canRewindBlunder,
  onRewindBlunder,
}) => {
  const meta = latestMove && !latestMove.pending ? CLASSIFICATION_META[latestMove.classification] : null;
  const isBlunder = latestMove?.classification === 'blunder';

  const closeSheet = () => {
    if (onCloseExpand) onCloseExpand();
    else if (expanded) onToggleExpand();
  };

  const moveLabel = latestMove
    ? `${Math.ceil(latestMove.ply / 2)}.${latestMove.color === 'b' ? '..' : ''} ${latestMove.san}`
    : null;

  const secondaryText = isBotThinking
    ? `${botName} calculating…`
    : isEvaluating
      ? 'Analyzing…'
      : openingName || (latestMove ? meta?.label ?? 'Move played' : 'Arcane Coach · Tap for insights');

  return (
    <div className="relative z-20 w-full max-w-2xl mx-auto">
      {/* Compact Single-Line Obsidian Coach Bar */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          aria-label="Open Coach Move Explanation Sheet"
          data-testid="coach-pill-toggle"
          className="ui-press flex-1 min-w-0 min-h-[44px] flex items-center gap-2.5 rounded-xl bg-[#141824]/95 hover:bg-[#1B2133] ring-1 ring-white/[0.08] pl-2 pr-3 cursor-pointer"
        >
          {/* Classification Badge Symbol (!!, !, ★, ?!, ?, ??) */}
          {meta ? (
            <span
              data-testid="coach-move-badge"
              className="flex items-center justify-center w-7 h-7 rounded-lg tabular-nums font-bold text-[12px] shrink-0 border border-black/30"
              style={{
                backgroundColor: meta.bgColor,
                color: meta.textColor,
              }}
            >
              {meta.symbol}
            </span>
          ) : (
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#1B2133] text-[#D4AF37] shrink-0 ring-1 ring-[#D4AF37]/30">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
          )}

          {/* Single-Line Readout: Badge Label / Move + Opening Name */}
          <div className="min-w-0 flex-1 flex items-center gap-1.5 text-[13px]">
            {moveLabel && (
              <>
                {meta && (
                  <span
                    className="font-semibold whitespace-nowrap shrink-0"
                    style={{ color: meta.color }}
                  >
                    {meta.label}
                  </span>
                )}
                <span className="tabular-nums text-[#F4EFE6] font-medium whitespace-nowrap shrink-0">
                  {moveLabel}
                </span>
                <span className="text-white/25 shrink-0" aria-hidden="true">
                  ·
                </span>
              </>
            )}
            <span className="text-[#9AA3B5] truncate">{secondaryText}</span>
          </div>

          {latestMove && !latestMove.pending && !evalSealed && (
            <span className="hidden sm:inline tabular-nums text-[12px] font-medium text-[#9AA3B5] shrink-0">
              {formatEvalLabel(latestMove.evalAfterCp, latestMove.mateIn ?? null)}
            </span>
          )}

          <ChevronUp
            className={`ui-chevron w-4 h-4 text-[#9AA3B5] shrink-0 ${
              expanded ? 'rotate-180' : 'rotate-0'
            }`}
          />
        </button>

        {/* Time-Turner 1-Tap Blunder Rewind Button */}
        {isBlunder && canRewindBlunder && (
          <button
            type="button"
            onClick={onRewindBlunder}
            className="ui-press flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-xl bg-[#CA3431] hover:bg-[#DC423F] text-[#F4EFE6] text-[13px] font-semibold whitespace-nowrap shrink-0 shadow-[0_8px_22px_rgba(202,52,49,0.35)] cursor-pointer"
            aria-label="Rewind Blunder Move with Time-Turner"
            data-testid="time-turner-rewind"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Rewind</span>
          </button>
        )}
      </div>

      {/* Native Swipeable Coach Explainer Bottom Sheet */}
      <BottomSheet
        open={expanded}
        onClose={closeSheet}
        ariaLabel="Coach Move Analysis"
        testId="coach-explainer-panel"
        maxHeightClass="max-h-[75dvh]"
        headerLeft={
          meta ? (
            <span
              className="flex items-center justify-center w-10 h-10 rounded-xl tabular-nums font-bold text-[14px] shrink-0 border border-black/30"
              style={{
                backgroundColor: meta.bgColor,
                color: meta.textColor,
              }}
            >
              {meta.symbol}
            </span>
          ) : (
            <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#1B2133] text-[#D4AF37] shrink-0 ring-1 ring-[#D4AF37]/30">
              <Sparkles className="w-5 h-5" />
            </span>
          )
        }
        title={
          meta && moveLabel ? (
            <span className="flex items-center gap-2">
              <span style={{ color: meta.color }}>{meta.label}</span>
              <span className="tabular-nums text-[15px] text-[#F4EFE6]">{moveLabel}</span>
            </span>
          ) : (
            'Arcane Coach'
          )
        }
        subtitle={
          openingName
            ? openingName
            : latestMove && !latestMove.pending && !evalSealed
              ? `Eval ${formatEvalLabel(latestMove.evalAfterCp, latestMove.mateIn ?? null)}`
              : 'Live tactical move breakdown'
        }
      >
        <div className="space-y-4">
          {/* Metric Strip (Tabular Inter Numerals) */}
          {latestMove && !latestMove.pending && !evalSealed && (
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.08] px-3 py-2.5 text-center">
                <div className="text-[12px] text-[#9AA3B5]">Eval</div>
                <div className="mt-0.5 tabular-nums text-[15px] font-bold text-[#F4EFE6]">
                  {formatEvalLabel(latestMove.evalAfterCp, latestMove.mateIn ?? null)}
                </div>
              </div>
              <div className="rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.08] px-3 py-2.5 text-center">
                <div className="text-[12px] text-[#9AA3B5]">Accuracy</div>
                <div className="mt-0.5 tabular-nums text-[15px] font-bold text-[#34D399]">
                  {latestMove.accuracy}%
                </div>
              </div>
              <div className="rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.08] px-3 py-2.5 text-center">
                <div className="text-[12px] text-[#9AA3B5]">Loss</div>
                <div className="mt-0.5 tabular-nums text-[15px] font-bold text-[#D4AF37]">
                  {latestMove.cpLoss} cp
                </div>
              </div>
            </div>
          )}

          {/* Plain-English Tactical Explanation */}
          <div className="rounded-2xl bg-[#0B0D14] ring-1 ring-white/[0.08] p-4">
            <p className="text-[15px] text-[#F4EFE6] leading-relaxed">
              {latestMove
                ? latestMove.explanation
                : 'Play your first move to receive live centipawn evaluation, plain-English tactical explanations, opening identification, and engine best-move arrows.'}
            </p>
          </div>

          {/* Interactive Actions (min 48px touch targets) */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            {latestMove?.bestMoveUci && !evalSealed && (
              <button
                type="button"
                onClick={() => {
                  onToggleBestMoveArrow();
                  closeSheet();
                }}
                data-testid="coach-toggle-best-move"
                className={`ui-press flex-1 flex items-center justify-center gap-2 px-4 min-h-[48px] rounded-xl text-[14px] font-semibold whitespace-nowrap cursor-pointer ${
                  showBestMoveArrow
                    ? 'bg-[#34D399]/16 ring-1 ring-[#34D399]/50 text-[#34D399]'
                    : 'bg-[#1B2133] hover:bg-[#232B42] ring-1 ring-[#D4AF37]/40 text-[#F4EFE6]'
                }`}
              >
                {showBestMoveArrow ? <EyeOff className="w-4 h-4 shrink-0" /> : <Eye className="w-4 h-4 text-[#D4AF37] shrink-0" />}
                <span>
                  {showBestMoveArrow ? 'Hide' : 'Show'} Best Move
                  {latestMove.bestMoveSan ? ` (${latestMove.bestMoveSan})` : ''}
                </span>
              </button>
            )}

            {isBlunder && canRewindBlunder && (
              <button
                type="button"
                onClick={() => {
                  onRewindBlunder();
                  closeSheet();
                }}
                className="ui-press flex-1 flex items-center justify-center gap-2 px-4 min-h-[48px] rounded-xl bg-[#CA3431]/20 ring-1 ring-[#CA3431]/55 text-[#FFB4B2] hover:bg-[#CA3431]/32 text-[14px] font-semibold whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Time-Turner Rewind</span>
              </button>
            )}
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
