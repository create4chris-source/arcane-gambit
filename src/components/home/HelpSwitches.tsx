import React from 'react';
import type { GuidedPlayMode, UserPreferences } from '../../chess/types';
import { Choice, List, Switch } from './ui';

interface HelpSwitchesProps {
  preferences: UserPreferences;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  /** Why some help cannot be used in the game that is open. */
  locks?: { suggestions?: string; rewind?: string; board?: string };
}

export const HelpSwitches: React.FC<HelpSwitchesProps> = ({ preferences, onUpdatePrefs, locks = {} }) => (
  <div className="space-y-px">
    <List>
      <Switch
        title="Warn me before I lose a piece"
        detail="Asks before a careless move. Bots only, 10 minutes or more"
        locked={locks.board}
        on={preferences.safetyCheck}
        onChange={(safetyCheck) => onUpdatePrefs({ safetyCheck })}
        testId="settings-safety"
      />
      <Switch
        title="Suggest moves"
        detail="An arrow shows a good move on your turn. Bots and free board only"
        locked={locks.suggestions}
        on={preferences.moveSuggestions}
        onChange={(moveSuggestions) => onUpdatePrefs({ moveSuggestions })}
        testId="settings-suggestions"
      />
      <Switch
        title="Allow Rewind"
        detail="Take back a move against bots"
        locked={locks.rewind}
        on={preferences.trainingMode}
        onChange={(trainingMode) => onUpdatePrefs({ trainingMode })}
        testId="settings-rewind"
      />
      <Switch
        title="Show threats"
        detail="Marks pieces that are in danger"
        locked={locks.board}
        on={preferences.threatRadar}
        onChange={(threatRadar) => onUpdatePrefs({ threatRadar, threatsChosen: true })}
        testId="settings-threats"
      />
      <Switch
        title="Show who is winning"
        detail="The bar beside the board"
        locked={locks.board}
        on={preferences.showEvalBar}
        onChange={(showEvalBar) => onUpdatePrefs({ showEvalBar })}
        testId="settings-eval"
      />
      <Switch
        title="Warn me at key moments"
        detail="Tells you when the position needs care before you move"
        locked={locks.board}
        on={preferences.guidedPlayMode !== 'off'}
        onChange={(on) => onUpdatePrefs({ guidedPlayMode: on ? 'nudge' : 'off' })}
        testId="settings-guided"
      />
    </List>
    {preferences.guidedPlayMode !== 'off' && !locks.board && (
      <Choice<GuidedPlayMode>
        label="Kind of warning"
        value={preferences.guidedPlayMode}
        options={[
          { id: 'nudge', label: 'Message only' },
          { id: 'aura', label: 'Glow on the piece' },
        ]}
        onChange={(guidedPlayMode) => onUpdatePrefs({ guidedPlayMode })}
      />
    )}
  </div>
);
