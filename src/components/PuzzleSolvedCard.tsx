import { Gold } from './Art';
import React, { useRef } from 'react';
import { ArrowRight, CalendarClock, Check, Flame } from './icons';
import type { TacticalPuzzle } from '../chess/types';
import { useBackLayer } from '../services/backButton';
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
  onClose: () => void;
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
  onClose,
}) => {
  const { mounted, shown } = useAnimatedPresence(open && Boolean(puzzle), 220);
  const lastPuzzleRef = useRef<TacticalPuzzle | null>(puzzle);
  if (puzzle) lastPuzzleRef.current = puzzle;
  const solved = puzzle ?? lastPuzzleRef.current;
  useBackLayer(open && Boolean(puzzle), onClose);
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
      modal
      onClose={onClose}
      closeLabel="Look at the board"
      actions={
        <>
          <button type="button" onClick={onNext} data-testid="puzzle-next-practice" className={GOLD_BUTTON}>
            {solved.mistake && mistakesLeft > 0 ? 'Next mistake' : 'Next puzzle'}
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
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
            <Check />
          </span>
        }
        title={title}
        detail={
          <>
            {!solved.explanation.startsWith(solved.motif) && solved.motif}
            {effort.length > 0 && (solved.explanation.startsWith(solved.motif) ? `With ${effort.join(' and ')}` : `, with ${effort.join(' and ')}`)}
          </>
        }
      />
      <SlabBody>
        <p className="text-pretty">{solved.explanation}</p>
        {(solved.mistake || ratingChange !== 0) && (
          <p className="well px-3.5 py-2.5 flex items-baseline justify-between gap-3 tabular-nums">
            {solved.mistake ? (
              <span className="font-semibold text-ivory">{mistakesLeft} left</span>
            ) : (
              <>
                <span className="text-mute">Your rating</span>
                <span className="text-[20px] font-bold leading-none text-ivory">
                  {rating}{' '}
                  <span data-testid="rating-change" className={`text-[16px] ${ratingChange > 0 ? 'text-win' : 'text-danger-ink'}`}>
                    {ratingChange > 0 ? `+${ratingChange}` : ratingChange}
                  </span>
                </span>
              </>
            )}
          </p>
        )}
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
