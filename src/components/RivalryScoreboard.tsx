import React from 'react';
import { UserPlus } from 'lucide-react';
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
 * Average Accuracy %, and Total Brilliant Moves with tabular Inter figures.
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
    <div
      data-testid="rivalry-scoreboard"
      className="pt-3.5 border-t border-white/[0.08] space-y-3"
    >
      {/* Header + Save Friend Action */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <span className="text-[13px] font-semibold text-[#F4EFE6] truncate">
          Your score against friends
        </span>

        {canSaveNew ? (
          <button
            type="button"
            onClick={() => onSaveFriend(cleanFriend)}
            data-testid="save-friend-btn"
            className="ui-press min-h-[44px] px-3 rounded-xl bg-[#1B2133] hover:bg-[#232B42] ring-1 ring-[#D4AF37]/40 text-[#D4AF37] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>Save {cleanFriend}</span>
          </button>
        ) : matchedRival ? (
          <span className="text-[13px] tabular-nums text-[#9AA3B5] whitespace-nowrap shrink-0">
            {matchedRival.gamesPlayed}{' '}
            {matchedRival.gamesPlayed === 1 ? 'Match' : 'Matches'}
          </span>
        ) : null}
      </div>

      {/* Saved Friend Selector Buttons */}
      {rivals.length > 0 && (
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
          role="group"
          aria-label="Saved Friends"
        >
          {rivals.slice(0, 8).map((rival) => {
            const isSelected = normalizeRivalKey(rival.name) === activeKey;
            return (
              <button
                key={rival.id}
                type="button"
                onClick={() => onSelectFriend(rival.name)}
                aria-pressed={isSelected}
                data-testid={`rival-pick-${rival.id}`}
                className={`ui-press min-h-[44px] px-3 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#1B2133] text-[#F4EFE6] ring-1 ring-[#D4AF37]/50'
                    : 'bg-[#0B0D14] text-[#9AA3B5] hover:text-[#F4EFE6] ring-1 ring-white/[0.08]'
                }`}
              >
                <span>{rival.name}</span>
                {rival.gamesPlayed > 0 && (
                  <span className="ml-1.5 tabular-nums text-[12px] text-[#9AA3B5]">
                    {rival.wins}-{rival.losses}-{rival.draws}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Head-to-Head Metrics Row or Balanced 16px-padded Empty State Card */}
      {matchedRival ? (
        <div
          data-testid="rivalry-scoreboard-stats"
          className="grid grid-cols-3 gap-2.5 rounded-xl bg-[#0B0D14]/80 ring-1 ring-white/[0.08] p-3.5"
        >
          <div className="min-w-0">
            <div className="text-[12px] text-[#9AA3B5]">Record</div>
            <div className="mt-1 tabular-nums text-[14px] font-semibold text-[#F4EFE6] whitespace-nowrap">
              <span className="text-[#34D399]">{matchedRival.wins}W</span>
              <span className="text-white/25 mx-1">/</span>
              <span className="text-[#F87171]">{matchedRival.losses}L</span>
              <span className="text-white/25 mx-1">/</span>
              <span className="text-[#D4AF37]">{matchedRival.draws}D</span>
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-[12px] text-[#9AA3B5]">Avg Accuracy</div>
            <div className="mt-1 tabular-nums text-[14px] font-semibold text-[#F4EFE6] whitespace-nowrap">
              {matchedRival.gamesPlayed > 0 ? `${avgAcc.toFixed(1)}%` : '—'}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-[12px] text-[#9AA3B5]">Brilliant</div>
            <div className="mt-1 tabular-nums text-[14px] font-semibold text-[#D4AF37] whitespace-nowrap">
              {matchedRival.brilliantMoves} !!
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#0B0D14]/75 ring-1 ring-white/[0.08] p-4">
          <p className="text-[13px] text-[#9AA3B5] leading-relaxed">
            {cleanFriend
              ? `No matches played against ${cleanFriend} yet. Save their profile or finish a game to track head-to-head accuracy and brilliant moves.`
              : 'Enter a friend’s name to save their profile locally and track your head-to-head rivalry.'}
          </p>
        </div>
      )}
    </div>
  );
};
