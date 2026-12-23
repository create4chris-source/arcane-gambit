import React from 'react';
import { Gold } from './Art';
import { Eye, EyeOff, RotateCcw } from './icons';
import { CLASSIFICATION_META, type EvaluatedMove } from '../chess/types';
import { formatEvalLabel } from '../chess/review';
import { Dialog } from './Dialog';
import { GradeMark } from './GradeMark';
import { Speech, SPEECH_ACTION } from './GameParts';
import { Fact } from './Slab';
import { DANGER_BUTTON, QUIET_BUTTON } from './home/ui';

interface CoachPillProps {
  latestMove: EvaluatedMove | null;
  /** Blind Radar trial: no evaluation numbers and no engine move */
  evalSealed?: boolean;
  /** Who is better, as a number. Null when the player has it switched off. */
  score: string | null;
  openingName: string;
  isEvaluating: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onCloseExpand: () => void;
  showBestMoveArrow: boolean;
  onToggleBestMoveArrow: () => void;
  canRewindBlunder: boolean;
  onRewindBlunder: () => void;
}

/** The coach: a grade for the last move and the reason, in full. A tap shows the numbers and the best move. */
export const CoachPill: React.FC<CoachPillProps> = ({
  latestMove,
  evalSealed = false,
  score,
  openingName,
  isEvaluating,
  expanded,
  onToggleExpand,
  onCloseExpand,
  showBestMoveArrow,
  onToggleBestMoveArrow,
  canRewindBlunder,
  onRewindBlunder,
}) => {
  const graded = latestMove && !latestMove.pending ? latestMove : null;
  const meta = graded ? CLASSIFICATION_META[graded.classification] : null;
  const isBlunder = graded?.classification === 'blunder';
  const moveLabel = latestMove
    ? `${Math.ceil(latestMove.ply / 2)}.${latestMove.color === 'b' ? '..' : ''} ${latestMove.san}`
    : null;

  const heading = moveLabel ? (
    <>
      {meta && <span style={{ color: meta.color }}>{meta.label}</span>}
      {meta && ' '}
      <span className="tabular-nums" translate="no">{moveLabel}</span>
    </>
  ) : (
    'Your coach comments on every move'
  );

  return (
    <>
      <Speech
        onClick={onToggleExpand}
        expanded={expanded}
        label="What the coach says"
        buttonTestId="coach-pill-toggle"
        mark={
          meta ? (
            <span data-testid="coach-move-badge" data-grade={meta.id} className="grade-mark grid place-items-stretch">
              <GradeMark key={`${graded!.ply}${meta.id}`} of={meta.id} className="grade-medal w-full h-full" />
            </span>
          ) : (
            <span className="grid place-items-center">
              <Gold of="knight" className="speech-piece" />
            </span>
          )
        }
        title={heading}
        aside={score}
        action={
          isBlunder && canRewindBlunder ? (
            <button
              type="button"
              onClick={onRewindBlunder}
              aria-label="Take this mistake back"
              data-testid="time-turner-rewind"
              title="Take this mistake back"
              className={`${SPEECH_ACTION} ruby text-ivory`}
            >
              <RotateCcw className="w-5 h-5" />
              <span className="portrait:sr-only sm:portrait:not-sr-only">Rewind</span>
            </button>
          ) : undefined
        }
      >
        {graded ? (
          graded.explanation
        ) : latestMove || isEvaluating ? (
          'Analyzing…'
        ) : (
          openingName || null
        )}
      </Speech>

      <Dialog open={expanded} onClose={onCloseExpand} ariaLabel="Coach Move Analysis" testId="coach-explainer-panel" title={heading}>
        <p className="text-[16px] leading-relaxed text-ivory text-pretty">
          {latestMove ? latestMove.explanation : 'Play your first move. The coach rates it, says why and can show the best one.'}
        </p>
        {openingName && latestMove && <p className="mt-2 text-[16px] text-mute">{openingName}</p>}
        {graded && !evalSealed && (
          <dl className="mt-4 grid grid-cols-3 gap-4">
            <Fact name="Eval" value={formatEvalLabel(graded.evalAfterCp, graded.mateIn ?? null)} />
            <Fact name="Accuracy" value={`${graded.accuracy}%`} />
            <Fact name="Pawns lost" value={(graded.cpLoss / 100).toFixed(1)} />
          </dl>
        )}
        <div className="mt-4 flex flex-col gap-2 empty:hidden">
          {latestMove?.bestMoveUci && !evalSealed && (
            <button
              type="button"
              onClick={() => {
                onToggleBestMoveArrow();
                onCloseExpand();
              }}
              data-testid="coach-toggle-best-move"
              className={QUIET_BUTTON}
            >
              {showBestMoveArrow ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
              <span>
                {showBestMoveArrow ? 'Hide the best move' : 'Show the best move'}
                {latestMove.bestMoveSan ? ` (${latestMove.bestMoveSan})` : ''}
              </span>
            </button>
          )}
          {isBlunder && canRewindBlunder && (
            <button
              type="button"
              onClick={() => {
                onRewindBlunder();
                onCloseExpand();
              }}
              className={DANGER_BUTTON}
            >
              <RotateCcw className="w-6 h-6" />
              <span>Take this mistake back</span>
            </button>
          )}
        </div>
      </Dialog>
    </>
  );
};
