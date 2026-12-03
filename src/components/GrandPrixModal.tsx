import React, { useEffect } from 'react';
import { Crown, Play, RotateCcw, Sparkles, Swords, Trophy, X } from 'lucide-react';
import {
  computeGrandPrixStandings,
  formatGrandPrixPoints,
  getNextPlayerPairing,
  GRAND_PRIX_TOTAL_ROUNDS,
} from '../chess/grandPrix';
import type { GrandPrixState } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { WizardAvatar } from './WizardAvatar';

interface GrandPrixModalProps {
  open: boolean;
  onClose: () => void;
  tournament: GrandPrixState | null;
  trophies: number;
  onPlayRound: (round: number, botId: string, playerColor: 'w' | 'b') => void;
  onStartNewTournament: () => void;
}

function ordinalLabel(rank: number): string {
  if (rank === 1) return '1st';
  if (rank === 2) return '2nd';
  if (rank === 3) return '3rd';
  return `${rank}th`;
}

function shortLabel(name: string, isPlayer: boolean): string {
  if (isPlayer) return name.length > 12 ? `${name.slice(0, 11)}…` : name;
  const parts = name.trim().split(/\s+/);
  if (parts[0] === 'Lord' || parts[0] === 'Archivist') {
    return parts[1] ?? name;
  }
  return parts[0] ?? name;
}

export const GrandPrixModal: React.FC<GrandPrixModalProps> = ({
  open,
  onClose,
  tournament,
  trophies,
  onPlayRound,
  onStartNewTournament,
}) => {
  const presence = useAnimatedPresence(open && Boolean(tournament), 260);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!presence.mounted || !tournament) return null;

  const standings = computeGrandPrixStandings(tournament);
  const nextMatch = getNextPlayerPairing(tournament);
  const playerRow = standings.find((r) => r.participant.isPlayer) ?? standings[0];
  const isCompleted = tournament.status === 'completed';
  const playerWon = isCompleted && tournament.winnerId === 'player';

  const completedRoundsCount = isCompleted
    ? GRAND_PRIX_TOTAL_ROUNDS
    : Math.max(0, tournament.currentRound - 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Arcane Grand Prix Round-Robin Tournament"
      data-testid="grand-prix-modal"
    >
      <button
        type="button"
        aria-label="Close Grand Prix"
        onClick={onClose}
        data-state={presence.shown ? 'open' : 'closed'}
        className="ui-backdrop fixed inset-0 bg-black/75 cursor-pointer"
      />

      <div
        data-state={presence.shown ? 'open' : 'closed'}
        className="ui-sheet relative z-10 w-full sm:max-w-2xl max-h-[92dvh] flex flex-col rounded-t-[24px] sm:rounded-2xl bg-[#101420] border border-[#D4AF37]/30 shadow-[0_24px_60px_rgba(0,0,0,0.85)] overflow-hidden"
      >
        {/* Header */}
        <div className="shrink-0 px-4 sm:px-5 pt-4 pb-3 border-b border-white/[0.08] flex items-center justify-between gap-3 bg-[#141824]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/45 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-[17px] sm:text-[19px] font-bold text-[#F4EFE6] truncate">
                Arcane Grand Prix
              </h2>
              <p className="text-[12px] text-[#9AA3B5] tabular-nums truncate">
                6-Wizard Round-Robin ·{' '}
                {isCompleted
                  ? 'Final Standings'
                  : `Round ${tournament.currentRound} of ${GRAND_PRIX_TOTAL_ROUNDS}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              data-testid="grand-prix-modal-trophies"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0B0D14] ring-1 ring-[#D4AF37]/40 text-[12px] font-bold tabular-nums text-[#F7DF84]"
              title="Permanent Grand Prix Champion Trophies"
            >
              <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{trophies}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Grand Prix"
              className="ui-press w-11 h-11 rounded-xl bg-[#1A2031] hover:bg-[#242C44] text-[#9AA3B5] hover:text-[#F4EFE6] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
          {/* Completion Champion Banner */}
          {isCompleted && (
            <div
              data-testid="grand-prix-final-banner"
              className={`rounded-2xl p-4 border ${
                playerWon
                  ? 'bg-gradient-to-r from-[#261F0E] via-[#1C1810] to-[#141824] border-[#D4AF37]/60'
                  : 'bg-[#141824] border-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    playerWon
                      ? 'bg-[#D4AF37] text-[#0B0D14]'
                      : 'bg-[#1D2335] text-[#D4AF37]'
                  }`}
                >
                  {playerWon ? <Crown className="w-6 h-6" /> : <Trophy className="w-5 h-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-bold text-[#F4EFE6]">
                    {playerWon
                      ? 'Grand Prix Champion — 1st Place!'
                      : `Tournament Complete — Finished ${ordinalLabel(playerRow.rank)}`}
                  </div>
                  <div className="text-[12px] text-[#9AA3B5] mt-0.5">
                    {playerWon
                      ? `Trophy #${Math.max(1, trophies)} awarded · Commemorative Tournament Banner unlocked on Battle Cards.`
                      : `Scored ${formatGrandPrixPoints(playerRow.points)}/5 pts (SB ${playerRow.tiebreak.toFixed(2)}). Claim 1st place to earn the Champion Trophy.`}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Live 6-Wizard Standings Crosstable */}
          <div className="rounded-2xl bg-[#141824] border border-white/[0.08] overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-white/[0.06] flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#D4AF37]">
                Live Crosstable
              </span>
              <span className="text-[11px] text-[#9AA3B5] tabular-nums">
                Win 1 · Draw ½ · Loss 0 · SB Tiebreak
              </span>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table
                data-testid="grand-prix-crosstable"
                className="w-full text-left border-collapse text-[12px] tabular-nums"
              >
                <thead>
                  <tr className="border-b border-white/[0.06] text-[#9AA3B5] bg-[#0E121C]">
                    <th className="py-2 pl-3 pr-1.5 font-semibold w-7">#</th>
                    <th className="py-2 px-1.5 font-semibold">Wizard</th>
                    {standings.map((colRow) => (
                      <th
                        key={colRow.participant.id}
                        className="py-2 px-1 text-center font-semibold w-6 text-[11px]"
                        title={colRow.participant.name}
                      >
                        {colRow.rank}
                      </th>
                    ))}
                    <th className="py-2 px-2 text-right font-semibold text-[#F7DF84]">Pts</th>
                    <th className="py-2 pl-1.5 pr-3 text-right font-semibold">SB</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((row) => {
                    const isMe = row.participant.isPlayer;
                    return (
                      <tr
                        key={row.participant.id}
                        data-player-row={isMe ? 'true' : undefined}
                        className={`border-b border-white/[0.05] last:border-b-0 ${
                          isMe ? 'bg-[#D4AF37]/14' : 'bg-transparent'
                        }`}
                      >
                        <td className="py-2.5 pl-3 pr-1.5 font-bold text-[#9AA3B5]">
                          {row.rank === 1 ? (
                            <span className="text-[#F7DF84]">1</span>
                          ) : (
                            row.rank
                          )}
                        </td>
                        <td className="py-2.5 px-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            {row.participant.botId ? (
                              <WizardAvatar
                                botId={row.participant.botId}
                                size={24}
                                className="shrink-0"
                              />
                            ) : (
                              <span className="w-6 h-6 rounded-full bg-[#D4AF37]/20 ring-1 ring-[#D4AF37]/60 flex items-center justify-center text-[10px] font-bold text-[#F7DF84] shrink-0">
                                ★
                              </span>
                            )}
                            <div className="min-w-0">
                              <div
                                className={`font-semibold truncate max-w-[92px] sm:max-w-[140px] ${
                                  isMe ? 'text-[#F7DF84]' : 'text-[#F4EFE6]'
                                }`}
                              >
                                {shortLabel(row.participant.name, isMe)}
                              </div>
                              <div className="text-[10px] text-[#9AA3B5] leading-none mt-0.5">
                                {row.participant.elo}
                              </div>
                            </div>
                          </div>
                        </td>
                        {standings.map((colRow) => {
                          const cell = row.crosstable[colRow.participant.id] ?? '·';
                          return (
                            <td
                              key={colRow.participant.id}
                              className={`py-2.5 px-1 text-center font-semibold ${
                                cell === '×'
                                  ? 'text-white/20'
                                  : cell === '1'
                                    ? 'text-[#34D399]'
                                    : cell === '½'
                                      ? 'text-[#F7DF84]'
                                      : cell === '0'
                                        ? 'text-[#F87171]'
                                        : 'text-white/25'
                              }`}
                            >
                              {cell}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-2 text-right font-bold text-[#F4EFE6]">
                          {formatGrandPrixPoints(row.points)}
                        </td>
                        <td className="py-2.5 pl-1.5 pr-3 text-right text-[#9AA3B5]">
                          {row.tiebreak.toFixed(1)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Simulated Other Bot Matches from Latest Completed Round */}
          {tournament.lastRoundHighlights.length > 0 && (
            <div
              data-testid="grand-prix-sim-results"
              className="rounded-xl bg-[#141824] border border-white/[0.08] px-3.5 py-3 space-y-1.5"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#9AA3B5]">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Round {completedRoundsCount} Other Boards</span>
              </div>
              <div className="space-y-1">
                {tournament.lastRoundHighlights.map((line, idx) => (
                  <div
                    key={`${idx}-${line}`}
                    className="text-[12px] text-[#E4DFD3] flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]/70 shrink-0" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Next Round Matchup Card */}
          {!isCompleted && nextMatch && (
            <div className="rounded-2xl bg-[#171C2B] border border-[#D4AF37]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="flex items-center gap-3 min-w-0">
                {nextMatch.opponent.botId && (
                  <WizardAvatar
                    botId={nextMatch.opponent.botId}
                    size={48}
                    className="shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#D4AF37]">
                      Round {nextMatch.round} Matchup
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#0B0D14] ring-1 ring-white/10 text-[11px] font-semibold text-[#F4EFE6]">
                      Playing {nextMatch.playerColor === 'w' ? 'White' : 'Black'}
                    </span>
                  </div>
                  <div className="text-[15px] font-bold text-[#F4EFE6] truncate mt-0.5">
                    vs. {nextMatch.opponent.name}
                  </div>
                  <div className="text-[12px] text-[#9AA3B5] tabular-nums">
                    {nextMatch.opponent.title} · ~{nextMatch.opponent.elo} Elo
                  </div>
                </div>
              </div>

              <button
                type="button"
                data-testid="grand-prix-play-round-btn"
                onClick={() =>
                  onPlayRound(
                    nextMatch.round,
                    nextMatch.opponent.botId ?? 'novice',
                    nextMatch.playerColor,
                  )
                }
                className="ui-press shrink-0 min-h-[48px] px-5 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-bold text-[14px] flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(212,175,55,0.25)] cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play Round {nextMatch.round}</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-4 sm:px-5 py-3 border-t border-white/[0.08] bg-[#141824] flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-[12px] text-[#9AA3B5] min-w-0">
            <Swords className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span className="truncate">
              Other bot boards simulate automatically after each round
            </span>
          </div>

          <button
            type="button"
            data-testid="grand-prix-restart-btn"
            onClick={onStartNewTournament}
            className={`ui-press shrink-0 min-h-[44px] px-3.5 rounded-xl font-semibold text-[13px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              isCompleted
                ? 'bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14]'
                : 'bg-[#1A2031] hover:bg-[#242C44] ring-1 ring-white/10 text-[#F4EFE6]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isCompleted ? 'New Grand Prix' : 'Restart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
