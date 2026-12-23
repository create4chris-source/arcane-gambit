import React from 'react';
import { AlertTriangle, Star } from './icons';
import { LessonHead, ResultButton, SideMark, Speech } from './GameParts';
import type { DojoCoachGuide, EndgameDrill } from '../chess/types';
import type { DojoSessionStatus } from '../hooks/useDojoSession';

interface DojoBannerProps {
  drill: EndgameDrill;
  playerMoves: number;
  status: DojoSessionStatus;
  isThinking: boolean;
  coachOverlayEnabled: boolean;
  guide: DojoCoachGuide | null;
  /** Set when the last move gave away the drill's result. */
  slip: string | null;
  muted: boolean;
  onToggleMute: () => void;
  onBackToTitle: () => void;
  /** Set when the result was closed to look at the board. */
  onResult: (() => void) | null;
}

export const DojoBanner: React.FC<DojoBannerProps> = ({
  drill,
  playerMoves,
  status,
  isThinking,
  coachOverlayEnabled,
  guide,
  slip,
  muted,
  onToggleMute,
  onBackToTitle,
  onResult,
}) => {
  const [threeMax, twoMax] = drill.starThresholds;
  const projectedStars: 1 | 2 | 3 =
    drill.objective === 'hold_draw'
      ? 3
      : playerMoves <= threeMax
        ? 3
        : playerMoves <= twoMax
          ? 2
          : 1;

  const ros = guide?.ruleOfSquare;

  const slipping = slip && status === 'playing';
  const tip = coachOverlayEnabled && guide && !slip && status === 'playing' ? guide.tip : null;
  return (
    <header className="relative z-20 shrink-0 pt-[env(safe-area-inset-top)] flex flex-col" data-testid="dojo-banner">
      <LessonHead
        title={drill.title}
        detail={
          <span className="flex items-center gap-2">
            <span>
              Move {playerMoves} of {drill.maxMoves}
            </span>
            <span className="flex" role="img" aria-label={`Projected ${projectedStars} stars`}>
              {[1, 2, 3].map((n) => (
                <Star key={n} className={`w-4 h-4 ${n <= projectedStars ? 'text-gold' : 'text-slate'}`} />
              ))}
            </span>
          </span>
        }
        onBack={onBackToTitle}
        muted={muted}
        onToggleMute={onToggleMute}
      />
      <Speech
        testId={slipping ? 'dojo-slip' : tip ? 'dojo-coach-tip' : undefined}
        live
        long
        tone={slipping || ros?.kingInside ? 'warn' : 'plain'}
        mark={
          slipping ? (
            <span className="grid place-items-center bg-[#E58F2A] text-void">
              <AlertTriangle className="speech-mark" />
            </span>
          ) : (
            <SideMark color={drill.playerColor} piece="k" />
          )
        }
        title={status === 'won' ? 'Endgame solved' : status !== 'playing' ? 'Not this time' : isThinking ? 'Thinking…' : drill.objectiveLabel}
        action={onResult && <ResultButton onClick={onResult} />}
      >
        {slipping ? slip : (tip ?? drill.subtitle)}
      </Speech>
    </header>
  );
};
