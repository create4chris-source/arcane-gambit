import React from 'react';
import { ArrowLeft, Flag, FlipVertical2, RefreshCw } from 'lucide-react';
import type { GameMode, PlayerProfile, UserPreferences } from '../chess/types';
import { isFriendMode } from '../chess/help';
import { BottomSheet } from './BottomSheet';
import { HelpSwitches } from './home/HelpSwitches';
import { LookPanel } from './home/LookPanel';
import { List, Row, Section, Switch } from './home/ui';

interface GameMenuProps {
  open: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  mode: GameMode;
  /** Suggestions are allowed in this game. */
  suggestionsAllowed: boolean;
  rewindSealed: boolean;
  radarSealed: boolean;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onFlipBoard: () => void;
  onRestart: () => void;
  onResign: () => void;
  onLeave: () => void;
}

/** Everything that can be done during a game. The rest of the settings live on the home screen. */
export const GameMenu: React.FC<GameMenuProps> = ({
  open,
  onClose,
  profile,
  mode,
  suggestionsAllowed,
  rewindSealed,
  radarSealed,
  onUpdatePrefs,
  onFlipBoard,
  onRestart,
  onResign,
  onLeave,
}) => {
  const friends = isFriendMode(mode);
  const { preferences } = profile;
  const then = (action: () => void) => () => {
    action();
    onClose();
  };
  return (
    <BottomSheet open={open} onClose={onClose} ariaLabel="Game menu" testId="menu-bottom-sheet" title="Game menu">
      <div className="space-y-6">
        <List>
          <Row
            onClick={then(onFlipBoard)}
            lead={<FlipVertical2 className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />}
            title="Turn the board around"
            trail=""
          />
          {mode !== 'live' && (
            <Row onClick={then(onRestart)} testId="menu-restart" lead={<RefreshCw className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />} title="Start again" trail="" />
          )}
          <Row
            onClick={then(onLeave)}
            testId="menu-leave"
            lead={<ArrowLeft className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />}
            title="Go home"
            detail={mode === 'live' ? undefined : 'Your game is saved'}
            trail=""
          />
          <Row
            onClick={then(onResign)}
            testId="menu-resign"
            lead={<Flag className="w-5 h-5 text-[#F87171]" aria-hidden="true" />}
            title={<span className="text-[#FCA5A5]">{mode === 'live' || mode === 'bot' || mode === 'tower' ? 'Resign' : 'End and review'}</span>}
            trail=""
          />
        </List>

        {friends ? (
          <p className="text-[14px] leading-snug text-[#C8CFDC]" data-testid="friend-help-note">
            Hints, suggestions and move grades are off for both players. You get the full review after the game.
          </p>
        ) : (
          <Section title="Help">
            <HelpSwitches
              preferences={preferences}
              onUpdatePrefs={onUpdatePrefs}
              locks={{
                suggestions: suggestionsAllowed ? undefined : 'Not in the Tower or a tournament',
                rewind: rewindSealed ? 'This floor does not allow it' : undefined,
                board: radarSealed ? 'This floor does not allow it' : undefined,
              }}
            />
          </Section>
        )}

        <List>
          <Switch title="Sound" on={!preferences.muted} onChange={(on) => onUpdatePrefs({ muted: !on })} />
          {mode === 'pass_and_play' && (
            <Switch
              title="Turn the board after each move"
              on={preferences.autoFlipPassAndPlay}
              onChange={(autoFlipPassAndPlay) => onUpdatePrefs({ autoFlipPassAndPlay })}
            />
          )}
        </List>

        <LookPanel profile={profile} onUpdatePrefs={onUpdatePrefs} compact />
      </div>
    </BottomSheet>
  );
};
