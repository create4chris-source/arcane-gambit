import React from 'react';
import type { Color } from 'chess.js';
import { Award, Play, RotateCcw, Swords, Users, Microscope } from 'lucide-react';
import { BOT_TIERS } from '../chess/bots';
import type { GameMode, PlayerProfile, SavedGameState } from '../chess/types';
import { ArcaneTitleCrest, WizardAvatar } from './WizardAvatar';
import { PWAInstallBanner } from './PWAInstallBanner';

interface TitleScreenProps {
  profile: PlayerProfile;
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  selectedBotId: string;
  onSelectBot: (id: string) => void;
  playerColor: Color;
  onSelectColor: (c: Color) => void;
  trainingMode: boolean;
  onToggleTrainingMode: (val: boolean) => void;
  savedGame: SavedGameState | null;
  onStartMatch: () => void;
  onResumeMatch: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  profile,
  selectedMode,
  onSelectMode,
  selectedBotId,
  onSelectBot,
  playerColor,
  onSelectColor,
  trainingMode,
  onToggleTrainingMode,
  savedGame,
  onStartMatch,
  onResumeMatch,
}) => {
  const selectedBot = BOT_TIERS.find((b) => b.id === selectedBotId) ?? BOT_TIERS[2];

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#0B0D14]/88 via-[#0B0D14]/76 to-[#0B0D14]/94 p-4 sm:p-6"
      role="main"
    >
      {/* Top Bar: PWA Install & Offline Ready + Player Elo */}
      <div className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <PWAInstallBanner compact />
        <div className="flex items-center gap-3 text-xs text-[#A9B1C2]">
          <span className="font-mono-chess text-[#F3EFE6] font-semibold">
            Rating {profile.elo}
          </span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">
            {profile.unlockedBadges.length}/6 Badges
          </span>
        </div>
      </div>

      {/* Center Editorial Lockup & Setup Panel */}
      <div className="w-full max-w-5xl mx-auto my-auto py-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left / Top: Title Crest & Primary Actions */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left">
          <ArcaneTitleCrest className="w-16 h-16 sm:w-20 sm:h-20 mb-3" />
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-wide text-[#F3EFE6] leading-tight [text-wrap:balance]">
            ARCANE GAMBIT
          </h1>
          <p className="mt-1.5 font-display text-sm sm:text-base tracking-[0.22em] text-[#D4AF37]">
            3D WIZARD&apos;S CHESS
          </p>
          <p className="mt-3 text-sm text-[#A9B1C2] max-w-md leading-relaxed">
            Carved obsidian &amp; ivory Staunton chess with a 6-tier offline grandmaster engine, live move classification, and tactical threat radar.
          </p>

          {/* Primary Actions */}
          <div className="mt-5 w-full max-w-sm flex flex-col gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={onStartMatch}
              className="w-full min-h-[50px] px-6 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {selectedMode === 'bot'
                  ? `Play vs ${selectedBot.title}`
                  : selectedMode === 'pass_and_play'
                    ? 'Start Pass & Play'
                    : 'Open Analysis Board'}
              </span>
            </button>

            {savedGame && (
              <button
                type="button"
                onClick={onResumeMatch}
                data-testid="resume-saved-match"
                className="w-full min-h-[46px] px-5 rounded-xl bg-[#141824] hover:bg-[#1B2133] border border-[#D4AF37]/40 text-[#F3EFE6] font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 text-[#D4AF37]" />
                <span>
                  Resume Match ({Math.ceil(savedGame.moves.length / 2)} moves)
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Right / Bottom: Match Mode & 6-Tier Wizard Academy Selector */}
        <div className="lg:col-span-7 rounded-2xl bg-[#141824]/95 border border-white/10 p-4 sm:p-5 shadow-2xl">
          {/* Mode Segmented Tabs */}
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0B0D14] border border-white/8"
            role="tablist"
            aria-label="Game Mode"
          >
            {(
              [
                { id: 'bot', label: 'Bot Academy', icon: Swords },
                { id: 'pass_and_play', label: 'Pass & Play', icon: Users },
                { id: 'analysis', label: 'Analysis', icon: Microscope },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = selectedMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectMode(id)}
                  className={`flex items-center justify-center gap-1.5 min-h-[42px] px-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1D2335] text-[#E8C967] border border-[#D4AF37]/35'
                      : 'text-[#A9B1C2] hover:text-[#F3EFE6]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Bot Academy 6-Tier Grid */}
          {selectedMode === 'bot' ? (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-xs font-semibold text-[#A9B1C2] tracking-wide">
                  Select Offline Opponent
                </h2>
                <span className="font-mono-chess text-xs text-[#D4AF37]">
                  Tier {selectedBot.tier} · {selectedBot.eloLabel}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BOT_TIERS.map((bot) => {
                  const isSelected = bot.id === selectedBotId;
                  const unlocked = profile.unlockedBadges.includes(bot.id);
                  return (
                    <button
                      key={bot.id}
                      type="button"
                      onClick={() => onSelectBot(bot.id)}
                      aria-pressed={isSelected}
                      className={`flex items-center gap-3 p-2.5 rounded-xl text-left border transition-colors min-h-[60px] cursor-pointer ${
                        isSelected
                          ? 'bg-[#1C2234] border-[#D4AF37]/65'
                          : 'bg-[#0F131E] border-white/8 hover:border-white/20'
                      }`}
                    >
                      <WizardAvatar botId={bot.id} size={42} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-sm font-semibold text-[#F3EFE6] truncate">
                            {bot.title}
                          </span>
                          {unlocked && (
                            <Award
                              className="w-3.5 h-3.5 text-[#D4AF37] shrink-0"
                              aria-label="Defeated badge unlocked"
                            />
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#A9B1C2] mt-0.5">
                          <span className="truncate">{bot.name}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className="font-mono-chess shrink-0"
                            style={{ color: bot.accentColor }}
                          >
                            {bot.eloLabel}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-xs text-[#A9B1C2] leading-relaxed">
                {selectedBot.description}
              </p>

              {/* Side & Training Mode Controls */}
              <div className="mt-3.5 pt-3 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-[#A9B1C2] mr-1">Play as:</span>
                  {(['w', 'b'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => onSelectColor(c)}
                      aria-pressed={playerColor === c}
                      className={`px-3 min-h-[38px] rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        playerColor === c
                          ? 'bg-[#D4AF37]/20 border-[#D4AF37]/60 text-[#F3EFE6]'
                          : 'bg-[#0F131E] border-white/10 text-[#A9B1C2] hover:text-white'
                      }`}
                    >
                      {c === 'w' ? 'White' : 'Black'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleTrainingMode(!trainingMode)}
                  aria-pressed={trainingMode}
                  className={`px-3 min-h-[38px] rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    trainingMode
                      ? 'bg-[#1BADA6]/15 border-[#1BADA6]/50 text-[#7CEAE4]'
                      : 'bg-[#0F131E] border-white/10 text-[#A9B1C2]'
                  }`}
                >
                  {trainingMode ? 'Training: Time-Turner On' : 'Serious: No Rewind'}
                </button>
              </div>
            </div>
          ) : selectedMode === 'pass_and_play' ? (
            <div className="mt-4 space-y-2.5 text-sm text-[#A9B1C2]">
              <h2 className="font-display text-base text-[#F3EFE6]">
                Offline Pass &amp; Play
              </h2>
              <p className="leading-relaxed text-xs sm:text-sm">
                Challenge a friend on one device with zero internet connection. Includes optional automatic board flipping between turns, full FIDE rules, and live move classification.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5 text-sm text-[#A9B1C2]">
              <h2 className="font-display text-base text-[#F3EFE6]">
                Free Analysis Board
              </h2>
              <p className="leading-relaxed text-xs sm:text-sm">
                Explore openings, sacrifices, and endgames freely for both sides. Live evaluation bar, tactical threat radar, and engine best-move arrows update after every move.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom flat control hint */}
      <div className="w-full max-w-5xl mx-auto text-center text-xs text-[#768096] pt-2">
        Tap pieces to move · Drag to orbit 3D camera · Enter to start
      </div>
    </div>
  );
};
