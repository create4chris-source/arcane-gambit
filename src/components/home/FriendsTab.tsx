import React, { useState } from 'react';
import type { Color } from 'chess.js';
import { MessageCircle, Smartphone, UserSearch } from 'lucide-react';
import kings from '../../art/kings.webp';
import { RivalryScoreboard } from '../RivalryScoreboard';
import { TimeControlPicker } from '../TimeControlPicker';
import type { HomeProps } from './types';
import { SIDE_OPTIONS } from './PlayTab';
import { Choice, List, NameField, Page, PlayButton, Row, Section, Switch } from './ui';

const NO_HELP = 'No hints, no move grades and no engine for either of you until the game is over.';
type Side = Color | 'random';
const pickSide = (side: Side): Color => (side === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : side);

const Live: React.FC<HomeProps> = (props) => {
  const { profile, onUpdatePrefs, playerName, onChangePlayerName, onStartLive, onFindOpponent, liveError } = props;
  const { savedLiveFriend, isLiveFriendWaiting, onRejoinLive, onGo } = props;
  const [side, setSide] = useState<Side>('w');
  const [busy, setBusy] = useState(false);
  const clock = profile.preferences.liveTimeControl;
  return (
    <Page
      action={
        <PlayButton
          busy={busy}
          testId="create-live"
          onClick={async () => {
            setBusy(true);
            await onStartLive(pickSide(side));
            setBusy(false);
          }}
        >
          Create a live invite
        </PlayButton>
      }
    >
      {savedLiveFriend !== null && (
        <List>
          <Row
            onClick={onRejoinLive}
            testId="rejoin-live"
            lead={<span className={`block w-2.5 h-2.5 rounded-full ${isLiveFriendWaiting ? 'bg-[#34D399]' : 'bg-[#D4AF37]'}`} />}
            title={
              isLiveFriendWaiting
                ? `${savedLiveFriend || 'Your friend'} is waiting for you`
                : savedLiveFriend
                  ? `Live game with ${savedLiveFriend}`
                  : 'Your live invite is still open'
            }
            detail="Go back to it"
          />
        </List>
      )}
      <div className="flex items-center gap-4">
        <img src={kings} alt="" className="w-[104px] sm:w-[140px] shrink-0" width={424} height={400} />
        <div>
          <h1 className="text-[20px] font-bold leading-tight text-[#F4EFE6] text-balance">Play a friend live</h1>
          <p className="mt-1.5 text-[14px] leading-snug text-[#C8CFDC] text-pretty">Send a link and they join from any phone, with no account. {NO_HELP}</p>
        </div>
      </div>
      {liveError && (
        <p role="alert" className="rounded-xl bg-[#3A1719] px-3.5 py-3 text-[14px] text-[#FECACA]">
          {liveError}
        </p>
      )}
      <NameField label="Your name" value={playerName} onChange={onChangePlayerName} placeholder="Your name" testId="player-name" />
      <div className="space-y-3">
        <Choice label="Your side" value={side} options={SIDE_OPTIONS} onChange={setSide} />
        <TimeControlPicker value={clock} onChange={(liveTimeControl) => onUpdatePrefs({ liveTimeControl })} testId="live-clock" />
        <p className="text-[13px] leading-snug text-[#9AA3B5]">
          {clock === 'none'
            ? 'No clock: play now, or close the app and move whenever you like.'
            : 'With a clock you both need to be online at the same time.'}
        </p>
      </div>
      <Section title="No friend around?">
        <List>
          <Row
            onClick={onFindOpponent}
            testId="find-opponent"
            lead={<UserSearch className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />}
            title="Find someone to play"
            detail="A stranger, 10 minutes each. No names or chat, and your rating stays the same."
          />
          <Row
            onClick={() => onGo('friends', 'whatsapp')}
            lead={<MessageCircle className="w-5 h-5 text-[#4ADE80]" aria-hidden="true" />}
            title="Play over WhatsApp"
            detail="Send one move at a time, whenever you are free"
          />
        </List>
      </Section>
    </Page>
  );
};

const WhatsApp: React.FC<HomeProps> = (props) => {
  const { profile, playerName, onChangePlayerName, friendName, onChangeFriendName, onSaveFriend, onStartWhatsApp } = props;
  const [side, setSide] = useState<Color>('w');
  const friend = friendName.trim();
  return (
    <Page
      action={
        <PlayButton onClick={() => onStartWhatsApp(side)} testId="start-whatsapp">
          {friend ? `Challenge ${friend}` : 'Start a WhatsApp game'}
        </PlayButton>
      }
    >
      <Section title="Play by WhatsApp message" note={`Make your move, send the link, and your friend answers with theirs. ${NO_HELP}`}>
        <div className="grid grid-cols-2 gap-3">
          <NameField label="Your name" value={playerName} onChange={onChangePlayerName} placeholder="Your name" />
          <NameField label="Friend’s name" value={friendName} onChange={onChangeFriendName} placeholder="Their name" testId="friend-name" />
        </div>
      </Section>
      <Choice
        label="Your side"
        value={side}
        options={[
          { id: 'w', label: 'White, you move first' },
          { id: 'b', label: 'Black, they do' },
        ]}
        onChange={setSide}
      />
      <RivalryScoreboard rivals={profile.rivals} friendName={friendName} onSelectFriend={onChangeFriendName} onSaveFriend={onSaveFriend} />
    </Page>
  );
};

const SamePhone: React.FC<HomeProps> = (props) => {
  const { profile, onUpdatePrefs, playerName, onChangePlayerName, friendName, onChangeFriendName, onSaveFriend, onStartGame } = props;
  const { preferences } = profile;
  return (
    <Page
      action={
        <PlayButton onClick={() => onStartGame('pass_and_play', 'w')} testId="start-same-phone">
          Start the game
        </PlayButton>
      }
    >
      <Section title="Two players, one phone" note={`Pass the phone after each move. ${NO_HELP}`}>
        <div className="grid grid-cols-2 gap-3">
          <NameField label="White" value={playerName} onChange={onChangePlayerName} placeholder="Your name" />
          <NameField label="Black" value={friendName} onChange={onChangeFriendName} placeholder="Their name" />
        </div>
      </Section>
      <TimeControlPicker value={preferences.timeControl} onChange={(timeControl) => onUpdatePrefs({ timeControl })} testId="phone-clock" />
      <List>
        <Switch
          title="Turn the board after each move"
          detail="So the player to move always sits at the bottom"
          on={preferences.autoFlipPassAndPlay}
          onChange={(autoFlipPassAndPlay) => onUpdatePrefs({ autoFlipPassAndPlay })}
        />
      </List>
      <RivalryScoreboard rivals={profile.rivals} friendName={friendName} onSelectFriend={onChangeFriendName} onSaveFriend={onSaveFriend} />
      <p className="flex items-start gap-2 text-[13px] leading-snug text-[#9AA3B5]">
        <Smartphone className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" /> Works without internet.
      </p>
    </Page>
  );
};

export const FriendsTab: React.FC<HomeProps> = (props) => {
  switch (props.place.segments.friends) {
    case 'whatsapp':
      return <WhatsApp {...props} />;
    case 'phone':
      return <SamePhone {...props} />;
    default:
      return <Live {...props} />;
  }
};
