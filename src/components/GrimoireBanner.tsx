import React from 'react';
import { LessonHead, ResultButton, SideMark, Speech } from './GameParts';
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
  /** The move was missed twice, so the arrow is showing. */
  isMoveShown: boolean;
  currentStep: TrapStep | null;
  lastOpponentNote: GrimoireOpponentNote | null;
  muted: boolean;
  onToggleMute: () => void;
  onBackToTitle: () => void;
  /** Set when the result was closed to look at the board. */
  onResult: (() => void) | null;
}

export const GrimoireBanner: React.FC<GrimoireBannerProps> = ({
  trap,
  stage,
  status,
  completedMoves,
  totalMoves,
  isOpponentMoving,
  lastFeedback,
  isMoveShown,
  currentStep,
  lastOpponentNote,
  muted,
  onToggleMute,
  onBackToTitle,
  onResult,
}) => {
  const isLearn = stage === 'learn';

  const wrong = lastFeedback === 'wrong';
  const reply = lastOpponentNote && (isLearn || trap.line) ? `They played ${lastOpponentNote.san}. ${lastOpponentNote.explanation}` : null;
  const ownStep = currentStep && currentStep.color === trap.playsAs ? currentStep : null;
  return (
    <header className="relative z-20 shrink-0 pt-[env(safe-area-inset-top)] flex flex-col" data-testid="grimoire-banner">
      <LessonHead
        title={trap.title}
        detail={
          <>
            {trap.line && <>Line {trap.line.index + 1} of {trap.line.total}. </>}
            <span>Step {Math.min(completedMoves + 1, totalMoves)} of {totalMoves}</span>
          </>
        }
        onBack={onBackToTitle}
        muted={muted}
        onToggleMute={onToggleMute}
      />
      {status === 'playing' && isLearn && (
        <Speech
          testId="grimoire-learn-card"
          live
          long
          tone={wrong ? 'warn' : 'plain'}
          mark={<SideMark color={trap.playsAs} />}
          title={wrong ? 'Not that move. Follow the arrow.' : ownStep && !isOpponentMoving ? ownStep.headline : 'Opponent is replying…'}
        >
          {wrong && currentStep ? (
            `${currentStep.headline}: ${currentStep.explanation}`
          ) : (
            <>
              {ownStep?.explanation}
              {reply && <span className={`block text-mute ${ownStep ? 'mt-1.5' : ''}`}>{reply}</span>}
            </>
          )}
        </Speech>
      )}
      {status === 'playing' && !isLearn && (
        <Speech
          testId="grimoire-cast-card"
          live
          long
          tone={wrong ? 'warn' : 'plain'}
          mark={<SideMark color={trap.playsAs} />}
          title={wrong ? (isMoveShown ? 'This is the move' : 'Not the move here') : 'From memory'}
        >
          {isMoveShown
            ? currentStep?.explanation
            : wrong
              ? trap.line
                ? 'Try once more, then it is shown.'
                : 'Try to remember what came next.'
              : (reply ?? 'Hints are off. Play the whole line.')}
        </Speech>
      )}
      {status !== 'playing' && (
        <Speech
          live
          long
          tone="good"
          mark={<SideMark color={trap.playsAs} />}
          title={isLearn ? 'You know the moves' : 'Lesson mastered'}
          action={onResult && <ResultButton onClick={onResult} />}
        >
          {currentStep?.explanation ?? reply}
        </Speech>
      )}
    </header>
  );
};
