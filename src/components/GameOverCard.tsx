import React from 'react';
import { Gold, PieceArt } from './Art';
import { getBotById } from '../chess/bots';
import { getOwnResult, getResultTitle, getWinner } from '../chess/review';
import type { MatchSummary } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { useBackLayer } from '../services/backButton';
import { GOLD_BUTTON, QUIET_BUTTON } from './home/ui';
import { Fact, Slab, SlabBody, SlabHead } from './Slab';

interface GameOverCardProps {
  summary: MatchSummary | null;
  open: boolean;
  onReview: () => void;
  /** Closes the card and leaves the final position on the board. */
  onLookAtBoard: () => void;
  onPlayAgain: () => void;
}

/** The end of a game on a phone: who won and how well both played. The full report is one tap away. */
export const GameOverCard: React.FC<GameOverCardProps> = ({ summary, open, onReview, onLookAtBoard, onPlayAgain }) => {
  const { mounted, shown } = useAnimatedPresence(open && Boolean(summary), 200);
  useBackLayer(open && Boolean(summary), onLookAtBoard);
  if (!mounted || !summary) return null;
  const nameOf = (color: 'w' | 'b') =>
    (color === 'w' ? summary.whiteName : summary.blackName) ||
    (summary.botId ? (color === summary.playerColor ? 'You' : getBotById(summary.botId).name) : color === 'w' ? 'White' : 'Black');
  const title = getResultTitle(summary);
  const shared = summary.mode === 'pass_and_play' || summary.mode === 'analysis';
  return (
    <Slab
      modal
      shown={shown}
      labelledBy="game-over-title"
      testId="game-over-card"
      zClass="z-[45]"
      onClose={onLookAtBoard}
      closeLabel="Look at the board"
      actions={
        <>
          <button type="button" onClick={onReview} data-testid="open-report" className={GOLD_BUTTON}>
            Review game
          </button>
          <button type="button" onClick={onPlayAgain} data-testid="game-over-again" className={QUIET_BUTTON}>
            Play again
          </button>
        </>
      }
    >
      <SlabHead
        titleId="game-over-title"
        mark={!shared && getOwnResult(summary) === 'win' ? <Gold of="trophy" /> : <PieceArt type="k" color={getWinner(summary) ?? summary.playerColor} />}
        title={title}
        detail={
          <>
            {summary.resultReason !== title && summary.resultReason}
            {summary.eloDelta !== 0 && (
              <span className={`ml-1.5 font-bold tabular-nums ${summary.eloDelta > 0 ? 'text-win' : 'text-danger-ink'}`}>
                {summary.eloDelta > 0 ? `+${summary.eloDelta}` : summary.eloDelta}
              </span>
            )}
          </>
        }
      />
      {summary.moves.length > 1 && (
        <SlabBody>
          <h3 className="text-[15px] text-mute">Accuracy</h3>
          <dl className="!mt-1.5 grid grid-cols-2 gap-4">
            <Fact name={nameOf('w')} value={`${summary.whiteAccuracy}%`} />
            <Fact name={nameOf('b')} value={`${summary.blackAccuracy}%`} />
          </dl>
        </SlabBody>
      )}
    </Slab>
  );
};
