import React, { useRef } from 'react';
import { ArrowRight, CalendarClock, Flame } from 'lucide-react';
import type { TacticalPuzzle } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';

interface PuzzleSolvedCardProps {
  open: boolean;
  puzzle: TacticalPuzzle | null;
  isDaily: boolean;
  wrongCount: number;
  hintsUsed: number;
  currentStreak: number;
  rating: number;
  /** How far this puzzle moved the rating, 0 when it was not rated. */
  ratingChange: number;
  mistakesLeft: number;
  /** Days until this one comes back, 0 when it is known for good, null when it does not. */
  comesBack: number | null;
  onNext: () => void;
  onReplay: () => void;
  onHome: () => void;
}

const QUIET =
  'ui-press min-h-[48px] px-3 rounded-xl bg-[#1B2133] hover:bg-[#232B42] text-[14px] font-semibold text-[#F4EFE6] cursor-pointer';

export const PuzzleSolvedCard: React.FC<PuzzleSolvedCardProps> = ({
  open,
  puzzle,
  isDaily,
  wrongCount,
  hintsUsed,
  currentStreak,
  rating,
  ratingChange,
  mistakesLeft,
  comesBack,
  onNext,
  onReplay,
  onHome,
}) => {
  const { mounted, shown } = useAnimatedPresence(open && Boolean(puzzle), 220);
  const lastPuzzleRef = useRef<TacticalPuzzle | null>(puzzle);
  if (puzzle) lastPuzzleRef.current = puzzle;
  const solved = puzzle ?? lastPuzzleRef.current;
  if (!mounted || !solved) return null;

  const clean = wrongCount === 0 && hintsUsed === 0;
  const effort = [
    wrongCount > 0 && `${wrongCount} wrong ${wrongCount === 1 ? 'try' : 'tries'}`,
    hintsUsed > 0 && `${hintsUsed} ${hintsUsed === 1 ? 'hint' : 'hints'}`,
  ].filter(Boolean);

  return (
    <div
      data-testid="puzzle-solved-card"
      className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none flex justify-center"
    >
      <div
        data-state={shown ? 'open' : 'closed'}
        className="ui-toast pointer-events-auto w-full max-w-lg rounded-3xl bg-[#141824] ring-1 ring-white/[0.1] p-4 sm:p-5 shadow-[0_18px_50px_rgba(0,0,0,0.7)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-[20px] font-bold leading-tight text-[#F4EFE6]">
              {solved.mistake ? 'Mistake fixed' : isDaily ? 'Puzzle of the day solved' : clean ? 'Solved first time' : 'Solved'}
            </h2>
            <p className="mt-0.5 text-[13px] text-[#9AA3B5]">
              {solved.motif}
              {effort.length > 0 && `, with ${effort.join(' and ')}`}
            </p>
          </div>
          <div className="shrink-0 text-right tabular-nums">
            {solved.mistake ? (
              <span className="text-[15px] font-semibold text-[#C8CFDC]">{mistakesLeft} left</span>
            ) : ratingChange !== 0 ? (
              <>
                <div className="text-[20px] font-bold leading-tight text-[#F4EFE6]">{rating}</div>
                <div data-testid="rating-change" className={`text-[13px] font-semibold ${ratingChange > 0 ? 'text-[#8CE8C2]' : 'text-[#FCA5A5]'}`}>
                  {ratingChange > 0 ? `+${ratingChange}` : ratingChange}
                </div>
              </>
            ) : null}
            {isDaily && currentStreak > 0 && (
              <div className="mt-0.5 flex items-center justify-end gap-1 text-[14px] font-semibold text-[#F0D27A]">
                <Flame className="w-4 h-4" aria-hidden="true" /> {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
              </div>
            )}
          </div>
        </div>

        <p className="mt-3 text-[14px] leading-relaxed text-[#D7DCE8]">{solved.explanation}</p>
        {comesBack !== null && (
          <p data-testid="comes-back" className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-[#9AA3B5]">
            <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
            {comesBack === 0
              ? 'You know this one now. It will not come back.'
              : comesBack === 1
                ? 'It comes back tomorrow, to see if it stuck.'
                : `It comes back in ${comesBack} days, to see if it stuck.`}
          </p>
        )}

        <button
          type="button"
          onClick={onNext}
          data-testid="puzzle-next-practice"
          className="ui-press mt-4 w-full min-h-[52px] px-4 rounded-2xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B0D14] text-[16px] font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          {solved.mistake && mistakesLeft > 0 ? 'Next mistake' : 'Next puzzle'}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" onClick={onReplay} data-testid="puzzle-replay-line" className={QUIET}>
            Play it again
          </button>
          <button type="button" onClick={onHome} data-testid="puzzle-solved-title" className={QUIET}>
            Back to puzzles
          </button>
        </div>
      </div>
    </div>
  );
};
