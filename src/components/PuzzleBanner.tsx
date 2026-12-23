import React from 'react';
import type { Color } from 'chess.js';
import { ArrowRight, Check, Eye, Flame, Radar, X } from './icons';
import { IconButton, LessonHead, SideMark, Speech, SPEECH_ACTION } from './GameParts';
import type { TacticalPuzzle } from '../chess/types';

export type PuzzleFeedbackStatus = 'idle' | 'correct' | 'wrong' | 'solved';

interface PuzzleBannerProps {
  puzzle: TacticalPuzzle;
  isDaily: boolean;
  playerColor: Color;
  currentTurn: Color;
  stepIndex: number;
  feedbackStatus: PuzzleFeedbackStatus;
  feedbackNote: string;
  hintLevel: 0 | 1 | 2;
  wrongCount: number;
  activeStreak: number;
  isReplying: boolean;
  muted: boolean;
  threatRadar: boolean;
  onToggleMute: () => void;
  onToggleRadar: () => void;
  onRevealStep: () => void;
  onBackToTitle: () => void;
  /** Set when the result was closed to look at the board. */
  onNext: (() => void) | null;
}

export const PuzzleBanner: React.FC<PuzzleBannerProps> = ({
  puzzle,
  isDaily,
  playerColor,
  stepIndex,
  feedbackStatus,
  feedbackNote,
  hintLevel,
  wrongCount,
  activeStreak,
  isReplying,
  muted,
  threatRadar,
  onToggleMute,
  onToggleRadar,
  onRevealStep,
  onBackToTitle,
  onNext,
}) => {
  const totalPlayerMoves = Math.ceil(puzzle.solutionUci.length / 2);
  const currentPlayerMoveNum = Math.min(totalPlayerMoves, Math.floor(stepIndex / 2) + 1);
  const sideLabel = playerColor === 'w' ? 'White' : 'Black';

  const canReveal = feedbackStatus !== 'solved' && !isReplying && (hintLevel >= 2 || wrongCount >= 1);

  return (
    <header className="relative z-20 shrink-0 pt-[env(safe-area-inset-top)] flex flex-col">
      <LessonHead
        title={puzzle.title}
        detail={
          <>
            {puzzle.mistake ? 'Your game' : isDaily ? 'Daily Puzzle' : 'Practice'}
            {puzzle.rating > 0 && `, ${puzzle.rating}`}
            {puzzle.motif !== puzzle.title.replace(/ #\d+$/, '') && <>, {puzzle.motif}</>}
          </>
        }
        onBack={onBackToTitle}
        backTestId="puzzle-back-title"
        muted={muted}
        onToggleMute={onToggleMute}
      >
        {activeStreak > 0 && (
          <span className="hidden sm:flex items-center gap-1 px-3 text-[16px] font-semibold tabular-nums text-ivory" title="Daily Puzzle Streak">
            <Flame className="w-5 h-5" /> {activeStreak}
          </span>
        )}
        <IconButton icon={Radar} label={threatRadar ? 'Hide threats' : 'Show threats'} pressed={threatRadar} onClick={onToggleRadar} />
      </LessonHead>

      <Speech
        testId="puzzle-status-bar"
        live
        tone={feedbackStatus === 'wrong' ? 'bad' : feedbackStatus === 'solved' || feedbackStatus === 'correct' ? 'good' : 'plain'}
        mark={
          feedbackStatus === 'wrong' ? (
            <span className="grid place-items-center mark-red">
              <X className="speech-mark" />
            </span>
          ) : feedbackStatus === 'solved' || feedbackStatus === 'correct' ? (
            <span className="grid place-items-center mark-green">
              <Check className="speech-mark" />
            </span>
          ) : (
            <SideMark color={playerColor} />
          )
        }
        title={
          <span data-testid="puzzle-feedback-title">
            {feedbackStatus === 'wrong'
              ? 'Not quite. Try again'
              : feedbackStatus === 'solved'
                ? 'Solved'
                : feedbackStatus === 'correct'
                  ? isReplying
                    ? 'Best move. They reply…'
                    : 'Keep going!'
                  : puzzle.mistake
                    ? 'Find a better move'
                    : `${sideLabel} to move`}
          </span>
        }
        action={
          canReveal ? (
            <button
              type="button"
              onClick={onRevealStep}
              data-testid="puzzle-reveal-step"
              title="Play the right move for me"
              className={`${SPEECH_ACTION} stone text-ivory`}
            >
              <Eye className="w-5 h-5" />
              <span>Reveal</span>
            </button>
          ) : onNext ? (
            <button type="button" onClick={onNext} data-testid="puzzle-next" className={`${SPEECH_ACTION} metal`}>
              <ArrowRight className="w-5 h-5" />
              <span>Next</span>
            </button>
          ) : undefined
        }
      >
        {feedbackStatus === 'wrong' && feedbackNote
          ? feedbackNote
          : feedbackStatus === 'solved'
            ? puzzle.motif
            : hintLevel === 2
              ? 'Follow the arrow.'
              : hintLevel === 1
                ? 'Move the highlighted piece.'
                : totalPlayerMoves > 1
                  ? `Find the winning line, step ${currentPlayerMoveNum} of ${totalPlayerMoves}`
                  : puzzle.mistake
                    ? `${sideLabel} to move. Any good move counts`
                    : 'Find the one winning move'}
      </Speech>
    </header>
  );
};
