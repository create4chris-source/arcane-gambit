import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Flame,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GrimoireStage, TrapSpell, TrapStep } from '../chess/types';
import type {
  GrimoireFeedback,
  GrimoireOpponentNote,
  GrimoireSessionStatus,
} from '../hooks/useGrimoireSession';

interface GrimoireBannerProps {
  trap: TrapSpell;
  stage: GrimoireStage;
  status: GrimoireSessionStatus;
  completedMoves: number;
  totalMoves: number;
  isOpponentMoving: boolean;
  lastFeedback: GrimoireFeedback;
  currentStep: TrapStep | null;
  lastOpponentNote: GrimoireOpponentNote | null;
  muted: boolean;
  onSwitchStage: (nextStage: GrimoireStage) => void;
  onToggleMute: () => void;
  onBackToTitle: () => void;
}

export const GrimoireBanner: React.FC<GrimoireBannerProps> = ({
  trap,
  stage,
  status,
  completedMoves,
  totalMoves,
  isOpponentMoving,
  lastFeedback,
  currentStep,
  lastOpponentNote,
  muted,
  onSwitchStage,
  onToggleMute,
  onBackToTitle,
}) => {
  const isLearn = stage === 'learn';

  return (
    <header
      className="relative z-20 shrink-0 px-3 sm:px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1 flex flex-col gap-2"
      data-testid="grimoire-banner"
    >
      {/* Top Compact Row: Back + Trap Title + Stage Switcher + Mute */}
      <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2 bg-[#141824] border border-[#D4AF37]/25 rounded-2xl px-2.5 py-2 shadow-lg">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToTitle}
            aria-label="Back to Title"
            className="ui-press min-w-[44px] min-h-[44px] rounded-xl bg-[#1B2133] border border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              {isLearn ? (
                <BookOpen className="w-4 h-4 text-[#D4AF37] shrink-0" />
              ) : (
                <Flame className="w-4 h-4 text-[#D4AF37] shrink-0" />
              )}
              <span className="font-display text-[14px] sm:text-[15px] font-bold text-[#F4EFE6] truncate">
                {trap.title}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[12px] text-[#9AA3B5]">
              <span className="tabular-nums">
                Step <strong className="text-[#F4EFE6]">{completedMoves}</strong>/{totalMoves}
              </span>
              <span className="text-white/20">•</span>
              <span>Play {trap.playsAs === 'w' ? 'White' : 'Black'}</span>
              {isOpponentMoving && (
                <>
                  <span className="text-white/20">•</span>
                  <span className="text-[#D4AF37] font-medium">Opponent…</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Compact Stage Pill Switcher */}
          <button
            type="button"
            onClick={() => onSwitchStage(isLearn ? 'cast' : 'learn')}
            data-testid="grimoire-stage-toggle"
            className={`ui-press min-h-[44px] px-3 rounded-xl border text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              isLearn
                ? 'bg-[#D4AF37]/15 border-[#D4AF37]/45 text-[#E8C967]'
                : 'bg-[#2A1D12] border-[#D4AF37]/55 text-[#F5DC87]'
            }`}
          >
            {isLearn ? (
              <>
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Learn</span>
              </>
            ) : (
              <>
                <Flame className="w-3.5 h-3.5 shrink-0" />
                <span>Cast Live</span>
              </>
            )}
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

      {/* Stage 1: Guided Plain-English Bait & Spell Walkthrough Card */}
      {status === 'playing' && isLearn && (
        <div
          data-testid="grimoire-learn-card"
          className={`w-full max-w-2xl mx-auto rounded-2xl px-3.5 py-2.5 border text-[13px] leading-snug ${
            lastFeedback === 'wrong'
              ? 'bg-[#2A1B10] border-[#E58F2A]/55 text-[#FFD9AA]'
              : 'bg-[#141824] border-[#D4AF37]/35 text-[#F4EFE6]'
          }`}
        >
          {lastFeedback === 'wrong' ? (
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[#FFA94D] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-[#FFD9AA]">
                  Not that square — follow the glowing spell guide!
                </div>
                {currentStep && (
                  <p className="text-[12px] text-[#FFE8CC]/90 mt-0.5">
                    {currentStep.headline}: {currentStep.explanation}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1 space-y-1">
                {lastOpponentNote && (
                  <p className="text-[12px] text-[#9AA3B5]">
                    <span className="text-[#E8C967] font-semibold">
                      Opponent played {lastOpponentNote.san}:
                    </span>{' '}
                    {lastOpponentNote.explanation}
                  </p>
                )}
                {currentStep && currentStep.color === trap.playsAs ? (
                  <div>
                    <div className="font-semibold text-[#F4EFE6]">{currentStep.headline}</div>
                    <p className="text-[12px] text-[#D7DCE8] mt-0.5">{currentStep.explanation}</p>
                  </div>
                ) : (
                  <div className="text-[12px] text-[#D4AF37] font-medium">
                    Watching opponent take the bait…
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stage 2: Cast It Live (Zero Hints, Execute from Memory) */}
      {status === 'playing' && !isLearn && (
        <div
          data-testid="grimoire-cast-card"
          className={`w-full max-w-2xl mx-auto flex items-center gap-2 rounded-2xl px-3.5 py-2.5 border text-[13px] leading-snug ${
            lastFeedback === 'wrong'
              ? 'bg-[#2A1B10] border-[#E58F2A]/55 text-[#FFD9AA]'
              : 'bg-[#141824] border-[#D4AF37]/30 text-[#F4EFE6]'
          }`}
        >
          {lastFeedback === 'wrong' ? (
            <>
              <AlertTriangle className="w-4 h-4 text-[#FFA94D] shrink-0" />
              <p className="min-w-0 flex-1">
                Spell fizzled — that wasn&apos;t the trap line. Try the exact move from memory!
              </p>
            </>
          ) : (
            <>
              <Flame className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <p className="min-w-0 flex-1">
                <strong className="text-[#E8C967]">Cast It Live:</strong> Hints off. Execute the
                full trap from memory to earn your mastery stamp.
              </p>
            </>
          )}
        </div>
      )}
    </header>
  );
};
