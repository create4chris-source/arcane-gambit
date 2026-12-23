import React from 'react';
import { ArrowRight, BookOpen, Check } from './icons';
import type { TrapSpell } from '../chess/types';
import { useBackLayer } from '../services/backButton';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { GOLD_BUTTON, QUIET_BUTTON } from './home/ui';
import { Fact, Slab, SlabBody, SlabHead } from './Slab';
import type { GrimoireSessionStatus } from '../hooks/useGrimoireSession';

interface GrimoireResultCardProps {
  open: boolean;
  trap: TrapSpell | null;
  status: GrimoireSessionStatus;
  wrongAttemptCount: number;
  masteredCount: number;
  totalTraps: number;
  hasNextTrap: boolean;
  /** For a line of the opening trainer: days until it comes back, and how the opening stands. */
  line: { comesBack: number | null; learned: number; total: number; next: 'due' | 'new' | null } | null;
  onStartCastLive: () => void;
  onNextTrap: () => void;
  onReplay: () => void;
  onOpenGrimoireMenu: () => void;
  onClose: () => void;
}

export const GrimoireResultCard: React.FC<GrimoireResultCardProps> = ({
  open,
  trap,
  status,
  wrongAttemptCount,
  masteredCount,
  totalTraps,
  hasNextTrap,
  line,
  onStartCastLive,
  onNextTrap,
  onReplay,
  onOpenGrimoireMenu,
  onClose,
}) => {
  const { mounted, shown } = useAnimatedPresence(open && Boolean(trap) && status !== 'playing', 240);
  useBackLayer(open, onClose);
  if (!mounted || !trap) return null;

  const isMastered = status === 'mastered';
  const isFlawless = isMastered && wrongAttemptCount === 0;

  return (
    <Slab
      modal
      shown={shown}
      onClose={onClose}
      closeLabel="Look at the board"
      label={isMastered ? 'Lesson mastered' : 'Lesson learned'}
      testId="grimoire-result-card"
      actions={
        <>
          {!isMastered ? (
            <button type="button" onClick={onStartCastLive} data-testid="grimoire-start-cast-btn" className={GOLD_BUTTON}>
              Play it from memory
            </button>
          ) : (
            hasNextTrap && (
              <button type="button" onClick={onNextTrap} data-testid="grimoire-next-trap-btn" className={GOLD_BUTTON}>
                <span>{!line ? 'Next lesson' : line.next === 'due' ? 'Next line to repeat' : 'Learn the next line'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={onReplay} className={QUIET_BUTTON}>
              {isMastered ? 'Play it again' : 'Show me again'}
            </button>
            <button type="button" onClick={onOpenGrimoireMenu} data-testid="grimoire-all-traps-btn" className={QUIET_BUTTON}>
              {line ? 'Back to openings' : `All ${totalTraps} lessons`}
            </button>
          </div>
        </>
      }
    >
      <SlabHead
        mark={
          isMastered ? (
            <span className="grid place-items-center mark-green">
              <Check />
            </span>
          ) : (
            <span className="grid place-items-center mark-gold">
              <BookOpen />
            </span>
          )
        }
        title={!isMastered ? 'You know the moves' : line ? (isFlawless ? 'Line learned' : 'You got there') : trap.finisherLabel}
        detail={
          <>
            {trap.title}
            {trap.line && `, line ${trap.line.index + 1} of ${trap.line.total}`}
          </>
        }
        aside={
          isMastered && !trap.line ? (
            <span data-testid="grimoire-mastered-stamp" className="text-[16px] font-bold text-win">
              Mastered
            </span>
          ) : undefined
        }
      />
      <SlabBody>
        <p>
          {isMastered
            ? trap.line
              ? trap.line.verdict
              : isFlawless
                ? 'From memory, without one wrong move.'
                : 'You played the whole line with no hints.'
            : 'Now play it again from memory with every hint turned off.'}
        </p>
        {trap.caution && (
          <p data-testid="grimoire-caution">
            <strong className="text-ivory">{trap.line ? 'After this:' : 'Good to know:'}</strong> {trap.caution}
          </p>
        )}
        {isMastered && line && line.comesBack !== null && (
          <p data-testid="line-comes-back" className="text-[16px] leading-snug text-mute">
            {line.comesBack === 0
              ? 'You know this line now. It will not come back.'
              : line.comesBack === 1
                ? 'It comes back tomorrow, to see if it stuck.'
                : `It comes back in ${line.comesBack} days, to see if it stuck.`}
          </p>
        )}
        <dl className="grid grid-cols-2 gap-4">
          {isMastered ? (
            <Fact name="Wrong tries" value={wrongAttemptCount} />
          ) : (
            <Fact name="Length" value={`${trap.moveCount} moves`} />
          )}
          <Fact name={line ? 'Lines learned' : 'Lessons mastered'} value={line ? `${line.learned} / ${line.total}` : `${masteredCount} / ${totalTraps}`} />
        </dl>
      </SlabBody>
    </Slab>
  );
};
