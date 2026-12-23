import React from 'react';
import { UserPlus } from './icons';
import { QUIET_BUTTON } from './home/ui';
import {
  findRivalByName,
  getRivalAverageAccuracy,
  normalizeRivalKey,
  sanitizePlayerName,
} from '../chess/rivalry';
import type { RivalProfile } from '../chess/types';

interface RivalryScoreboardProps {
  rivals: RivalProfile[];
  friendName: string;
  onSelectFriend: (name: string) => void;
  onSaveFriend: (name: string) => void;
  compact?: boolean;
}

/**
 * Local Head-to-Head Rivalry Scoreboard (IndexedDB-backed).
 * Displays saved friend profiles and head-to-head Wins, Losses, Draws,
 * average accuracy and brilliant moves.
 */
export const RivalryScoreboard: React.FC<RivalryScoreboardProps> = ({
  rivals,
  friendName,
  onSelectFriend,
  onSaveFriend,
}) => {
  const cleanFriend = sanitizePlayerName(friendName, '');
  const matchedRival = findRivalByName(rivals, cleanFriend);
  const canSaveNew = Boolean(cleanFriend && !matchedRival);
  const activeKey = normalizeRivalKey(cleanFriend);

  const avgAcc = matchedRival ? getRivalAverageAccuracy(matchedRival) : 0;

  return (
    <section data-testid="rivalry-scoreboard">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[23px] font-bold leading-[1.15] text-ivory">Your score against friends</h2>
        {matchedRival && (
          <span className="shrink-0 text-[16px] font-semibold tabular-nums text-soft">
            {matchedRival.gamesPlayed === 1 ? '1 game' : `${matchedRival.gamesPlayed} games`}
          </span>
        )}
      </div>

      {rivals.length > 0 && (
        <div className="bleed mt-3.5 flex gap-px overflow-x-auto no-scrollbar" role="group" aria-label="Saved friends">
          {rivals.slice(0, 8).map((rival) => {
            const isSelected = normalizeRivalKey(rival.name) === activeKey;
            return (
              <button
                key={rival.id}
                type="button"
                onClick={() => onSelectFriend(rival.name)}
                aria-pressed={isSelected}
                data-testid={`rival-pick-${rival.id}`}
                className={`grow shrink-0 min-h-[56px] px-4 text-[17px] font-semibold leading-tight whitespace-nowrap cursor-pointer -outline-offset-2 transition-colors duration-150 ${
                  isSelected ? 'lit' : 'bg-tile-2 text-soft hover:bg-raised'
                }`}
              >
                <span className="block">{rival.name}</span>
                {rival.gamesPlayed > 0 && (
                  <span className="block text-[15px] font-normal tabular-nums text-mute">
                    {rival.wins}-{rival.losses}-{rival.draws}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {matchedRival ? (
        <dl data-testid="rivalry-scoreboard-stats" className="mt-4 grid grid-cols-3 gap-x-4 tabular-nums">
          <div className="flex flex-col-reverse">
            <dt className="text-[15px] leading-tight text-mute">Won, lost, drawn</dt>
            <dd className="text-[28px] font-bold leading-none text-ivory whitespace-nowrap">
              {matchedRival.wins}-{matchedRival.losses}-{matchedRival.draws}
            </dd>
          </div>
          <div className="flex flex-col-reverse">
            <dt className="text-[15px] leading-tight text-mute">Accuracy</dt>
            <dd className="text-[28px] font-bold leading-none text-ivory">{matchedRival.gamesPlayed > 0 ? `${avgAcc.toFixed(0)}%` : '0%'}</dd>
          </div>
          <div className="flex flex-col-reverse">
            <dt className="text-[15px] leading-tight text-mute">Brilliant</dt>
            <dd className="text-[28px] font-bold leading-none text-ivory">{matchedRival.brilliantMoves}</dd>
          </div>
        </dl>
      ) : (
        <p className="mt-2 text-[16px] leading-snug text-mute">
          {cleanFriend
            ? `You have not finished a game against ${cleanFriend} yet.`
            : 'Type a friend’s name to keep your score against them on this phone.'}
        </p>
      )}
      {canSaveNew && (
        <button type="button" onClick={() => onSaveFriend(cleanFriend)} data-testid="save-friend-btn" className={`${QUIET_BUTTON} mt-3`}>
          <UserPlus className="w-6 h-6 shrink-0" />
          <span>Save {cleanFriend}</span>
        </button>
      )}
    </section>
  );
};
