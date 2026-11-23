import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Check,
  Copy,
  Flag,
  FlipVertical2,
  History,
  Home,
  Palette,
  RefreshCw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BOT_TIERS } from '../chess/bots';
import type { GameMode, MatchSummary, PlayerProfile, ThemeId } from '../chess/types';
import { THEME_LIST } from '../services/themes';
import { PWAInstallBanner } from './PWAInstallBanner';

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  mode: GameMode;
  matchHistory: MatchSummary[];
  onSelectTheme: (theme: ThemeId) => void;
  onToggleMute: () => void;
  onToggleEvalBar: () => void;
  onToggleAutoFlip: () => void;
  onToggleTrainingMode: () => void;
  onFlipBoard: () => void;
  onNewMatch: () => void;
  onReturnToTitle: () => void;
  onResignAndReview: () => void;
  onOpenHistoryReview: (summary: MatchSummary) => void;
}

export const MenuDrawer: React.FC<MenuDrawerProps> = ({
  open,
  onClose,
  profile,
  mode,
  matchHistory,
  onSelectTheme,
  onToggleMute,
  onToggleEvalBar,
  onToggleAutoFlip,
  onToggleTrainingMode,
  onFlipBoard,
  onNewMatch,
  onReturnToTitle,
  onResignAndReview,
  onOpenHistoryReview,
}) => {
  const [tab, setTab] = useState<'match' | 'themes' | 'history'>('match');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const handleCopyPgn = (m: MatchSummary) => {
    navigator.clipboard?.writeText(m.pgn).catch(() => {});
    setCopiedId(m.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Game Menu, Themes and History"
    >
      <div className="w-full sm:max-w-lg max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#141824] border border-white/10 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/8">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F3EFE6]">
              Arcane Sanctuary
            </h2>
            <p className="text-xs text-[#A9B1C2] font-mono-chess">
              Elo {profile.elo} · {profile.wins}W / {profile.draws}D / {profile.losses}L
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Menu"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#A9B1C2] hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-1 p-2 bg-[#0B0D14] border-b border-white/8">
          {(
            [
              { id: 'match', label: 'Controls', icon: RefreshCw },
              { id: 'themes', label: 'Themes', icon: Palette },
              { id: 'history', label: 'Chronicle', icon: History },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                tab === id
                  ? 'bg-[#1D2335] text-[#E8C967] border border-[#D4AF37]/35'
                  : 'text-[#A9B1C2] hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {tab === 'match' && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onFlipBoard();
                    onClose();
                  }}
                  className="flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#22293D] border border-white/10 text-sm font-medium text-[#F3EFE6] cursor-pointer"
                >
                  <FlipVertical2 className="w-4 h-4 text-[#D4AF37]" />
                  <span>Flip Board</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleMute}
                  className="flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#22293D] border border-white/10 text-sm font-medium text-[#F3EFE6] cursor-pointer"
                >
                  {profile.preferences.muted ? (
                    <VolumeX className="w-4 h-4 text-[#CA3431]" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#96BC4B]" />
                  )}
                  <span>{profile.preferences.muted ? 'Sound Off' : 'Sound On'}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleEvalBar}
                  className="flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#22293D] border border-white/10 text-sm font-medium text-[#F3EFE6] cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4 text-[#5C8BB0]" />
                  <span>Eval Bar: {profile.preferences.showEvalBar ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleTrainingMode}
                  className="flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#22293D] border border-white/10 text-sm font-medium text-[#F3EFE6] cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-[#1BADA6]" />
                  <span>Rewind: {profile.preferences.trainingMode ? 'On' : 'Off'}</span>
                </button>
              </div>

              {mode === 'pass_and_play' && (
                <button
                  type="button"
                  onClick={onToggleAutoFlip}
                  className="w-full flex items-center justify-between min-h-[48px] px-4 rounded-xl bg-[#1A1F2E] border border-white/10 text-sm text-[#F3EFE6] cursor-pointer"
                >
                  <span>Auto-Flip Board (Pass &amp; Play)</span>
                  <span className="font-mono-chess text-xs text-[#D4AF37]">
                    {profile.preferences.autoFlipPassAndPlay ? 'ENABLED' : 'OFF'}
                  </span>
                </button>
              )}

              <div className="pt-2 border-t border-white/8 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    onNewMatch();
                    onClose();
                  }}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Restart Match</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResignAndReview();
                      onClose();
                    }}
                    className="min-h-[46px] px-3 rounded-xl bg-[#CA3431]/15 hover:bg-[#CA3431]/25 border border-[#CA3431]/40 text-[#FFB4B2] font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Flag className="w-4 h-4" />
                    <span>End &amp; Review</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onReturnToTitle();
                      onClose();
                    }}
                    className="min-h-[46px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#232A3D] border border-white/10 text-[#F3EFE6] font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Home className="w-4 h-4 text-[#A9B1C2]" />
                    <span>Bot Academy</span>
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-white/8">
                <PWAInstallBanner />
              </div>
            </>
          )}

          {tab === 'themes' && (
            <div className="space-y-3">
              <p className="text-xs text-[#A9B1C2]">
                Instantly updates both 3D physical lighting/materials and 2D tournament palettes.
              </p>
              {THEME_LIST.map((t) => {
                const active = profile.preferences.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTheme(t.id)}
                    aria-pressed={active}
                    data-testid={`theme-option-${t.id}`}
                    className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1D2436] border-[#D4AF37]/65'
                        : 'bg-[#0F131E] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#F3EFE6]">{t.name}</div>
                      <div className="text-xs text-[#A9B1C2] mt-0.5">{t.subtitle}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {t.swatchColors.map((hex) => (
                        <span
                          key={hex}
                          className="w-5 h-5 rounded-full border border-white/20"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-4">
              {/* Unlocked Bot Academy Badges */}
              <div>
                <h3 className="text-xs font-semibold text-[#A9B1C2] mb-2">
                  Bot Academy Badges ({profile.unlockedBadges.length}/{BOT_TIERS.length})
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {BOT_TIERS.map((b) => {
                    const earned = profile.unlockedBadges.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs ${
                          earned
                            ? 'bg-[#1A2130] border-[#D4AF37]/45 text-[#F3EFE6]'
                            : 'bg-[#0E121B] border-white/6 text-[#606A7E]'
                        }`}
                      >
                        <Award
                          className="w-4 h-4 shrink-0"
                          style={{ color: earned ? b.accentColor : '#4A5264' }}
                        />
                        <div className="min-w-0">
                          <div className="font-medium truncate">{b.badgeName}</div>
                          <div className="text-[10px] font-mono-chess opacity-80">{b.eloLabel}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Saved Match History */}
              <div>
                <h3 className="text-xs font-semibold text-[#A9B1C2] mb-2">
                  Match Chronicle (Offline Storage)
                </h3>
                {matchHistory.length === 0 ? (
                  <p className="text-xs text-[#768096] py-6 text-center bg-[#0E121B] rounded-xl border border-white/6">
                    Completed matches with PGN and accuracy scores will appear here.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {matchHistory.map((m) => (
                      <div
                        key={m.id}
                        className="p-3 rounded-xl bg-[#0F131E] border border-white/8 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs">
                            <span
                              className={`font-semibold ${
                                m.result === 'win'
                                  ? 'text-[#96BC4B]'
                                  : m.result === 'loss'
                                    ? 'text-[#CA3431]'
                                    : 'text-[#F0C15C]'
                              }`}
                            >
                              {m.result === 'win' ? 'Victory' : m.result === 'loss' ? 'Defeat' : 'Draw'}
                            </span>
                            <span className="text-[#F3EFE6] font-medium truncate">
                              vs {m.botName}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-chess text-[#A9B1C2] mt-0.5">
                            Acc {m.playerColor === 'w' ? m.whiteAccuracy : m.blackAccuracy}% · {m.totalPlies} plies · {m.openingName || 'Open Game'}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyPgn(m)}
                            aria-label="Copy match PGN"
                            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg bg-[#1A1F2E] text-[#A9B1C2] hover:text-white cursor-pointer"
                          >
                            {copiedId === m.id ? <Check className="w-4 h-4 text-[#96BC4B]" /> : <Copy className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onOpenHistoryReview(m);
                              onClose();
                            }}
                            className="px-3 min-h-[38px] rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#E8C967] text-xs font-medium hover:bg-[#D4AF37]/25 cursor-pointer"
                          >
                            Review
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
