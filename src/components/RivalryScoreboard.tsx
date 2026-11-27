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
 * Compact Local Head-to-Head Rivalry Scoreboard (IndexedDB-backed).
 * Displays saved friend profiles and head-to-head Wins, Losses, Draws,
 * Average Accuracy %, and Total Brilliant Moves with strict tabular alignment.
 */
export const RivalryScoreboard: React.FC<RivalryScoreboardProps> = ({
  rivals,
  friendName,
  onSelectFriend,
  onSaveFriend,
  compact = false,
}) => {
  const cleanFriend = sanitizePlayerName(friendName, '');
  const matchedRival = findRivalByName(rivals, cleanFriend);
  const canSaveNew = Boolean(cleanFriend && !matchedRival);
  const activeKey = normalizeRivalKey(cleanFriend);

  const avgAcc = matchedRival ? getRivalAverageAccuracy(matchedRival) : 0;

  return (
    <div
      data-testid="rivalry-scoreboard"
      className="pt-2.5 border-t border-white/8 space-y-2.5"
    >
      {/* Saved Friends Quick Row + Save Friend Action */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#A9B1C2] whitespace-nowrap">
          Rivalry Scoreboard
        </span>

        {canSaveNew ? (
          <button
            type="button"
            onClick={() => onSaveFriend(cleanFriend)}
            data-testid="save-friend-btn"
            className="ui-press min-h-[36px] px-2.5 rounded-lg bg-[#1D2438] hover:bg-[#252E47] text-[#E8C967] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5 shrink-0" />
            <span>Save {cleanFriend}</span>
          </button>
        ) : matchedRival ? (
          <span className="text-[11px] font-mono-chess tabular-nums text-[#768096] whitespace-nowrap">
            {matchedRival.gamesPlayed}{' '}
            {matchedRival.gamesPlayed === 1 ? 'Match' : 'Matches'}
          </span>
        ) : null}
      </div>

      {/* Saved Friend Selector Buttons (Interactive controls) */}
      {rivals.length > 0 && (
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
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
                className={`ui-press min-h-[36px] px-2.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#D4AF37]/20 text-[#F6D365] shadow-[0_0_0_1px_rgba(212,175,55,0.5)]'
                    : 'bg-[#0B0D14]/75 text-[#A9B1C2] hover:text-[#F3EFE6] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]'
                }`}
              >
                <span>{rival.name}</span>
                {rival.gamesPlayed > 0 && (
                  <span className="ml-1.5 font-mono-chess tabular-nums text-[10px] opacity-80">
                    {rival.wins}-{rival.losses}-{rival.draws}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Head-to-Head Metrics Row (Tabular Numerals, Unboxed Hairline Layout) */}
      {matchedRival ? (
        <div
          data-testid="rivalry-scoreboard-stats"
          className={`grid grid-cols-3 gap-2 pt-2 border-t border-white/6 ${
            compact ? 'text-[11px]' : 'text-xs'
          }`}
        >
          <div>
            <div className="text-[10px] text-[#768096]">Record (W-L-D)</div>
            <div className="mt-0.5 font-mono-chess tabular-nums font-semibold text-[#F3EFE6] whitespace-nowrap">
              <span className="text-[#96BC4B]">{matchedRival.wins}W</span>
              <span className="text-white/25 mx-1">/</span>
              <span className="text-[#CA3431]">{matchedRival.losses}L</span>
              <span className="text-white/25 mx-1">/</span>
              <span className="text-[#F0C15C]">{matchedRival.draws}D</span>
            </div>
          </div>

          <div>
            <div className="text-[10px] text-[#768096]">Avg Accuracy</div>
            <div className="mt-0.5 font-mono-chess tabular-nums font-semibold text-[#F3EFE6] whitespace-nowrap">
              {matchedRival.gamesPlayed > 0 ? `${avgAcc.toFixed(1)}%` : '—'}
            </div>
          </div>

          <div>
            <div className="text-[10px] text-[#768096]">Brilliant Moves</div>
            <div className="mt-0.5 font-mono-chess tabular-nums font-semibold text-[#1BADA6] whitespace-nowrap">
              {matchedRival.brilliantMoves} <span className="text-[10px] opacity-85">!!</span>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-[#768096] leading-snug">
          {cleanFriend
            ? `No matches played vs ${cleanFriend} yet. Save their profile or finish a match to track head-to-head accuracy and brilliant moves.`
            : 'Enter a friend’s name to save their profile locally and track your head-to-head rivalry.'}
        </p>
      )}
    </div>
  );
};
