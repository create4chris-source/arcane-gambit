import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { Color } from 'chess.js';
import {
  Award,
  Castle,
  CheckCircle2,
  Crown,
  Download,
  Flame,
  GraduationCap,
  History,
  Library,
  Lock,
  MessageCircle,
  Microscope,
  Play,
  Radar,
  RotateCcw,
  Share,
  Smartphone,
  Sparkles,
  Swords,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { BOT_TIERS, getBotById } from '../chess/bots';
import { getTotalDojoStars, MAX_DOJO_STARS } from '../chess/dojo';
import { CURATED_PUZZLES, getPuzzleDifficulty, getPuzzlePlayerColor } from '../chess/puzzles';
import {
  ARCHMAGE_PROFILE_BORDER_ID,
  CAMPAIGN_COMPLETION_BADGE_ID,
  getPieceFinish,
  getTowerFloor,
  TOWER_FLOORS,
} from '../chess/tower';
import type { GameMode, PlayerProfile, SavedGameState, TacticalPuzzle } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { RivalryScoreboard } from './RivalryScoreboard';
import { ArcaneTitleCrest, WizardAvatar } from './WizardAvatar';

interface TitleScreenProps {
  profile: PlayerProfile;
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  selectedBotId: string;
  onSelectBot: (id: string) => void;
  selectedTowerFloor: number;
  onSelectTowerFloor: (floor: number) => void;
  towerTrialEnabled: boolean;
  onToggleTowerTrial: (val: boolean) => void;
  playerColor: Color;
  onSelectColor: (c: Color) => void;
  playerName: string;
  onChangePlayerName: (name: string) => void;
  friendName: string;
  onChangeFriendName: (name: string) => void;
  onSaveFriend: (name: string) => void;
  trainingMode: boolean;
  onToggleTrainingMode: (val: boolean) => void;
  savedGame: SavedGameState | null;
  onStartMatch: () => void;
  onStartTowerFloor: () => void;
  onStartWhatsAppRivalry: () => void;
  onResumeMatch: () => void;
  dailyPuzzle: TacticalPuzzle;
  dailySolvedToday: boolean;
  activeStreak: number;
  onStartDailyPuzzle: () => void;
  onStartPracticePuzzle: () => void;
  onOpenEndgameDojo: () => void;
  onOpenDnaDrawer: () => void;
}

const MODE_ORDER: GameMode[] = ['bot', 'tower', 'whatsapp_rivalry', 'pass_and_play', 'analysis'];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  profile,
  selectedMode,
  onSelectMode,
  selectedBotId,
  onSelectBot,
  selectedTowerFloor,
  onSelectTowerFloor,
  towerTrialEnabled,
  onToggleTowerTrial,
  playerColor,
  onSelectColor,
  playerName,
  onChangePlayerName,
  friendName,
  onChangeFriendName,
  onSaveFriend,
  trainingMode,
  onToggleTrainingMode,
  savedGame,
  onStartMatch,
  onStartTowerFloor,
  onStartWhatsAppRivalry,
  onResumeMatch,
  dailyPuzzle,
  dailySolvedToday,
  activeStreak,
  onStartDailyPuzzle,
  onStartPracticePuzzle,
  onOpenEndgameDojo,
  onOpenDnaDrawer,
}) => {
  const totalDojoStars = getTotalDojoStars(profile.dojoProgress);
  const { isInstallable, isInstalled, isIOS, offlineReady, isOnline, install } = usePWAInstall();
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const installGuide = useAnimatedPresence(showInstallGuide, 190);

  const selectedBot = BOT_TIERS.find((b) => b.id === selectedBotId) ?? BOT_TIERS[2];
  const activeTowerFloorSpec = getTowerFloor(selectedTowerFloor);
  const activeTowerBot = getBotById(activeTowerFloorSpec.botId);
  const activeTowerReward = getPieceFinish(activeTowerFloorSpec.rewardFinishId);
  const towerProgress = profile.towerProgress;
  const collectedFinishCount = Math.max(0, towerProgress.unlockedFinishes.length - 1);
  const hasArchmageBorder = profile.profileBorder === ARCHMAGE_PROFILE_BORDER_ID;
  const hasCampaignBadge = profile.unlockedBadges.includes(CAMPAIGN_COMPLETION_BADGE_ID);
  const botBadgeCount = BOT_TIERS.filter((b) => profile.unlockedBadges.includes(b.id)).length;

  const dailySide = getPuzzlePlayerColor(dailyPuzzle) === 'w' ? 'White' : 'Black';
  const dailyDifficulty = getPuzzleDifficulty(dailyPuzzle.rating);
  const solvedCount = profile.puzzleStats.solvedIds.length;
  const activeModeIdx = Math.max(0, MODE_ORDER.indexOf(selectedMode));
  const activeColorIdx = playerColor === 'w' ? 0 : 1;

  // Mobile snap-carousel refs & center tracking
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollRafRef = useRef<number>(0);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const programmaticTimerRef = useRef<number>(0);

  // Center initial selected bot card on mount / mode switch to 'bot'
  useEffect(() => {
    if (selectedMode !== 'bot') return;
    const idx = BOT_TIERS.findIndex((b) => b.id === selectedBotId);
    const el = cardRefs.current[idx];
    const container = carouselRef.current;
    if (!el || !container) return;
    const targetLeft = el.offsetLeft - (container.clientWidth - el.clientWidth) / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'auto' });
  }, [selectedMode]);

  const handleCarouselScroll = useCallback(() => {
    if (isProgrammaticScrollRef.current) return;
    cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = requestAnimationFrame(() => {
      const container = carouselRef.current;
      if (!container) return;
      const center = container.scrollLeft + container.clientWidth / 2;
      let closestIdx = 0;
      let minDist = Infinity;
      for (let i = 0; i < cardRefs.current.length; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;
        const cardCenter = card.offsetLeft + card.clientWidth / 2;
        const dist = Math.abs(cardCenter - center);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = i;
        }
      }
      const nextBot = BOT_TIERS[closestIdx];
      if (nextBot && nextBot.id !== selectedBotId) {
        onSelectBot(nextBot.id);
      }
    });
  }, [selectedBotId, onSelectBot]);

  const handleTapCarouselBot = useCallback(
    (botId: string, index: number) => {
      onSelectBot(botId);
      const card = cardRefs.current[index];
      const container = carouselRef.current;
      if (!card || !container) return;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      isProgrammaticScrollRef.current = true;
      window.clearTimeout(programmaticTimerRef.current);
      const targetLeft = card.offsetLeft - (container.clientWidth - card.clientWidth) / 2;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
      programmaticTimerRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, reducedMotion ? 40 : 340);
    },
    [onSelectBot],
  );

  useEffect(() => {
    return () => {
      cancelAnimationFrame(scrollRafRef.current);
      window.clearTimeout(programmaticTimerRef.current);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowInstallGuide(true);
    }
  };

  const cleanFriendLabel = friendName.trim();
  const primaryCtaLabel =
    selectedMode === 'tower'
      ? activeTowerFloorSpec.trial && towerTrialEnabled
        ? `Begin Floor ${activeTowerFloorSpec.floor} Trial`
        : `Ascend Floor ${activeTowerFloorSpec.floor} · ${activeTowerBot.title}`
      : selectedMode === 'whatsapp_rivalry'
        ? cleanFriendLabel
          ? `Challenge ${cleanFriendLabel} via Link`
          : 'Challenge Friend via Link'
        : selectedMode === 'bot'
          ? `Play vs ${selectedBot.title}`
          : selectedMode === 'pass_and_play'
            ? 'Start Pass & Play'
            : 'Open Analysis Board';

  const handlePrimaryCta = () => {
    if (selectedMode === 'tower') {
      onStartTowerFloor();
    } else if (selectedMode === 'whatsapp_rivalry') {
      onStartWhatsAppRivalry();
    } else {
      onStartMatch();
    }
  };

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between overflow-x-hidden overflow-y-hidden pointer-events-none"
      role="main"
    >
      {/* Subtle Top & Bottom Atmospheric Scrims — keeps the top 35-40% live 3D Cathedral board crystal clear */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-[#0B0D14]/65 via-transparent via-38% to-[#0B0D14]/92 lg:bg-gradient-to-r lg:from-[#0B0D14]/78 lg:via-[#0B0D14]/35 lg:to-[#0B0D14]/82"
      />

      {/* ===================================================================== */}
      {/* ULTRA-MINIMAL TOP STATUS BAR (with env(safe-area-inset-top) padding) */}
      {/* ===================================================================== */}
      <header className="pointer-events-auto shrink-0 w-full max-w-6xl mx-auto px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenDnaDrawer}
          aria-label="Open Wizard's DNA Player Profile"
          data-testid="lobby-status-pill"
          data-profile-border={profile.profileBorder}
          className={`ui-press inline-flex items-center gap-2.5 min-h-[44px] px-3.5 rounded-full text-xs text-[#D6DBE6] cursor-pointer hover:brightness-110 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C967] ${
            hasArchmageBorder
              ? 'bg-gradient-to-r from-[#1E1738]/92 via-[#15182A]/92 to-[#271C0B]/92 backdrop-blur-md border border-[#F6D365]/75 shadow-[0_0_0_1px_rgba(246,211,101,0.38),0_0_22px_rgba(167,139,250,0.28),0_8px_24px_rgba(0,0,0,0.5)]'
              : 'lobby-glass-pill'
          }`}
        >
          {hasArchmageBorder && (
            <>
              <span className="inline-flex items-center gap-1 font-display font-bold tracking-wider text-[10px] uppercase text-[#F6D365] whitespace-nowrap">
                <Crown className="w-3.5 h-3.5 text-[#F6D365] shrink-0" />
                <span>Archmage</span>
              </span>
              <span className="text-[#F6D365]/35" aria-hidden="true">
                |
              </span>
            </>
          )}
          <span className="inline-flex items-center gap-1.5 font-mono-chess tabular-nums font-semibold text-[#F3EFE6] whitespace-nowrap">
            <Radar className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
            <span>{profile.elo} ELO</span>
          </span>
          <span className="text-white/20" aria-hidden="true">
            |
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            {!isOnline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-[#F0C15C] shrink-0" />
                <span className="text-[#F0C15C] font-medium">Offline</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#96BC4B] shrink-0" />
                <span className="text-[#A9B1C2]">
                  {offlineReady ? 'Offline Ready' : 'Local Engine'}
                </span>
              </>
            )}
          </span>
          {activeStreak > 0 && (
            <>
              <span className="hidden sm:inline text-white/20" aria-hidden="true">
                |
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 font-mono-chess tabular-nums text-[#E8C967] whitespace-nowrap">
                <Flame className="w-3.5 h-3.5 text-[#D4AF37]" />
                {activeStreak}d
              </span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex lobby-glass-pill items-center gap-1.5 min-h-[40px] px-3.5 rounded-full text-xs text-[#A9B1C2]">
            {hasCampaignBadge ? (
              <Crown className="w-3.5 h-3.5 text-[#F6D365]" aria-label="Campaign Completion Badge" />
            ) : (
              <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
            )}
            <span className="font-mono-chess tabular-nums text-[#F3EFE6]">
              {botBadgeCount}/{BOT_TIERS.length}
            </span>
            <span>Badges</span>
          </div>

          {!isInstalled && (
            <button
              type="button"
              onClick={handleInstallClick}
              aria-label={isIOS ? 'Add to Home Screen' : 'Install to Phone'}
              className="ui-press lobby-glass-pill min-h-[48px] min-w-[48px] px-3.5 rounded-full text-[#E8C967] hover:text-[#F3EFE6] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {isIOS ? (
                <Smartphone className="w-4 h-4 shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span className="hidden sm:inline">
                {isIOS ? 'Add to Home' : 'Install App'}
              </span>
            </button>
          )}
        </div>
      </header>

      {/* ===================================================================== */}
      {/* MOBILE FLAGSHIP LOBBY (< lg): Open 35-40% 3D Stage + Frosted Sheet    */}
      {/* ===================================================================== */}
      <div className="lg:hidden flex-1 min-h-0 flex flex-col justify-end overflow-x-hidden">
        {/* Open 3D Cathedral Showcase Window (top ~35-40% of viewport left unobstructed!) */}
        <div className="flex-1 min-h-[30dvh] flex flex-col items-center justify-end pb-3 px-4 text-center pointer-events-none">
          <div className="flex items-center gap-2.5 drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)]">
            <ArcaneTitleCrest className="w-9 h-9 shrink-0" />
            <div className="text-left">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#F3EFE6] leading-none">
                ARCANE GAMBIT
              </h1>
              <p className="mt-0.5 font-display text-[10px] sm:text-xs tracking-[0.22em] text-[#D4AF37]">
                3D WIZARD&apos;S CHESS
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Frosted-Glass Lobby Deck (with Thumb-Zone CTA + Safe Area Padding) */}
        <section
          aria-label="Match Lobby"
          className="pointer-events-auto lobby-glass-panel w-full rounded-t-[28px] pt-3.5 px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] flex flex-col gap-3 max-h-[64dvh] overflow-y-auto no-scrollbar"
        >
          {/* Mode Segmented Control with GPU Sliding Pill Indicator */}
          <div className="p-1 rounded-2xl bg-[#0B0D14]/70" role="tablist" aria-label="Game Mode">
            <div className="relative grid grid-cols-5">
              <span
                aria-hidden="true"
                data-testid="mobile-mode-pill"
                className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/5 rounded-xl bg-[#1D2438] shadow-[0_0_0_1px_rgba(212,175,55,0.35)]"
                style={{ transform: `translate3d(${activeModeIdx * 100}%, 0, 0)` }}
              />
              {(
                [
                  { id: 'bot', label: 'Bots', icon: Swords },
                  { id: 'tower', label: 'Tower', icon: Castle },
                  { id: 'whatsapp_rivalry', label: 'Rivals', icon: MessageCircle },
                  { id: 'pass_and_play', label: 'Pass', icon: Users },
                  { id: 'analysis', label: 'Board', icon: Microscope },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = selectedMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`mobile-mode-tab-${id}`}
                    onClick={() => onSelectMode(id)}
                    className={`ui-press relative z-10 flex items-center justify-center gap-1 min-h-[48px] px-1 rounded-xl text-[10px] sm:text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-[#E8C967]' : 'text-[#A9B1C2] hover:text-[#F3EFE6]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode Body */}
          {selectedMode === 'bot' ? (
            <div className="-mx-4">
              <div
                ref={carouselRef}
                onScroll={handleCarouselScroll}
                data-testid="bot-carousel"
                className="flex items-stretch gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar px-[11vw] py-1"
              >
                {BOT_TIERS.map((bot, idx) => {
                  const isActive = bot.id === selectedBotId;
                  const unlocked = profile.unlockedBadges.includes(bot.id);
                  return (
                    <button
                      key={bot.id}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => handleTapCarouselBot(bot.id, idx)}
                      aria-pressed={isActive}
                      data-testid={`bot-card-${bot.id}`}
                      style={
                        {
                          '--card-scale': isActive ? 1 : 0.94,
                        } as React.CSSProperties
                      }
                      className={`ui-carousel-card snap-center shrink-0 w-[76vw] max-w-[300px] rounded-2xl p-3.5 text-left cursor-pointer ${
                        isActive
                          ? 'lobby-card-depth-active opacity-100'
                          : 'lobby-card-depth opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <WizardAvatar botId={bot.id} size={46} className="shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-[#F3EFE6] truncate">
                              {bot.title}
                            </span>
                            {unlocked && (
                              <Award
                                className="w-4 h-4 text-[#D4AF37] shrink-0"
                                aria-label="Defeated badge unlocked"
                              />
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            <span
                              className="inline-flex items-center px-2 py-0.5 rounded-full font-mono-chess text-[11px] font-semibold bg-[#0B0D14]/85 tracking-tight whitespace-nowrap"
                              style={{ color: bot.accentColor }}
                            >
                              {bot.eloLabel.toUpperCase()}
                            </span>
                            <span className="text-[11px] text-[#768096] truncate">
                              {bot.name}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="mt-2.5 text-xs text-[#A9B1C2] truncate">
                        {bot.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* GPU-Only Scroll Position Dots (transform: scaleX — zero width animation) */}
              <div className="mt-2 flex items-center justify-center gap-1" aria-hidden="true">
                {BOT_TIERS.map((bot) => {
                  const isActive = bot.id === selectedBotId;
                  return (
                    <span
                      key={bot.id}
                      className={`ui-segmented-pill h-1.5 w-4 rounded-full origin-center ${
                        isActive ? 'bg-[#D4AF37] opacity-100' : 'bg-white/30 opacity-45'
                      }`}
                      style={{
                        transform: isActive ? 'scaleX(1)' : 'scaleX(0.375)',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          ) : selectedMode === 'tower' ? (
            <div className="space-y-2.5" data-testid="mobile-tower-panel">
              <div className="flex items-center justify-between text-[11px] px-0.5">
                <span className="font-display font-semibold text-[#E8C967] tracking-wide">
                  WIZARD&apos;S TOWER
                </span>
                <span className="font-mono-chess tabular-nums text-[#A9B1C2]">
                  Floor {towerProgress.highestUnlockedFloor}/6 · {collectedFinishCount}/6 Finishes
                </span>
              </div>

              {/* 6-Floor Horizontal Climb Strip */}
              <div className="grid grid-cols-3 gap-1.5">
                {TOWER_FLOORS.map((fl) => {
                  const unlocked = fl.floor <= towerProgress.highestUnlockedFloor;
                  const cleared = towerProgress.clearedFloors.includes(fl.floor);
                  const trialCleared = towerProgress.trialClearedFloors.includes(fl.floor);
                  const isSelected = fl.floor === selectedTowerFloor;
                  const flBot = getBotById(fl.botId);
                  const reward = getPieceFinish(fl.rewardFinishId);

                  return (
                    <button
                      key={fl.floor}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onSelectTowerFloor(fl.floor)}
                      aria-pressed={isSelected}
                      data-testid={`tower-floor-btn-${fl.floor}`}
                      className={`ui-press rounded-xl p-2 text-left min-h-[72px] flex flex-col justify-between ${
                        !unlocked
                          ? 'bg-[#0B0D14]/65 opacity-45 cursor-not-allowed shadow-[0_0_0_1px_rgba(255,255,255,0.05)]'
                          : isSelected
                            ? 'lobby-card-depth-active cursor-pointer'
                            : 'lobby-card-depth cursor-pointer opacity-85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-chess tabular-nums text-[10px] font-bold text-[#D4AF37]">
                          F{fl.floor}
                        </span>
                        {!unlocked ? (
                          <Lock className="w-3 h-3 text-[#768096]" />
                        ) : trialCleared ? (
                          <Crown className="w-3.5 h-3.5 text-[#F6D365]" aria-label="Trial Cleared" />
                        ) : cleared ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#96BC4B]" aria-label="Floor Cleared" />
                        ) : (
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                            style={{ background: reward.swatchGradient }}
                          />
                        )}
                      </div>
                      <div className="mt-1 min-w-0">
                        <div className="font-display text-[11px] font-bold text-[#F3EFE6] truncate">
                          {flBot.title}
                        </div>
                        <div className="text-[10px] text-[#8D96AA] truncate">
                          {reward.name}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Floor Reward + Optional Floor 2-6 Trial Toggle */}
              <div className="lobby-card-depth rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <WizardAvatar botId={activeTowerBot.id} size={38} className="shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-display font-bold text-[#F3EFE6] truncate">
                        Floor {activeTowerFloorSpec.floor}: {activeTowerFloorSpec.realmTitle}
                      </div>
                      <div className="text-[11px] text-[#A9B1C2] truncate">
                        Unlocks <span className="text-[#E8C967] font-medium">{activeTowerReward.name}</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className="w-6 h-6 rounded-full border border-white/25 shrink-0"
                    style={{ background: activeTowerReward.swatchGradient }}
                    aria-hidden="true"
                  />
                </div>

                {activeTowerFloorSpec.trial && (
                  <button
                    type="button"
                    onClick={() => onToggleTowerTrial(!towerTrialEnabled)}
                    aria-pressed={towerTrialEnabled}
                    data-testid="mobile-tower-trial-toggle"
                    className={`ui-press w-full min-h-[44px] px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 cursor-pointer ${
                      towerTrialEnabled
                        ? 'bg-[#D4AF37]/16 shadow-[0_0_0_1px_rgba(212,175,55,0.52)]'
                        : 'bg-[#0B0D14]/75 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold flex items-center gap-1.5">
                        <span style={{ color: activeTowerFloorSpec.trial.accentColor }}>
                          Tower Trial: {activeTowerFloorSpec.trial.name}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#A9B1C2] truncate">
                        {activeTowerFloorSpec.trial.description}
                      </div>
                    </div>
                    <span
                      className={`font-mono-chess text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                        towerTrialEnabled
                          ? 'bg-[#D4AF37] text-[#0B0D14]'
                          : 'bg-white/8 text-[#A9B1C2]'
                      }`}
                    >
                      {towerTrialEnabled ? 'ON' : 'OFF'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          ) : selectedMode === 'whatsapp_rivalry' ? (
            <div className="lobby-card-depth rounded-2xl p-3.5 text-left space-y-3" data-testid="mobile-whatsapp-panel">
              <div>
                <div className="font-display text-sm font-bold text-[#F3EFE6]">
                  WhatsApp Rivalry · Async Turn Links
                </div>
                <p className="mt-0.5 text-[11px] text-[#A9B1C2] leading-snug">
                  Zero server required. Play Move 1 and send the encoded link on WhatsApp — your friend opens it to watch your move replay and reply.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[10px] font-medium text-[#A9B1C2]">Your Name</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={playerName}
                    onChange={(e) => onChangePlayerName(e.target.value)}
                    placeholder="Your name"
                    data-testid="mobile-player-name-input"
                    className="mt-1 w-full min-h-[40px] px-2.5 rounded-xl bg-[#0B0D14]/90 shadow-[0_0_0_1px_rgba(255,255,255,0.1)] focus:shadow-[0_0_0_1px_rgba(212,175,55,0.65)] outline-none text-xs text-[#F3EFE6] placeholder:text-[#606A7E]"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-medium text-[#A9B1C2]">Friend&apos;s Name</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={friendName}
                    onChange={(e) => onChangeFriendName(e.target.value)}
                    placeholder="e.g. Sam"
                    data-testid="mobile-friend-name-input"
                    className="mt-1 w-full min-h-[40px] px-2.5 rounded-xl bg-[#0B0D14]/90 shadow-[0_0_0_1px_rgba(255,255,255,0.1)] focus:shadow-[0_0_0_1px_rgba(212,175,55,0.65)] outline-none text-xs text-[#F3EFE6] placeholder:text-[#606A7E]"
                  />
                </label>
              </div>

              {/* Pick White or Black */}
              <div
                className="p-1 rounded-xl bg-[#0B0D14]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.07)]"
                role="group"
                aria-label="Choose Your Side for WhatsApp Rivalry"
              >
                <div className="relative grid grid-cols-2">
                  <span
                    aria-hidden="true"
                    className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-lg bg-[#D4AF37]/22 shadow-[0_0_0_1px_rgba(212,175,55,0.5)]"
                    style={{ transform: `translate3d(${activeColorIdx * 100}%, 0, 0)` }}
                  />
                  {(['w', 'b'] as const).map((c) => {
                    const active = playerColor === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => onSelectColor(c)}
                        aria-pressed={active}
                        className={`ui-press relative z-10 min-h-[40px] px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          active ? 'text-[#F3EFE6]' : 'text-[#A9B1C2] hover:text-[#F3EFE6]'
                        }`}
                      >
                        <span aria-hidden="true">{c === 'w' ? '♔' : '♚'}</span>
                        <span>{c === 'w' ? 'White (Move 1)' : 'Black (Invite)'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <RivalryScoreboard
                rivals={profile.rivals}
                friendName={friendName}
                onSelectFriend={onChangeFriendName}
                onSaveFriend={onSaveFriend}
                compact
              />
            </div>
          ) : selectedMode === 'pass_and_play' ? (
            <div className="lobby-card-depth rounded-2xl p-3.5 text-left space-y-3" data-testid="mobile-pass-panel">
              <div>
                <div className="font-display text-sm font-bold text-[#F3EFE6]">
                  Offline Pass &amp; Play
                </div>
                <p className="mt-0.5 text-[11px] text-[#A9B1C2] leading-snug">
                  Two players on one device with automatic board flip, full FIDE rules, and local Rivalry tracking.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[10px] font-medium text-[#A9B1C2]">White (You)</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={playerName}
                    onChange={(e) => onChangePlayerName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1 w-full min-h-[40px] px-2.5 rounded-xl bg-[#0B0D14]/90 shadow-[0_0_0_1px_rgba(255,255,255,0.1)] focus:shadow-[0_0_0_1px_rgba(212,175,55,0.65)] outline-none text-xs text-[#F3EFE6] placeholder:text-[#606A7E]"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-medium text-[#A9B1C2]">Black (Friend)</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={friendName}
                    onChange={(e) => onChangeFriendName(e.target.value)}
                    placeholder="Friend's name"
                    className="mt-1 w-full min-h-[40px] px-2.5 rounded-xl bg-[#0B0D14]/90 shadow-[0_0_0_1px_rgba(255,255,255,0.1)] focus:shadow-[0_0_0_1px_rgba(212,175,55,0.65)] outline-none text-xs text-[#F3EFE6] placeholder:text-[#606A7E]"
                  />
                </label>
              </div>

              <RivalryScoreboard
                rivals={profile.rivals}
                friendName={friendName}
                onSelectFriend={onChangeFriendName}
                onSaveFriend={onSaveFriend}
                compact
              />
            </div>
          ) : (
            <div className="lobby-card-depth rounded-2xl p-3.5 text-left">
              <div className="font-display text-sm font-bold text-[#F3EFE6]">
                Free Analysis Board
              </div>
              <p className="mt-1 text-xs text-[#A9B1C2] leading-relaxed">
                Explore openings and tactics freely for both sides with live centipawn evaluation, best-move arrows, and Threat Radar.
              </p>
            </div>
          )}

          {/* Compact Daily Puzzle & Practice Row (keeps Daily Puzzle 1 tap away) */}
          <div
            data-testid="daily-puzzle-card"
            className="lobby-card-depth rounded-2xl p-3 flex items-center justify-between gap-2.5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] font-display font-semibold tracking-[0.14em] text-[#D4AF37]">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>DAILY PUZZLE</span>
                <span
                  data-testid="daily-solved-status"
                  className={`font-mono-chess tracking-normal ${
                    dailySolvedToday ? 'text-[#96BC4B]' : 'text-[#A9B1C2]'
                  }`}
                >
                  · {dailySolvedToday ? 'Solved' : `${dailyDifficulty.label} ${dailyPuzzle.rating}`}
                </span>
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[#F3EFE6] truncate">
                {dailyPuzzle.title} · <span className="font-normal text-[#A9B1C2]">{dailySide}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onStartDailyPuzzle}
                data-testid="start-daily-puzzle"
                className="ui-press min-h-[48px] min-w-[48px] px-3 rounded-xl bg-[#1D2438] hover:bg-[#252E47] shadow-[0_0_0_1px_rgba(212,175,55,0.42)] text-[#F3EFE6] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{dailySolvedToday ? 'Replay' : 'Solve'}</span>
              </button>
              <button
                type="button"
                onClick={onStartPracticePuzzle}
                data-testid="start-practice-puzzle"
                aria-label={`Practice Puzzles (${solvedCount} of ${CURATED_PUZZLES.length} solved)`}
                className="ui-press min-h-[48px] min-w-[44px] px-2.5 rounded-xl bg-[#0F131E] hover:bg-[#192033] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-[#7CEAE4] text-xs font-mono-chess font-medium inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Library className="w-3.5 h-3.5" />
                <span>{solvedCount}/{CURATED_PUZZLES.length}</span>
              </button>
              <button
                type="button"
                onClick={onOpenEndgameDojo}
                data-testid="open-endgame-dojo-mobile"
                aria-label={`Endgame Dojo (${totalDojoStars} of ${MAX_DOJO_STARS} stars)`}
                className="ui-press min-h-[48px] min-w-[44px] px-2.5 rounded-xl bg-[#161C2E] hover:bg-[#1E263D] shadow-[0_0_0_1px_rgba(212,175,55,0.34)] text-[#E8C967] text-xs font-mono-chess font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Dojo</span>
              </button>
            </div>
          </div>

          {/* THUMB-ZONE QUICK TOGGLES + PRIMARY PLAY CTA */}
          <div className="flex flex-col gap-2 pt-0.5">
            {selectedMode === 'bot' && (
              <div className="flex items-center gap-2">
                {/* White / Black Segmented Control with GPU Sliding Pill Highlight */}
                <div
                  className="flex-1 p-1 rounded-2xl bg-[#0F131E]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.07)]"
                  role="group"
                  aria-label="Choose Piece Color"
                >
                  <div className="relative grid grid-cols-2">
                    <span
                      aria-hidden="true"
                      data-testid="mobile-color-pill"
                      className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-xl bg-[#D4AF37]/22 shadow-[0_0_0_1px_rgba(212,175,55,0.5)]"
                      style={{ transform: `translate3d(${activeColorIdx * 100}%, 0, 0)` }}
                    />
                    {(['w', 'b'] as const).map((c) => {
                      const active = playerColor === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => onSelectColor(c)}
                          aria-pressed={active}
                          className={`ui-press relative z-10 min-h-[48px] min-w-[48px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                            active ? 'text-[#F3EFE6]' : 'text-[#A9B1C2] hover:text-[#F3EFE6]'
                          }`}
                        >
                          <span aria-hidden="true">{c === 'w' ? '♔' : '♚'}</span>
                          <span>{c === 'w' ? 'White' : 'Black'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time-Turner Rewind Toggle (48px min target) */}
                <button
                  type="button"
                  onClick={() => onToggleTrainingMode(!trainingMode)}
                  aria-pressed={trainingMode}
                  className={`ui-press min-h-[56px] min-w-[48px] px-3.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    trainingMode
                      ? 'bg-[#1BADA6]/18 text-[#7CEAE4] shadow-[0_0_0_1px_rgba(27,173,166,0.45)]'
                      : 'bg-[#0F131E]/85 text-[#A9B1C2] hover:text-[#F3EFE6] shadow-[0_0_0_1px_rgba(255,255,255,0.07)]'
                  }`}
                >
                  <History className="w-4 h-4 shrink-0" />
                  <span>{trainingMode ? 'Time-Turner' : 'Strict'}</span>
                </button>
              </div>
            )}

            {savedGame && (
              <button
                type="button"
                onClick={onResumeMatch}
                data-testid="resume-saved-match"
                className="ui-press w-full min-h-[48px] px-4 rounded-xl bg-[#181E30]/90 hover:bg-[#1F273E] shadow-[0_0_0_1px_rgba(212,175,55,0.38)] text-[#F3EFE6] font-medium text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 text-[#D4AF37]" />
                <span>Resume Match ({Math.ceil(savedGame.moves.length / 2)} moves)</span>
              </button>
            )}

            {/* Primary Burnished Gold CTA pinned at bottom of Thumb Zone */}
            <button
              type="button"
              data-start="true"
              onClick={handlePrimaryCta}
              className="ui-press w-full min-h-[52px] px-6 rounded-2xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_14px_34px_rgba(212,175,55,0.28)] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span className="truncate">{primaryCtaLabel}</span>
            </button>
          </div>
        </section>
      </div>

      {/* ===================================================================== */}
      {/* DESKTOP FLAGSHIP LOBBY (>= lg): Open 3D Cathedral + Layered Glass     */}
      {/* ===================================================================== */}
      <div className="hidden lg:grid flex-1 min-h-0 w-full max-w-6xl mx-auto px-6 py-4 grid-cols-12 gap-8 items-center">
        {/* Left Editorial Lockup & Daily Puzzle Glass Card */}
        <div className="pointer-events-auto col-span-5 flex flex-col items-start text-left">
          <ArcaneTitleCrest className="w-16 h-16 mb-3 drop-shadow-[0_10px_30px_rgba(0,0,0,0.7)]" />
          <h1 className="font-display text-5xl font-bold tracking-wide text-[#F3EFE6] leading-tight [text-wrap:balance] drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
            ARCANE GAMBIT
          </h1>
          <p className="mt-1.5 font-display text-sm tracking-[0.24em] text-[#D4AF37]">
            3D WIZARD&apos;S CHESS
          </p>
          <p className="mt-3 text-sm text-[#D6DBE6]/85 max-w-md leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            Carved obsidian &amp; ivory Staunton chess with a 6-floor Wizard&apos;s Tower climb, collectible 3D piece finishes, and tactical threat radar.
          </p>

          {/* Primary Actions */}
          <div className="mt-5 w-full max-w-sm flex flex-col gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={handlePrimaryCta}
              className="ui-press w-full min-h-[52px] px-6 rounded-2xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-bold text-base flex items-center justify-center gap-2 shadow-[0_16px_40px_rgba(212,175,55,0.28)] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span className="truncate">{primaryCtaLabel}</span>
            </button>

            {savedGame && (
              <button
                type="button"
                onClick={onResumeMatch}
                className="ui-press lobby-glass-panel w-full min-h-[48px] px-5 rounded-2xl hover:bg-[#1B2133]/85 text-[#F3EFE6] font-medium text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 text-[#D4AF37]" />
                <span>Resume Match ({Math.ceil(savedGame.moves.length / 2)} moves)</span>
              </button>
            )}
          </div>

          {/* Desktop Daily Puzzle Glass Card */}
          <section
            aria-label="Daily Tactical Puzzle"
            className="lobby-glass-panel mt-5 w-full max-w-sm rounded-2xl p-4 text-left"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-display font-semibold tracking-[0.14em] text-[#D4AF37]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>DAILY PUZZLE</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono-chess">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${dailyDifficulty.bgClass} ${dailyDifficulty.textClass}`}
                >
                  {dailyDifficulty.label}
                </span>
                {dailySolvedToday ? (
                  <span className="inline-flex items-center gap-1 text-[#96BC4B] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Solved
                  </span>
                ) : (
                  <span className="text-[#A9B1C2]">
                    {activeStreak > 0 ? `${activeStreak}d streak` : 'Unsolved'}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-2 flex items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#F3EFE6] truncate">
                {dailyPuzzle.title}
              </h2>
              <span className="font-mono-chess text-xs font-semibold text-[#D4AF37] shrink-0">
                {dailyPuzzle.rating}
              </span>
            </div>

            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#A9B1C2]">
              <span className="truncate">{dailyPuzzle.motif}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0 text-[#D6DBE6]">{dailySide} to Move</span>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onStartDailyPuzzle}
                className="ui-press min-h-[48px] px-3 rounded-xl bg-[#1D2438]/90 hover:bg-[#252E47] shadow-[0_0_0_1px_rgba(212,175,55,0.42)] text-[#F3EFE6] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>{dailySolvedToday ? 'Replay Daily' : 'Solve Daily'}</span>
              </button>

              <button
                type="button"
                onClick={onStartPracticePuzzle}
                className="ui-press min-h-[48px] px-3 rounded-xl bg-[#0F131E]/85 hover:bg-[#192033] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-[#D6DBE6] font-medium text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Library className="w-3.5 h-3.5 text-[#7CEAE4] shrink-0" />
                <span>Practice ({solvedCount}/{CURATED_PUZZLES.length})</span>
              </button>

              <button
                type="button"
                onClick={onOpenEndgameDojo}
                data-testid="open-endgame-dojo-desktop"
                className="ui-press col-span-2 min-h-[46px] px-3 rounded-xl bg-[#141A2C]/90 hover:bg-[#1C243C] shadow-[0_0_0_1px_rgba(212,175,55,0.34)] text-[#F3EFE6] font-semibold text-xs flex items-center justify-between gap-2 cursor-pointer whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#E8C967] shrink-0" />
                  <span>Endgame Dojo — 8 Interactive 3D Drills</span>
                </span>
                <span className="font-mono-chess text-[11px] text-[#E8C967] tabular-nums">
                  {totalDojoStars}/{MAX_DOJO_STARS} ★
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Layered Frosted Glass Bot Academy Panel */}
        <div className="pointer-events-auto col-span-7 lobby-glass-panel rounded-3xl p-5">
          {/* Desktop Mode Segmented Tabs with GPU Sliding Pill Indicator */}
          <div className="p-1 rounded-2xl bg-[#0B0D14]/65" role="tablist" aria-label="Game Mode">
            <div className="relative grid grid-cols-5">
              <span
                aria-hidden="true"
                data-testid="desktop-mode-pill"
                className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/5 rounded-xl bg-[#1D2438] shadow-[0_0_0_1px_rgba(212,175,55,0.35)]"
                style={{ transform: `translate3d(${activeModeIdx * 100}%, 0, 0)` }}
              />
              {(
                [
                  { id: 'bot', label: 'Bots', icon: Swords },
                  { id: 'tower', label: 'Tower', icon: Castle },
                  { id: 'whatsapp_rivalry', label: 'WhatsApp', icon: MessageCircle },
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
                    data-testid={`desktop-mode-tab-${id}`}
                    onClick={() => onSelectMode(id)}
                    className={`ui-press relative z-10 flex items-center justify-center gap-1.5 min-h-[48px] px-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-[#E8C967]' : 'text-[#A9B1C2] hover:text-[#F3EFE6]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedMode === 'bot' ? (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-semibold text-[#A9B1C2] tracking-wide">
                  Select Offline Opponent
                </h2>
                <span className="font-mono-chess text-xs text-[#D4AF37]">
                  Tier {selectedBot.tier} · {selectedBot.eloLabel.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {BOT_TIERS.map((bot) => {
                  const isSelected = bot.id === selectedBotId;
                  const unlocked = profile.unlockedBadges.includes(bot.id);
                  return (
                    <button
                      key={bot.id}
                      type="button"
                      onClick={() => onSelectBot(bot.id)}
                      aria-pressed={isSelected}
                      className={`ui-press flex items-center gap-3 p-3 rounded-2xl text-left min-h-[76px] cursor-pointer ${
                        isSelected
                          ? 'lobby-card-depth-active opacity-100'
                          : 'lobby-card-depth hover:opacity-100 opacity-82'
                      }`}
                    >
                      <WizardAvatar botId={bot.id} size={44} className="shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-display text-sm font-bold text-[#F3EFE6] truncate">
                            {bot.title}
                          </span>
                          {unlocked && (
                            <Award
                              className="w-4 h-4 text-[#D4AF37] shrink-0"
                              aria-label="Defeated badge unlocked"
                            />
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full font-mono-chess text-[10px] font-semibold bg-[#0B0D14]/85 whitespace-nowrap"
                            style={{ color: bot.accentColor }}
                          >
                            {bot.eloLabel.toUpperCase()}
                          </span>
                          <span className="text-[11px] text-[#768096] truncate">
                            {bot.name}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#A9B1C2] truncate">
                          {bot.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Side & Training Quick Toggles */}
              <div className="mt-4 pt-3.5 border-t border-white/8 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-[#A9B1C2]">Play as:</span>
                  <div
                    className="p-1 rounded-2xl bg-[#0F131E]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.07)]"
                    role="group"
                    aria-label="Choose Piece Color"
                  >
                    <div className="relative grid grid-cols-2">
                      <span
                        aria-hidden="true"
                        data-testid="desktop-color-pill"
                        className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-xl bg-[#D4AF37]/22 shadow-[0_0_0_1px_rgba(212,175,55,0.5)]"
                        style={{ transform: `translate3d(${activeColorIdx * 100}%, 0, 0)` }}
                      />
                      {(['w', 'b'] as const).map((c) => {
                        const active = playerColor === c;
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => onSelectColor(c)}
                            aria-pressed={active}
                            className={`ui-press relative z-10 px-4 min-h-[48px] min-w-[48px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                              active ? 'text-[#F3EFE6]' : 'text-[#A9B1C2] hover:text-white'
                            }`}
                          >
                            <span aria-hidden="true">{c === 'w' ? '♔' : '♚'}</span>
                            <span>{c === 'w' ? 'White' : 'Black'}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleTrainingMode(!trainingMode)}
                  aria-pressed={trainingMode}
                  className={`ui-press px-4 min-h-[56px] rounded-2xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    trainingMode
                      ? 'bg-[#1BADA6]/18 text-[#7CEAE4] shadow-[0_0_0_1px_rgba(27,173,166,0.45)]'
                      : 'bg-[#0F131E]/85 text-[#A9B1C2] hover:text-[#F3EFE6] shadow-[0_0_0_1px_rgba(255,255,255,0.07)]'
                  }`}
                >
                  <History className="w-4 h-4 shrink-0" />
                  <span>{trainingMode ? 'Time-Turner On' : 'Strict: No Rewind'}</span>
                </button>
              </div>
            </div>
          ) : selectedMode === 'tower' ? (
            <div className="mt-4" data-testid="desktop-tower-panel">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-semibold text-[#A9B1C2] tracking-wide">
                  6-Floor Solo Campaign Climb
                </h2>
                <span className="font-mono-chess tabular-nums text-xs text-[#D4AF37]">
                  Floor {towerProgress.highestUnlockedFloor}/6 Unlocked · {collectedFinishCount}/6 Finishes
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {TOWER_FLOORS.map((fl) => {
                  const unlocked = fl.floor <= towerProgress.highestUnlockedFloor;
                  const cleared = towerProgress.clearedFloors.includes(fl.floor);
                  const trialCleared = towerProgress.trialClearedFloors.includes(fl.floor);
                  const isSelected = fl.floor === selectedTowerFloor;
                  const flBot = getBotById(fl.botId);
                  const reward = getPieceFinish(fl.rewardFinishId);

                  return (
                    <button
                      key={fl.floor}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onSelectTowerFloor(fl.floor)}
                      aria-pressed={isSelected}
                      data-testid={`desktop-tower-floor-${fl.floor}`}
                      className={`ui-press flex items-center gap-3 p-3 rounded-2xl text-left min-h-[76px] ${
                        !unlocked
                          ? 'bg-[#0B0D14]/65 opacity-45 cursor-not-allowed shadow-[0_0_0_1px_rgba(255,255,255,0.05)]'
                          : isSelected
                            ? 'lobby-card-depth-active opacity-100 cursor-pointer'
                            : 'lobby-card-depth hover:opacity-100 opacity-85 cursor-pointer'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <WizardAvatar botId={flBot.id} size={42} />
                        <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-md bg-[#0B0D14] font-mono-chess tabular-nums text-[9px] font-bold text-[#E8C967] shadow-[0_0_0_1px_rgba(212,175,55,0.45)]">
                          F{fl.floor}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-display text-sm font-bold text-[#F3EFE6] truncate">
                            {flBot.title}
                          </span>
                          {!unlocked ? (
                            <Lock className="w-3.5 h-3.5 text-[#768096] shrink-0" />
                          ) : trialCleared ? (
                            <Crown className="w-4 h-4 text-[#F6D365] shrink-0" aria-label="Trial Cleared" />
                          ) : cleared ? (
                            <CheckCircle2 className="w-4 h-4 text-[#96BC4B] shrink-0" aria-label="Floor Cleared" />
                          ) : null}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                            style={{ background: reward.swatchGradient }}
                            aria-hidden="true"
                          />
                          <span className="text-[11px] text-[#E8C967] truncate font-medium">
                            {reward.name}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-[#8D96AA] truncate">
                          {fl.trial ? `Trial: ${fl.trial.name} (${fl.trial.shortLabel})` : fl.realmTitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Optional Floor 2-6 Tower Trial Modifier Toggle */}
              <div className="mt-3.5 pt-3.5 border-t border-white/8">
                {activeTowerFloorSpec.trial ? (
                  <button
                    type="button"
                    onClick={() => onToggleTowerTrial(!towerTrialEnabled)}
                    aria-pressed={towerTrialEnabled}
                    data-testid="desktop-tower-trial-toggle"
                    className={`ui-press w-full min-h-[54px] px-4 py-2.5 rounded-2xl text-left flex items-center justify-between gap-3 cursor-pointer ${
                      towerTrialEnabled
                        ? 'bg-[#D4AF37]/16 shadow-[0_0_0_1px_rgba(212,175,55,0.55)]'
                        : 'bg-[#0F131E]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:bg-[#161C2C]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span style={{ color: activeTowerFloorSpec.trial.accentColor }}>
                          Optional Tower Trial · {activeTowerFloorSpec.trial.name}
                        </span>
                        {towerProgress.trialClearedFloors.includes(activeTowerFloorSpec.floor) && (
                          <span className="text-[10px] font-mono-chess text-[#F6D365]">
                            (CLEARED)
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#A9B1C2] leading-snug">
                        {activeTowerFloorSpec.trial.description}
                      </p>
                    </div>
                    <span
                      className={`font-mono-chess text-xs font-bold px-3 py-1 rounded-xl shrink-0 ${
                        towerTrialEnabled
                          ? 'bg-[#D4AF37] text-[#0B0D14]'
                          : 'bg-white/8 text-[#A9B1C2]'
                      }`}
                    >
                      {towerTrialEnabled ? 'ACTIVE' : 'OFF'}
                    </span>
                  </button>
                ) : (
                  <div className="rounded-2xl bg-[#0F131E]/80 px-4 py-3 text-xs text-[#A9B1C2] flex items-center justify-between gap-3">
                    <span>
                      Defeat <strong className="text-[#F3EFE6]">Floor 1 ({activeTowerBot.title})</strong> to unlock Floor 2 and claim the{' '}
                      <strong className="text-[#E8C967]">{activeTowerReward.name}</strong> 3D finish.
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : selectedMode === 'whatsapp_rivalry' ? (
            <div className="mt-4 space-y-4" data-testid="desktop-whatsapp-panel">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg text-[#F3EFE6]">
                    WhatsApp Rivalry · Challenge Friend via Link
                  </h2>
                  <p className="mt-0.5 text-xs text-[#A9B1C2] leading-relaxed">
                    Serverless async chess encoded right inside a shareable <code className="font-mono-chess text-[#E8C967]">#match=</code> link. Make Move 1, send on WhatsApp, and watch each reply animate with move ratings.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-[#A9B1C2]">Your Name</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={playerName}
                    onChange={(e) => onChangePlayerName(e.target.value)}
                    placeholder="Enter your name"
                    data-testid="desktop-player-name-input"
                    className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl bg-[#0B0D14]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.1)] focus:shadow-[0_0_0_1px_rgba(212,175,55,0.65)] outline-none text-sm text-[#F3EFE6] placeholder:text-[#606A7E]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#A9B1C2]">Friend&apos;s Name</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={friendName}
                    onChange={(e) => onChangeFriendName(e.target.value)}
                    placeholder="e.g. Sam"
                    data-testid="desktop-friend-name-input"
                    className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl bg-[#0B0D14]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.1)] focus:shadow-[0_0_0_1px_rgba(212,175,55,0.65)] outline-none text-sm text-[#F3EFE6] placeholder:text-[#606A7E]"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#A9B1C2]">Choose your side:</span>
                <div
                  className="p-1 rounded-2xl bg-[#0F131E]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.07)]"
                  role="group"
                  aria-label="Choose Piece Color"
                >
                  <div className="relative grid grid-cols-2">
                    <span
                      aria-hidden="true"
                      className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-xl bg-[#D4AF37]/22 shadow-[0_0_0_1px_rgba(212,175,55,0.5)]"
                      style={{ transform: `translate3d(${activeColorIdx * 100}%, 0, 0)` }}
                    />
                    {(['w', 'b'] as const).map((c) => {
                      const active = playerColor === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => onSelectColor(c)}
                          aria-pressed={active}
                          className={`ui-press relative z-10 px-4 min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                            active ? 'text-[#F3EFE6]' : 'text-[#A9B1C2] hover:text-white'
                          }`}
                        >
                          <span aria-hidden="true">{c === 'w' ? '♔' : '♚'}</span>
                          <span>{c === 'w' ? 'White · Play Move 1' : 'Black · Send Invite'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <RivalryScoreboard
                rivals={profile.rivals}
                friendName={friendName}
                onSelectFriend={onChangeFriendName}
                onSaveFriend={onSaveFriend}
              />
            </div>
          ) : selectedMode === 'pass_and_play' ? (
            <div className="mt-4 space-y-4" data-testid="desktop-pass-panel">
              <div>
                <h2 className="font-display text-lg text-[#F3EFE6]">Offline Pass &amp; Play</h2>
                <p className="mt-0.5 text-xs text-[#A9B1C2] leading-relaxed">
                  Challenge a friend on one device with automatic board flipping between turns, full FIDE rules, and local Head-to-Head Rivalry tracking.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-[#A9B1C2]">White Player (You)</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={playerName}
                    onChange={(e) => onChangePlayerName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl bg-[#0B0D14]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.1)] focus:shadow-[0_0_0_1px_rgba(212,175,55,0.65)] outline-none text-sm text-[#F3EFE6] placeholder:text-[#606A7E]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#A9B1C2]">Black Player (Friend)</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={friendName}
                    onChange={(e) => onChangeFriendName(e.target.value)}
                    placeholder="e.g. Sam"
                    className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl bg-[#0B0D14]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.1)] focus:shadow-[0_0_0_1px_rgba(212,175,55,0.65)] outline-none text-sm text-[#F3EFE6] placeholder:text-[#606A7E]"
                  />
                </label>
              </div>

              <RivalryScoreboard
                rivals={profile.rivals}
                friendName={friendName}
                onSelectFriend={onChangeFriendName}
                onSaveFriend={onSaveFriend}
              />
            </div>
          ) : (
            <div className="mt-5 space-y-2.5 text-sm text-[#A9B1C2]">
              <h2 className="font-display text-lg text-[#F3EFE6]">Free Analysis Board</h2>
              <p className="leading-relaxed text-sm">
                Explore openings, sacrifices, and endgames freely for both sides. Live evaluation bar, tactical threat radar, and engine best-move arrows update after every move.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Quiet Footer Hint */}
      <div className="hidden lg:block shrink-0 w-full max-w-6xl mx-auto text-center text-xs text-[#768096] pb-3">
        Tap pieces to move · Drag to orbit 3D camera · Enter to start
      </div>

      {/* iOS Safari / Manual Install Visual Guide Popover Modal (interruptible, scales from 0.95) */}
      {installGuide.mounted && (
        <div
          data-state={installGuide.shown ? 'open' : 'closed'}
          className="ui-backdrop-fast pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lobby-pwa-guide-title"
          onClick={() => setShowInstallGuide(false)}
        >
          <div
            data-state={installGuide.shown ? 'open' : 'closed'}
            style={{ '--popover-offset-y': '-6px' } as React.CSSProperties}
            className="ui-popover origin-top-right lobby-glass-panel w-full max-w-sm rounded-3xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="lobby-pwa-guide-title" className="font-display text-lg text-[#F3EFE6]">
                  Install Arcane Gambit
                </h3>
                <p className="text-xs text-[#A9B1C2] mt-0.5">
                  Play 100% offline with zero internet connection
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                aria-label="Close install instructions"
                className="ui-press min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-[#A9B1C2] hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-[#F3EFE6]">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-chess text-xs text-[#D4AF37] font-bold mt-0.5">01.</span>
                  <span>
                    Tap the{' '}
                    <strong className="text-[#E8C967] inline-flex items-center gap-1">
                      <Share className="w-3.5 h-3.5 inline" /> Share
                    </strong>{' '}
                    icon in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-chess text-xs text-[#D4AF37] font-bold mt-0.5">02.</span>
                  <span>
                    Scroll down and select <strong className="text-[#E8C967]">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-chess text-xs text-[#D4AF37] font-bold mt-0.5">03.</span>
                  <span>
                    Tap <strong className="text-[#E8C967]">Add</strong> to launch fullscreen offline anytime.
                  </span>
                </li>
              </ol>
            ) : (
              <p className="mt-4 text-sm text-[#A9B1C2] leading-relaxed">
                Open your browser menu (Chrome / Edge / Safari) and select{' '}
                <strong className="text-[#F3EFE6]">Install App</strong> or{' '}
                <strong className="text-[#F3EFE6]">Add to Home Screen</strong>. All 6 AI tiers, 3D models, and procedural audio run completely offline.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="ui-press mt-5 w-full min-h-[48px] rounded-xl bg-[#D4AF37] text-[#0B0D14] font-semibold text-sm hover:bg-[#E8C967] cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
