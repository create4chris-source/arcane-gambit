import React from 'react';
import type { UserPreferences } from '../../chess/types';
import { Choice } from './ui';

type Seating = 'across' | 'pass' | 'fixed';

const NOTES: Record<Seating, string> = {
  across: 'Lay the phone flat between you. Each side’s pieces, name and clock face their own player.',
  pass: 'The board turns after each move, so the player to move is always at the bottom.',
  fixed: 'White stays at the bottom for the whole game.',
};

/** How two people share one phone. */
export const SeatingChoice: React.FC<{ preferences: UserPreferences; onUpdatePrefs: (patch: Partial<UserPreferences>) => void }> = ({
  preferences,
  onUpdatePrefs,
}) => {
  const value: Seating = preferences.facePlayers ? 'across' : preferences.autoFlipPassAndPlay ? 'pass' : 'fixed';
  return (
    <div>
      <Choice<Seating>
        label="How you sit"
        value={value}
        options={[
          { id: 'across', label: 'Face to face' },
          { id: 'pass', label: 'Pass it' },
          { id: 'fixed', label: 'Side by side' },
        ]}
        onChange={(next) => onUpdatePrefs({ facePlayers: next === 'across', autoFlipPassAndPlay: next === 'pass' })}
        testId="seating"
      />
      <p className="mt-2 text-[13px] leading-snug text-[#9AA3B5]">{NOTES[value]}</p>
    </div>
  );
};
