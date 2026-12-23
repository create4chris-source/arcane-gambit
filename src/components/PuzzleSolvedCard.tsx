import { Gold } from './Art';
import React, { useRef } from 'react';
import { ArrowRight, CalendarClock, Check, Flame } from './icons';
import type { TacticalPuzzle } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { GOLD_BUTTON, QUIET_BUTTON } from './home/ui';
import { Slab, SlabBody, SlabHead } from './Slab';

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
  const title = solved.mistake ? 'Mistake fixed' : isDaily ? 'Puzzle of the day solved' : clean ? 'Solved first time' : 'Solved';

  return (
    <Slab
      shown={shown}
      labelledBy="solved-title"
      testId="puzzle-solved-card"
      zClass="z-[45]"
      actions={
        <>
          <button type="button" onClick={onNext} data-testid="puzzle-next-practice" className={GOLD_BUTTON}>
            {solved.mistake && mistakesLeft > 0 ? 'Next mistake' : 'Next puzzle'}
            <ArrowRight className="w-6 h-6" aria-hidden="true" />
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={onReplay} data-testid="puzzle-replay-line" className={QUIET_BUTTON}>
              Play it again
            </button>
            <button type="button" onClick={onHome} data-testid="puzzle-solved-title" className={QUIET_BUTTON}>
              Back to puzzles
            </button>
          </div>
        </>
      }
    >
      <SlabHead
        titleId="solved-title"
        mark={
          <span className="grid place-items-center mark-green">
            <Check className="w-12 h-12" />
          </span>
        }
        title={title}
        detail={
          <>
            {solved.motif}
            {effort.length > 0 && `, with ${effort.join(' and ')}`}
          </>
        }
        aside={
          solved.mistake ? (
            <span className="text-[17px] font-semibold text-soft">{mistakesLeft} left</span>
          ) : ratingChange !== 0 ? (
            <>
              <span className="text-[26px] font-bold leading-none text-ivory">{rating}</span>
              <span data-testid="rating-change" className={`mt-1 text-[17px] font-bold leading-none ${ratingChange > 0 ? 'text-win' : 'text-danger-ink'}`}>
                {ratingChange > 0 ? `+${ratingChange}` : ratingChange}
              </span>
            </>
          ) : undefined
        }
      />
      <SlabBody>
        <p className="text-pretty">{solved.explanation}</p>
        {isDaily && currentStreak > 0 && (
          <p className="flex items-center gap-2 font-semibold text-ivory">
            <Gold of="flame" className="w-8 h-8" /> {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
          </p>
        )}
        {comesBack !== null && (
          <p data-testid="comes-back" className="flex items-start gap-2 text-[16px] leading-snug text-mute">
            <CalendarClock className="w-5 h-5 shrink-0" aria-hidden="true" />
            {comesBack === 0
              ? 'You know this one now. It will not come back.'
              : comesBack === 1
                ? 'It comes back tomorrow, to see if it stuck.'
                : `It comes back in ${comesBack} days, to see if it stuck.`}
          </p>
        )}
      </SlabBody>
    </Slab>
  );
};
