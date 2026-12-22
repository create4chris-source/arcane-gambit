import React, { useRef } from 'react';
import { ArrowRight, Flame, Home, RotateCcw, Sparkles } from 'lucide-react';
import type { TacticalPuzzle } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';

interface PuzzleSolvedCardProps {
  open: boolean;
  puzzle: TacticalPuzzle | null;
  isDaily: boolean;
  wrongCount: number;
  hintsUsed: number;
  currentStreak: number;
  bestStreak: number;
  totalSolved: number;
  totalPackCount: number;
  mistakesLeft: number;
  onNextPractice: () => void;
  onReplay: () => void;
  onReturnToTitle: () => void;
}

export const PuzzleSolvedCard: React.FC<PuzzleSolvedCardProps> = ({
  open,
  puzzle,
  isDaily,
  wrongCount,
  hintsUsed,
  currentStreak,
  bestStreak,
  totalSolved,
  totalPackCount,
  mistakesLeft,
  onNextPractice,
  onReplay,
  onReturnToTitle,
}) => {
  const { mounted, shown } = useAnimatedPresence(open && Boolean(puzzle), 220);
  const lastPuzzleRef = useRef<TacticalPuzzle | null>(puzzle);
  if (puzzle) lastPuzzleRef.current = puzzle;
  const activePuzzle = puzzle ?? lastPuzzleRef.current;

  if (!mounted || !activePuzzle) return null;

  const cleanSolve = wrongCount === 0 && hintsUsed === 0;

  return (
    <div
      data-testid="puzzle-solved-card"
      className="fixed inset-x-0 bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4.5rem))] z-30 px-3 sm:px-4 pointer-events-none flex justify-center"
    >
      <div
        data-state={shown ? 'open' : 'closed'}
        className="ui-toast pointer-events-auto w-full max-w-lg rounded-2xl bg-[#141824] border border-[#D4AF37]/50 p-4 sm:p-5 shadow-2xl"
      >
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1BADA6]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{activePuzzle.mistake ? 'Mistake fixed' : isDaily ? 'Daily Puzzle Complete' : 'Tactic Solved'}</span>
            </div>
            <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#F3EFE6] leading-tight">
              {activePuzzle.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#A9B1C2]">
              {activePuzzle.motif}
              {activePuzzle.rating > 0 && (
                <>
                  {' '}· <span className="font-mono-chess text-[#D4AF37]">{activePuzzle.rating}</span>
                </>
              )}
            </p>
          </div>

          {/* Streak / Progress Readout */}
          <div className="shrink-0 text-right">
            {isDaily ? (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0B0D14] border border-[#D4AF37]/35">
                <Flame className="w-4 h-4 text-[#D4AF37]" />
                <div className="leading-tight text-left">
                  <div className="font-mono-chess text-xs font-bold text-[#F3EFE6]">
                    {currentStreak} Day Streak
                  </div>
                  <div className="font-mono-chess text-[10px] text-[#A9B1C2]">
                    Best {bestStreak}d
                  </div>
                </div>
              </div>
            ) : (
              <div className="px-2.5 py-1.5 rounded-xl bg-[#0B0D14] border border-white/10 font-mono-chess text-xs text-[#E8C967]">
                {activePuzzle.mistake ? `${mistakesLeft} left` : `${totalSolved}/${totalPackCount} Solved`}
              </div>
            )}
          </div>
        </div>

        {/* Attempt Summary + Plain-English Explanation */}
        <div className="mt-3 rounded-xl bg-[#0B0D14] border border-white/8 p-3">
          <div className="text-[11px] font-mono-chess text-[#96BC4B] mb-1">
            {cleanSolve
              ? 'Flawless solve — zero retries, no hints'
              : `${wrongCount === 0 ? 'No wrong moves' : `${wrongCount} ${wrongCount === 1 ? 'retry' : 'retries'}`}${
                  hintsUsed > 0 ? ` · ${hintsUsed} ${hintsUsed === 1 ? 'hint' : 'hints'} used` : ''
                }`}
          </div>
          <p className="text-xs sm:text-sm text-[#D6DBE6] leading-relaxed">
            {activePuzzle.explanation}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={onNextPractice}
            data-testid="puzzle-next-practice"
            className="ui-press flex-1 min-h-[48px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>{activePuzzle.mistake && mistakesLeft > 0 ? 'Next mistake' : 'Next Practice Puzzle'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onReplay}
              data-testid="puzzle-replay-line"
              className="ui-press flex-1 sm:flex-none min-h-[48px] px-3.5 rounded-xl bg-[#1A2032] hover:bg-[#232B42] border border-white/10 text-[#F3EFE6] text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 text-[#D4AF37]" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={onReturnToTitle}
              data-testid="puzzle-solved-title"
              className="ui-press flex-1 sm:flex-none min-h-[48px] px-3.5 rounded-xl bg-[#0F131E] hover:bg-[#192033] border border-white/10 text-[#A9B1C2] hover:text-[#F3EFE6] text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>Title</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
