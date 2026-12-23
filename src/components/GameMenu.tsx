import React from 'react';
import { Gold, PieceArt } from './Art';
import { ArrowLeft, Flag, FlipVertical2, RefreshCw } from './icons';
import type { GameMode, PlayerProfile, UserPreferences } from '../chess/types';
import { isFriendMode } from '../chess/help';
import { SeatingChoice } from './home/SeatingChoice';
import { Dialog } from './Dialog';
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
  /** Null when there is no bot to ask. */
  onOfferDraw: (() => void) | null;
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
  onOfferDraw,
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
    <Dialog open={open} onClose={onClose} ariaLabel="Game menu" testId="menu-bottom-sheet" title="Game menu">
      <div className="space-y-6">
        <List>
          <Row
            onClick={then(onFlipBoard)}
            lead={<Gold of="flip" />}
            title="Turn the board around"
            trail=""
          />
          {mode !== 'live' && (
            <Row onClick={then(onRestart)} testId="menu-restart" lead={<Gold of="refresh" />} title="Start again" trail="" />
          )}
          <Row
            onClick={then(onLeave)}
            testId="menu-leave"
            lead={<Gold of="back" />}
            title="Go home"
            detail={mode === 'live' ? undefined : 'Your game is saved'}
            trail=""
          />
          {onOfferDraw && <Row onClick={then(onOfferDraw)} testId="menu-draw" lead={<PieceArt type="k" color="b" />} title="Offer a draw" trail="" />}
          <Row
            onClick={then(onResign)}
            testId="menu-resign"
            lead={<Gold of="flag" />}
            title={<span className="text-danger-ink">{mode === 'live' || mode === 'bot' || mode === 'tower' ? 'Resign' : 'End and review'}</span>}
            trail=""
          />
        </List>

        {friends ? (
          <p className="text-[17px] leading-snug text-soft" data-testid="friend-help-note">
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
        </List>

        {mode === 'pass_and_play' && <SeatingChoice preferences={preferences} onUpdatePrefs={onUpdatePrefs} />}

        <LookPanel profile={profile} onUpdatePrefs={onUpdatePrefs} compact />
      </div>
    </Dialog>
  );
};
