import React from 'react';
import { ChevronUp, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import { CLASSIFICATION_META, type EvaluatedMove } from '../chess/types';
import { formatEvalLabel } from '../chess/review';
import { BottomSheet } from './BottomSheet';

interface CoachPillProps {
  latestMove: EvaluatedMove | null;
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
  const meta = latestMove ? CLASSIFICATION_META[latestMove.classification] : null;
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
      : openingName || (latestMove ? meta?.label : 'Arcane Coach · Tap for insights');

  return (
    <div className="relative z-20 w-full max-w-2xl mx-auto">
      {/* Compact Single-Line Translucent Coach Pill */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          aria-label="Open Coach Move Explanation Sheet"
          data-testid="coach-pill-toggle"
          className="ui-press flex-1 min-w-0 min-h-[44px] flex items-center gap-2 rounded-full bg-[#141824]/72 backdrop-blur-md shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_10px_28px_rgba(0,0,0,0.45)] hover:bg-[#1A2032]/82 pl-1.5 pr-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
        >
          {/* Classification Badge Symbol (!!, !, ★, ?!, ?, ??) */}
          {meta ? (
            <span
              data-testid="coach-move-badge"
              className="flex items-center justify-center w-7 h-7 rounded-full font-mono-chess font-bold text-[11px] shrink-0 border border-black/30"
              style={{
                backgroundColor: meta.bgColor,
                color: meta.textColor,
              }}
            >
              {meta.symbol}
            </span>
          ) : (
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#1E2436] text-[#D4AF37] shrink-0 shadow-[0_0_0_1px_rgba(212,175,55,0.3)]">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
          )}

          {/* Single-Line Readout: Badge Label / Move + Opening Name */}
          <div className="min-w-0 flex-1 flex items-center gap-1.5 text-xs">
            {meta && moveLabel && (
              <>
                <span
                  className="font-semibold whitespace-nowrap shrink-0"
                  style={{ color: meta.color }}
                >
                  {meta.label}
                </span>
                <span className="font-mono-chess tabular-nums text-[#F3EFE6] font-medium whitespace-nowrap shrink-0">
                  {moveLabel}
                </span>
                <span className="text-white/25 shrink-0" aria-hidden="true">
                  ·
                </span>
              </>
            )}
            <span className="text-[#B8C0D2] truncate">{secondaryText}</span>
          </div>

          {latestMove && (
            <span className="hidden sm:inline font-mono-chess tabular-nums text-[11px] text-[#8D96AA] shrink-0">
              {formatEvalLabel(latestMove.evalAfterCp, latestMove.mateIn ?? null)}
            </span>
          )}

          <ChevronUp
            className={`ui-chevron w-4 h-4 text-[#8D96AA] shrink-0 ${
              expanded ? 'rotate-180' : 'rotate-0'
            }`}
          />
        </button>

        {/* Time-Turner 1-Tap Blunder Rewind Pill */}
        {isBlunder && canRewindBlunder && (
          <button
            type="button"
            onClick={onRewindBlunder}
            className="ui-press flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-full bg-[#CA3431] hover:bg-[#DC423F] text-white text-xs font-semibold whitespace-nowrap shrink-0 shadow-[0_8px_22px_rgba(202,52,49,0.4)] cursor-pointer"
            aria-label="Rewind Blunder Move with Time-Turner"
            data-testid="time-turner-rewind"
          >
            <RotateCcw className="w-3.5 h-3.5" />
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
              className="flex items-center justify-center w-10 h-10 rounded-2xl font-mono-chess font-bold text-sm shrink-0 border border-black/30"
              style={{
                backgroundColor: meta.bgColor,
                color: meta.textColor,
              }}
            >
              {meta.symbol}
            </span>
          ) : (
            <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-[#1E2436] text-[#D4AF37] shrink-0 shadow-[0_0_0_1px_rgba(212,175,55,0.3)]">
              <Sparkles className="w-5 h-5" />
            </span>
          )
        }
        title={
          meta && moveLabel ? (
            <span className="flex items-center gap-2">
              <span style={{ color: meta.color }}>{meta.label}</span>
              <span className="font-mono-chess text-sm text-[#F3EFE6]">{moveLabel}</span>
            </span>
          ) : (
            'Arcane Coach'
          )
        }
        subtitle={
          openingName
            ? openingName
            : latestMove
              ? `Eval ${formatEvalLabel(latestMove.evalAfterCp, latestMove.mateIn ?? null)}`
              : 'Live tactical move breakdown'
        }
      >
        <div className="space-y-4">
          {/* Metric Strip (Tabular Monospace) */}
          {latestMove && (
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.06)] px-3 py-2.5 text-center">
                <div className="text-[10px] text-[#768096] uppercase tracking-wider">Eval</div>
                <div className="mt-0.5 font-mono-chess tabular-nums text-sm font-bold text-[#F3EFE6]">
                  {formatEvalLabel(latestMove.evalAfterCp, latestMove.mateIn ?? null)}
                </div>
              </div>
              <div className="rounded-xl bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.06)] px-3 py-2.5 text-center">
                <div className="text-[10px] text-[#768096] uppercase tracking-wider">Accuracy</div>
                <div className="mt-0.5 font-mono-chess tabular-nums text-sm font-bold text-[#96BC4B]">
                  {latestMove.accuracy}%
                </div>
              </div>
              <div className="rounded-xl bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.06)] px-3 py-2.5 text-center">
                <div className="text-[10px] text-[#768096] uppercase tracking-wider">Loss</div>
                <div className="mt-0.5 font-mono-chess tabular-nums text-sm font-bold text-[#E8C967]">
                  {latestMove.cpLoss} cp
                </div>
              </div>
            </div>
          )}

          {/* Plain-English Tactical Explanation */}
          <div className="rounded-2xl bg-[#0F131E]/90 shadow-[0_0_0_1px_rgba(255,255,255,0.07)] p-4">
            <p className="text-sm text-[#F3EFE6] leading-relaxed">
              {latestMove
                ? latestMove.explanation
                : 'Play your first move to receive live centipawn evaluation, plain-English tactical explanations, opening identification, and engine best-move arrows.'}
            </p>
          </div>

          {/* Interactive Actions (min 48px touch targets) */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            {latestMove?.bestMoveUci && (
              <button
                type="button"
                onClick={() => {
                  onToggleBestMoveArrow();
                  closeSheet();
                }}
                data-testid="coach-toggle-best-move"
                className={`ui-press flex-1 flex items-center justify-center gap-2 px-4 min-h-[48px] rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer ${
                  showBestMoveArrow
                    ? 'bg-[#96BC4B]/20 shadow-[0_0_0_1px_rgba(150,188,75,0.55)] text-[#C9E68C]'
                    : 'bg-[#1D2438] hover:bg-[#252E47] shadow-[0_0_0_1px_rgba(212,175,55,0.4)] text-[#F3EFE6]'
                }`}
              >
                {showBestMoveArrow ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-[#D4AF37]" />}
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
                className="ui-press flex-1 flex items-center justify-center gap-2 px-4 min-h-[48px] rounded-xl bg-[#CA3431]/20 shadow-[0_0_0_1px_rgba(202,52,49,0.55)] text-[#FFB4B2] hover:bg-[#CA3431]/32 text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Time-Turner Rewind</span>
              </button>
            )}
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
