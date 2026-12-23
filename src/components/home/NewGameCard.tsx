import React from 'react';
import { createPortal } from 'react-dom';
import type { TimeControlId } from '../../chess/clock';
import type { BotTier } from '../../chess/types';
import { useAnimatedPresence } from '../../hooks/useAnimatedPresence';
import { useBackLayer } from '../../services/backButton';
import { Slab, SlabHead } from '../Slab';
import { TimeControlPicker } from '../TimeControlPicker';
import { WizardAvatar } from '../WizardAvatar';
import { Choice, GOLD_BUTTON } from './ui';

interface NewGameCardProps<T extends string> {
  open: boolean;
  bot: BotTier;
  side: T;
  sides: readonly { id: T; label: React.ReactNode; name?: string }[];
  timeControl: TimeControlId;
  onSide: (side: T) => void;
  onTime: (id: TimeControlId) => void;
  onStart: () => void;
  onClose: () => void;
}

/** Sits down at the board: how much time, which side, and go. Shown before every game against a bot. */
export function NewGameCard<T extends string>({ open, bot, side, sides, timeControl, onSide, onTime, onStart, onClose }: NewGameCardProps<T>) {
  const { mounted, shown } = useAnimatedPresence(open, 200);
  useBackLayer(open, onClose);
  if (!mounted) return null;
  // Outside the page, so that nothing on the page can stand in front of it
  return createPortal(
    <Slab
      modal
      shown={shown}
      labelledBy="new-game-title"
      testId="new-game-card"
      zClass="z-50"
      onClose={onClose}
      actions={
        <button type="button" onClick={onStart} data-testid="start-game" className={GOLD_BUTTON}>
          Start the game
        </button>
      }
    >
      <SlabHead titleId="new-game-title" mark={<WizardAvatar botId={bot.id} size={52} />} title={bot.name} detail={`Rated ${bot.elo}`} />
      <div className="px-4 pt-4 pb-3 space-y-4">
        <TimeControlPicker value={timeControl} onChange={onTime} testId="clock" />
        <Choice label="Your side" value={side} options={sides} onChange={onSide} testId="side" />
      </div>
    </Slab>,
    document.getElementById('root')!,
  );
}
