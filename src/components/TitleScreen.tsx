import React, { lazy, useCallback, useEffect, useRef, useState } from 'react';
import type { Color } from 'chess.js';
import {
  Award,
  Castle,
  CheckCircle2,
  Crown,
  Download,
  GraduationCap,
  History,
  Library,
  Lock,
  MessageCircle,
  Microscope,
  Play,
  Radar,
  RotateCcw,
  Settings,
  Share,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Users,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { BOT_TIERS, getBotById } from '../chess/bots';
import { getTotalDojoStars, MAX_DOJO_STARS } from '../chess/dojo';
import {
  computeGrandPrixStandings,
  formatGrandPrixPoints,
  GRAND_PRIX_TOTAL_ROUNDS,
} from '../chess/grandPrix';
import { CURATED_PUZZLES, getPuzzleDifficulty, getPuzzlePlayerColor } from '../chess/puzzles';
import {
  ARCHMAGE_PROFILE_BORDER_ID,
  getPieceFinish,
  getTowerFloor,
  TOWER_FLOORS,
} from '../chess/tower';
import type { TimeControlId } from '../chess/clock';
import type { GameMode, PlayerProfile, SavedGameState, TacticalPuzzle } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { LazyMount } from './LazyMount';
import { LivePlayCard } from './LivePanels';
import { TimeControlPicker } from './TimeControlPicker';
import { useBackLayer } from '../services/backButton';
import { RivalryScoreboard } from './RivalryScoreboard';
import { UpdateNotice } from './UpdateNotice';
import { ArcaneTitleCrest, WizardAvatar } from './WizardAvatar';

const HowToPlaySheet = lazy(() => import('./HowToPlaySheet').then((m) => ({ default: m.HowToPlaySheet })));

interface TitleScreenProps {
  timeControl: TimeControlId;
  onChangeTimeControl: (id: TimeControlId) => void;
  liveTimeControl: TimeControlId;
  onChangeLiveTimeControl: (id: TimeControlId) => void;
  liveError: string | null;
  savedLiveFriend: string | null;
  onStartLive: () => Promise<void>;
  onFindOpponent: () => void;
  /** The friend in the unfinished live game has moved. */
  isLiveFriendWaiting: boolean;
  onRejoinLive: () => void;
  mistakesLeft: number;
  onPractiseMistakes: () => void;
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
  instantPremoves: boolean;
  onToggleInstantPremoves: (val: boolean) => void;
  touchMoveIronman: boolean;
  onToggleTouchMoveIronman: (val: boolean) => void;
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
  onOpenGrandPrix: () => void;
  onOpenDnaDrawer: () => void;
  onOpenSettings: () => void;
}

const MODE_TABS = [
  { id: 'bot', label: 'Bots', icon: Swords },
  { id: 'tower', label: 'Tower', icon: Castle },
  { id: 'whatsapp_rivalry', label: 'Rivals', icon: MessageCircle },
  { id: 'pass_and_play', label: 'Pass', icon: Users },
  { id: 'analysis', label: 'Board', icon: Microscope },
] as const;

export const TitleScreen: React.FC<TitleScreenProps> = ({
  timeControl,
  onChangeTimeControl,
  liveTimeControl,
  onChangeLiveTimeControl,
  liveError,
  savedLiveFriend,
  onStartLive,
  onFindOpponent,
  isLiveFriendWaiting,
  onRejoinLive,
  mistakesLeft,
  onPractiseMistakes,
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
  instantPremoves,
  onToggleInstantPremoves,
  touchMoveIronman,
  onToggleTouchMoveIronman,
  savedGame,
  onStartMatch,
  onStartTowerFloor,
  onStartWhatsAppRivalry,
  onResumeMatch,
  dailyPuzzle,
  dailySolvedToday,
  onStartDailyPuzzle,
  onStartPracticePuzzle,
  onOpenEndgameDojo,
  onOpenGrandPrix,
  onOpenDnaDrawer,
  onOpenSettings,
}) => {
  const totalDojoStars = getTotalDojoStars(profile.dojoProgress);
  const { isInstallable, isInstalled, isIOS, offlineReady, isOnline, install } = usePWAInstall();
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);
  useBackLayer(showInstallGuide, () => setShowInstallGuide(false));
  const installGuide = useAnimatedPresence(showInstallGuide, 190);

  const handleInstall = async () => {
    if (!isInstallable || !(await install())) setShowInstallGuide(true);
  };

  const selectedBot = BOT_TIERS.find((b) => b.id === selectedBotId) ?? BOT_TIERS[2];
  const activeTowerFloorSpec = getTowerFloor(selectedTowerFloor);
  const activeTowerBot = getBotById(activeTowerFloorSpec.botId);
  const activeTowerReward = getPieceFinish(activeTowerFloorSpec.rewardFinishId);
  const towerProgress = profile.towerProgress;
  const collectedFinishCount = Math.max(0, towerProgress.unlockedFinishes.length - 1);
  const hasArchmageBorder = profile.profileBorder === ARCHMAGE_PROFILE_BORDER_ID;

  const dailySide = getPuzzlePlayerColor(dailyPuzzle) === 'w' ? 'White' : 'Black';
  const dailyDifficulty = getPuzzleDifficulty(dailyPuzzle.rating);
  const solvedCount = profile.puzzleStats.solvedIds.length;

  // Mobile snap-carousel refs & center tracking
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollRafRef = useRef<number>(0);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const programmaticTimerRef = useRef<number>(0);

  // Center initial selected bot card on mount, mode switch to 'bot', or mobile viewport reveal
  useEffect(() => {
    if (selectedMode !== 'bot') return;
    const container = carouselRef.current;
    if (!container) return;

    const centerSelected = () => {
      if (container.clientWidth === 0) return;
      const idx = BOT_TIERS.findIndex((b) => b.id === selectedBotId);
      const el = cardRefs.current[idx];
      if (!el) return;
      isProgrammaticScrollRef.current = true;
      window.clearTimeout(programmaticTimerRef.current);
      const targetLeft = el.offsetLeft - (container.clientWidth - el.clientWidth) / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'auto' });
      programmaticTimerRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 120);
    };

    centerSelected();
    let lastWidth = container.clientWidth;
    const ro = new ResizeObserver(() => {
      const nextWidth = container.clientWidth;
      if (nextWidth > 0 && lastWidth === 0) {
        centerSelected();
      }
      lastWidth = nextWidth;
    });
    ro.observe(container);
    return () => ro.disconnect();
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
      }, reducedMotion ? 40 : 320);
    },
    [onSelectBot],
  );

  useEffect(() => {
    return () => {
      cancelAnimationFrame(scrollRafRef.current);
      window.clearTimeout(programmaticTimerRef.current);
    };
  }, []);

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

  // Shared 2-Row Training Quick-Access Card (Zero Overlaps at 320px, 360px, 390px, & Desktop)
  const renderHowToPlay = (variant: 'mobile' | 'desktop') => (
    <button
      type="button"
      onClick={() => setShowHowTo(true)}
      data-testid={`${variant}-how-to-play`}
      className={`ui-press w-full min-h-[48px] px-4 rounded-xl text-[14px] font-semibold flex items-center justify-between gap-2 text-left cursor-pointer ${
        profile.gamesPlayed === 0
          ? 'bg-[#1B2133] ring-1 ring-[#D4AF37]/50 text-[#F4EFE6]'
          : 'bg-[#141824] ring-1 ring-white/[0.08] text-[#C8CFDC]'
      }`}
    >
      <span>{profile.gamesPlayed === 0 ? 'New to chess? Learn the moves' : 'How the pieces move'}</span>
      <GraduationCap className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
    </button>
  );

  const renderTrainingQuickCard = (variant: 'mobile' | 'desktop') => (
    <div
      data-testid={variant === 'mobile' ? 'daily-puzzle-card' : 'desktop-daily-puzzle-card'}
      className="rounded-2xl bg-[#141824] ring-1 ring-white/[0.08] p-4 text-left"
    >
      {/* Row 1: Header row with strict min-w-0 truncate + shrink-0 difficulty pill */}
      <div className="flex items-center justify-between gap-3 min-w-0">
        <div className="min-w-0 flex-1">
          <div className="text-[12px] font-semibold text-[#D4AF37] leading-tight">
            Daily Puzzle
          </div>
          <div className="mt-0.5 text-[15px] font-semibold text-[#F4EFE6] truncate leading-snug">
            {dailyPuzzle.title}
          </div>
        </div>

        <span
          data-testid={variant === 'mobile' ? 'daily-solved-status' : 'desktop-daily-solved-status'}
          className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-medium tabular-nums whitespace-nowrap ring-1 ${
            dailySolvedToday
              ? 'bg-[#34D399]/12 text-[#34D399] ring-[#34D399]/35'
              : 'bg-[#0B0D14] text-[#9AA3B5] ring-white/[0.08]'
          }`}
        >
          {dailySolvedToday ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Solved • {dailyPuzzle.rating}</span>
            </>
          ) : (
            <span>
              {dailyDifficulty.label} • {dailyPuzzle.rating}
            </span>
          )}
        </span>
      </div>

      {variant === 'desktop' && (
        <div className="mt-1 flex items-center gap-1.5 text-[13px] text-[#9AA3B5] min-w-0">
          <span className="truncate">{dailyPuzzle.motif}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0 text-[#F4EFE6]">{dailySide} to move</span>
        </div>
      )}

      {/* Row 2: 3 equal-width min-h-[44px] action buttons */}
      <div className="grid grid-cols-3 gap-2 mt-3">
        <button
          type="button"
          onClick={onStartDailyPuzzle}
          data-testid={variant === 'mobile' ? 'start-daily-puzzle' : 'desktop-start-daily-puzzle'}
          className="ui-press min-h-[44px] px-2 rounded-xl bg-[#D4AF37]/16 hover:bg-[#D4AF37]/24 ring-1 ring-[#D4AF37]/45 text-[#F4EFE6] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
          <span>{dailySolvedToday ? 'Replay' : 'Solve'}</span>
        </button>

        <button
          type="button"
          onClick={onStartPracticePuzzle}
          data-testid={variant === 'mobile' ? 'start-practice-puzzle' : 'desktop-start-practice-puzzle'}
          aria-label={`Puzzle Vault (${solvedCount} of ${CURATED_PUZZLES.length} solved)`}
          className="ui-press min-h-[44px] px-2 rounded-xl bg-[#1B2133] hover:bg-[#232B42] ring-1 ring-white/[0.08] text-[#F4EFE6] text-[13px] font-medium tabular-nums inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Library className="w-3.5 h-3.5 text-[#9AA3B5] shrink-0" />
          <span>
            Vault {solvedCount}/{CURATED_PUZZLES.length}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenEndgameDojo}
          data-testid={variant === 'mobile' ? 'open-endgame-dojo-mobile' : 'open-endgame-dojo-desktop'}
          aria-label={`Endgame Dojo (${totalDojoStars} of ${MAX_DOJO_STARS} stars)`}
          className="ui-press min-h-[44px] px-2 rounded-xl bg-[#1B2133] hover:bg-[#232B42] ring-1 ring-[#D4AF37]/30 text-[#D4AF37] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <GraduationCap className="w-3.5 h-3.5 shrink-0" />
          <span>Dojo</span>
        </button>
      </div>

      {mistakesLeft > 0 && (
        <button
          type="button"
          onClick={onPractiseMistakes}
          data-testid={`${variant}-practise-mistakes`}
          className="ui-press mt-2 w-full min-h-[44px] px-3 rounded-xl bg-[#1B2133] hover:bg-[#232B42] ring-1 ring-[#34D399]/35 text-[#F4EFE6] text-[13px] font-semibold flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="truncate">Practise your own mistakes</span>
          <span className="tabular-nums text-[#34D399] shrink-0">{mistakesLeft} to fix</span>
        </button>
      )}
    </div>
  );

  // Shared 5-Column Stacked Navigation Bar (18px Icon above 12px Single-Word Sentence-Case Label)
  const renderModeNavTabs = (prefix: 'mobile' | 'desktop') => (
    <div
      className="grid grid-cols-5 gap-1 p-1 rounded-2xl bg-[#141824] ring-1 ring-white/[0.08]"
      role="tablist"
      aria-label="Game Mode"
    >
      {MODE_TABS.map(({ id, label, icon: Icon }) => {
        const active = selectedMode === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            data-testid={`${prefix}-mode-tab-${id}`}
            onClick={() => onSelectMode(id)}
            className={`ui-press flex flex-col items-center justify-center gap-1 min-h-[52px] px-1 rounded-xl text-[12px] font-medium leading-none whitespace-nowrap cursor-pointer ${
              active
                ? 'bg-[#1E2436] text-[#F4EFE6] ring-1 ring-[#D4AF37]/40'
                : 'text-[#9AA3B5] hover:text-[#F4EFE6] hover:bg-[#1B2133]/60'
            }`}
          >
            <Icon
              className={`w-[18px] h-[18px] shrink-0 ${
                active ? 'text-[#D4AF37]' : 'text-[#9AA3B5]'
              }`}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );

  // Shared Competitive Options Row (Instant Premoves + Touch-Move Ironman)
  const renderCompetitiveOptionsRow = (prefix: 'bot' | 'tower' = 'bot') => (
    <div className="grid grid-cols-2 gap-2.5">
      <button
        type="button"
        onClick={() => onToggleInstantPremoves(!instantPremoves)}
        aria-pressed={instantPremoves}
        data-testid={`setup-toggle-premove-${prefix}`}
        className={`ui-press min-h-[44px] px-3 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2 cursor-pointer whitespace-nowrap ${
          instantPremoves
            ? 'bg-[#E11D48]/14 text-[#FDA4AF] ring-1 ring-[#F43F5E]/45'
            : 'bg-[#141824] text-[#9AA3B5] hover:text-[#F4EFE6] ring-1 ring-white/[0.08]'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Zap className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Premoves</span>
        </span>
        <span className="text-[12px] font-semibold shrink-0">
          {instantPremoves ? 'On' : 'Off'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onToggleTouchMoveIronman(!touchMoveIronman)}
        aria-pressed={touchMoveIronman}
        data-testid={`setup-toggle-ironman-${prefix}`}
        className={`ui-press min-h-[44px] px-3 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2 cursor-pointer whitespace-nowrap ${
          touchMoveIronman
            ? 'bg-[#D4AF37]/16 text-[#F5DC87] ring-1 ring-[#D4AF37]/50'
            : 'bg-[#141824] text-[#9AA3B5] hover:text-[#F4EFE6] ring-1 ring-white/[0.08]'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Shield className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Ironman</span>
        </span>
        <span className="text-[12px] font-semibold shrink-0">
          {touchMoveIronman ? 'On' : 'Off'}
        </span>
      </button>
    </div>
  );

  // Shared Match Options Strip (grid-cols-12: col-span-7 White/Black + col-span-5 Time-Turner)
  const renderMatchOptionsStrip = () => (
    <div className="flex flex-col gap-2.5">
      <div className="grid grid-cols-12 gap-2.5">
        {/* White / Black Segmented Toggle (col-span-7) */}
        <div
          className="col-span-7 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#141824] ring-1 ring-white/[0.08]"
          role="group"
          aria-label="Choose Piece Color"
        >
          {(['w', 'b'] as const).map((c) => {
            const active = playerColor === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => onSelectColor(c)}
                aria-pressed={active}
                className={`ui-press min-h-[44px] px-2 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#1E2436] text-[#F4EFE6] ring-1 ring-[#D4AF37]/45'
                    : 'text-[#9AA3B5] hover:text-[#F4EFE6]'
                }`}
              >
                <span aria-hidden="true" className="text-[15px] leading-none">
                  {c === 'w' ? '♔' : '♚'}
                </span>
                <span>{c === 'w' ? 'White' : 'Black'}</span>
              </button>
            );
          })}
        </div>

        {/* Time-Turner Rewind Toggle (col-span-5, emerald strictly for active semantic status) */}
        <button
          type="button"
          onClick={() => onToggleTrainingMode(!trainingMode)}
          aria-pressed={trainingMode}
          className={`ui-press col-span-5 min-h-[48px] px-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
            trainingMode
              ? 'bg-[#34D399]/14 text-[#34D399] ring-1 ring-[#34D399]/40'
              : 'bg-[#141824] text-[#9AA3B5] hover:text-[#F4EFE6] ring-1 ring-white/[0.08]'
          }`}
        >
          <History className="w-4 h-4 shrink-0" />
          <span className="truncate">{trainingMode ? 'Time-Turner' : 'Strict'}</span>
        </button>
      </div>

      {renderCompetitiveOptionsRow('bot')}
      <TimeControlPicker value={timeControl} onChange={onChangeTimeControl} testId="setup-clock" />
    </div>
  );

  const renderLiveCard = (variant: 'mobile' | 'desktop') => (
    <LivePlayCard
      timeControl={liveTimeControl}
      onChangeTimeControl={onChangeLiveTimeControl}
      onCreate={onStartLive}
      onFindOpponent={onFindOpponent}
      error={liveError}
      testId={`${variant}-live`}
    />
  );

  const renderRejoinLive = (variant: 'mobile' | 'desktop') =>
    savedLiveFriend !== null && (
      <button
        type="button"
        onClick={onRejoinLive}
        data-testid={`${variant}-rejoin-live`}
        className="ui-press w-full min-h-[44px] px-4 rounded-xl bg-[#141824] hover:bg-[#1B2133] ring-1 ring-[#34D399]/45 text-[#F4EFE6] font-medium text-[14px] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
      >
        <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#34D399] shrink-0" />
        <span className="truncate">
          {isLiveFriendWaiting
            ? `${savedLiveFriend || 'Your friend'} is waiting. Go back`
            : savedLiveFriend ? `Go back to your live game with ${savedLiveFriend}` : 'Go back to your live invite'}
        </span>
      </button>
    );

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between overflow-x-hidden overflow-y-hidden pointer-events-none"
      role="main"
    >
      {/* Subtle Desktop Directional Scrim (keeps live 3D board crisp in the center) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 hidden lg:block bg-gradient-to-r from-[#0B0D14]/94 via-[#0B0D14]/42 to-[#0B0D14]/86"
      />

      {/* ===================================================================== */}
      {/* A. SLEEK FLOATING TOP BAR (Left: ELO Badge | Right: Status + Settings)*/}
      {/* ===================================================================== */}
      <header className="pointer-events-auto shrink-0 w-full max-w-6xl mx-auto px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-2">
        {/* Left: Compact ELO Badge (opens Wizard's DNA Player Profile) */}
        <button
          type="button"
          onClick={onOpenDnaDrawer}
          aria-label="Open Wizard's DNA Player Profile"
          data-testid="lobby-status-pill"
          data-profile-border={profile.profileBorder}
          className={`ui-press inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold tabular-nums cursor-pointer whitespace-nowrap shrink-0 ${
            hasArchmageBorder
              ? 'bg-[#141824]/95 text-[#F4EFE6] ring-1 ring-[#D4AF37]/75 shadow-[0_0_20px_rgba(212,175,55,0.22)]'
              : 'bg-[#0B0D14]/88 text-[#F4EFE6] ring-1 ring-white/[0.08] hover:bg-[#141824]/95'
          }`}
        >
          {hasArchmageBorder ? (
            <Crown className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
          ) : (
            <Radar className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
          )}
          <span>{profile.elo} ELO</span>
        </button>

        {/* Right: Subtle Emerald Offline Ready Pill + 44x44 Settings Gear Button */}
        <div className="flex items-center gap-2 shrink-0">
          {!isInstalled && isOnline ? (
            <button
              type="button"
              onClick={handleInstall}
              data-testid="lobby-install-btn"
              className="ui-press inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B0D14] text-[13px] font-semibold whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              Install app
            </button>
          ) : (
          <div
            data-testid="lobby-offline-pill"
            className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-full bg-[#0B0D14]/88 ring-1 ring-white/[0.08] text-[13px] font-medium whitespace-nowrap"
          >
            {!isOnline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span className="text-[#D4AF37]">Offline</span>
              </>
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-[#34D399] shrink-0"
                />
                <span className="text-[#F4EFE6]">
                  {offlineReady ? 'Offline Ready' : 'Local Engine'}
                </span>
              </>
            )}
          </div>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            data-testid="lobby-settings-btn"
            className="ui-press w-[44px] h-[44px] rounded-full bg-[#0B0D14]/88 hover:bg-[#141824]/95 ring-1 ring-white/[0.08] text-[#F4EFE6] hover:text-[#D4AF37] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      <LazyMount when={showHowTo}>
        <HowToPlaySheet
          open={showHowTo}
          onClose={() => setShowHowTo(false)}
          onPlay={() => {
            setShowHowTo(false);
            onSelectMode('bot');
            onSelectBot(BOT_TIERS[0].id);
          }}
        />
      </LazyMount>
      <UpdateNotice isReturningPlayer={profile.gamesPlayed > 0 || profile.puzzleStats.totalSolved > 0} />

      {/* ===================================================================== */}
      {/* MOBILE-FIRST LOBBY (< lg): Open ~32% 3D Stage + Scrim + Command Deck  */}
      {/* ===================================================================== */}
      <div className="lg:hidden flex-1 min-h-0 flex flex-col justify-end overflow-x-hidden">
        {/* B. Open 3D Board Window (~32% viewport) with Bottom-Up Obsidian Gradient Scrim */}
        <div className="flex-1 min-h-[26dvh] flex flex-col justify-end pointer-events-none short:hidden">
          <div className="lobby-title-scrim w-full pt-10 pb-3.5 px-4 flex flex-col items-center text-center">
            <div className="flex items-center gap-3">
              <ArcaneTitleCrest className="w-10 h-10 shrink-0 drop-shadow-[0_4px_14px_rgba(0,0,0,0.75)]" />
              <div className="text-left min-w-0">
                <h1 className="font-display text-[24px] sm:text-[28px] font-bold text-[#F4EFE6] leading-none">
                  ARCANE GAMBIT
                </h1>
                <p className="mt-1 text-[13px] font-medium text-[#D4AF37] leading-none">
                  3D Wizard&apos;s Chess
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* C. Rounded-Top Dark Obsidian Command Deck (Scrollable Middle + Sticky Bottom Footer) */}
        <section
          aria-label="Match Lobby"
          className="pointer-events-auto lobby-command-deck w-full rounded-t-[24px] flex flex-col max-h-[64dvh] short:max-h-none short:flex-1 short:min-h-0 overflow-hidden"
        >
          {/* Pinned 5-Tab Navigation Bar */}
          <div className="shrink-0 px-4 pt-3.5 pb-2">{renderModeNavTabs('mobile')}</div>

          {/* Safely Scrollable Middle Region */}
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-2 flex flex-col gap-3.5">
            {profile.gamesPlayed === 0 && renderHowToPlay('mobile')}
            {/* Mode Content */}
            {selectedMode === 'bot' ? (
              <div className="flex flex-col gap-3.5">
                {/* Swipeable Horizontal Bot Carousel */}
                <div className="-mx-4">
                  <div
                    ref={carouselRef}
                    onScroll={handleCarouselScroll}
                    data-testid="bot-carousel"
                    className="flex items-stretch gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar px-4 py-0.5"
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
                          className={`ui-press snap-center shrink-0 w-[82vw] max-w-[320px] rounded-2xl p-4 text-left cursor-pointer ${
                            isActive
                              ? 'bg-[#1B2133] ring-1 ring-[#D4AF37]/50'
                              : 'bg-[#141824] ring-1 ring-white/[0.08] opacity-80'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <WizardAvatar botId={bot.id} size={46} className="shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2 min-w-0">
                                <span className="text-[15px] font-semibold text-[#F4EFE6] truncate">
                                  {bot.title}
                                </span>
                                {unlocked && (
                                  <Award
                                    className="w-4 h-4 text-[#D4AF37] shrink-0"
                                    aria-label="Defeated badge unlocked"
                                  />
                                )}
                              </div>
                              <div className="mt-1 flex items-center gap-2 min-w-0">
                                <span
                                  className="inline-flex items-center px-2 py-0.5 rounded-lg bg-[#0B0D14] ring-1 ring-white/[0.08] text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0"
                                  style={{ color: bot.accentColor }}
                                >
                                  {bot.eloLabel}
                                </span>
                                <span className="text-[13px] text-[#9AA3B5] truncate">
                                  {bot.name}
                                </span>
                              </div>
                            </div>
                          </div>
                          <p className="mt-2.5 text-[13px] text-[#9AA3B5] leading-snug line-clamp-2">
                            {bot.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Carousel Position Indicator */}
                  <div className="mt-2.5 flex items-center justify-center gap-1.5" aria-hidden="true">
                    {BOT_TIERS.map((bot) => {
                      const isActive = bot.id === selectedBotId;
                      return (
                        <span
                          key={bot.id}
                          className={`ui-segmented-pill h-1.5 w-4 rounded-full origin-center ${
                            isActive ? 'bg-[#D4AF37] opacity-100' : 'bg-white/25 opacity-50'
                          }`}
                          style={{
                            transform: isActive ? 'scaleX(1)' : 'scaleX(0.375)',
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Match Options Strip: White/Black (7) + Time-Turner (5) */}
                {renderMatchOptionsStrip()}

                {/* Offline Arcane Grand Prix 6-Wizard Tournament Card */}
                {(() => {
                  const gp = profile.grandPrix;
                  const gpStandings = gp ? computeGrandPrixStandings(gp) : null;
                  const gpPlayer = gpStandings?.find((r) => r.participant.isPlayer) ?? null;
                  const subtitle = !gp
                    ? '6-Wizard Round-Robin · 5 Rounds'
                    : gp.status === 'completed'
                      ? `Finished #${gpPlayer?.rank ?? 1} · ${formatGrandPrixPoints(gpPlayer?.points ?? 0)}/5 pts`
                      : `Round ${gp.currentRound}/${GRAND_PRIX_TOTAL_ROUNDS} · Ranked #${gpPlayer?.rank ?? 1} · ${formatGrandPrixPoints(gpPlayer?.points ?? 0)} pts`;
                  return (
                    <button
                      type="button"
                      onClick={onOpenGrandPrix}
                      data-testid="grand-prix-card-mobile"
                      className="ui-press w-full min-h-[58px] px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-[#1E1A10] via-[#171A26] to-[#141824] ring-1 ring-[#D4AF37]/40 hover:ring-[#D4AF37]/65 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/45 flex items-center justify-center shrink-0">
                          <Trophy className="w-4 h-4 text-[#D4AF37]" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[14px] font-bold text-[#F4EFE6] truncate">
                              Arcane Grand Prix
                            </span>
                            {profile.grandPrixTrophies > 0 && (
                              <span
                                data-testid="grand-prix-trophies-badge"
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#D4AF37]/20 text-[11px] font-bold tabular-nums text-[#F7DF84] shrink-0"
                              >
                                <Crown className="w-3 h-3 text-[#D4AF37]" />
                                {profile.grandPrixTrophies}
                              </span>
                            )}
                          </div>
                          <div className="text-[12px] text-[#9AA3B5] tabular-nums truncate">
                            {subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 px-3 py-1.5 rounded-xl bg-[#D4AF37]/18 ring-1 ring-[#D4AF37]/45 text-[12px] font-semibold text-[#F7DF84] whitespace-nowrap">
                        {gp && gp.status === 'active' ? 'Standings' : 'Enter'}
                      </span>
                    </button>
                  );
                })()}
              </div>
            ) : selectedMode === 'tower' ? (
              <div className="flex flex-col gap-3.5" data-testid="mobile-tower-panel">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <h2 className="text-[15px] font-semibold text-[#F4EFE6] truncate">
                    Wizard&apos;s Tower
                  </h2>
                  <span className="text-[13px] tabular-nums text-[#9AA3B5] whitespace-nowrap shrink-0">
                    Floor {towerProgress.highestUnlockedFloor}/6 · {collectedFinishCount}/6 Finishes
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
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
                        className={`ui-press rounded-xl p-2.5 text-left min-h-[78px] flex flex-col justify-between ${
                          !unlocked
                            ? 'bg-[#141824]/60 opacity-45 cursor-not-allowed ring-1 ring-white/[0.06]'
                            : isSelected
                              ? 'bg-[#1B2133] ring-1 ring-[#D4AF37]/50 cursor-pointer'
                              : 'bg-[#141824] ring-1 ring-white/[0.08] cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="tabular-nums text-[12px] font-semibold text-[#D4AF37]">
                            Floor {fl.floor}
                          </span>
                          {!unlocked ? (
                            <Lock className="w-3.5 h-3.5 text-[#9AA3B5] shrink-0" />
                          ) : trialCleared ? (
                            <Crown className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-label="Trial Cleared" />
                          ) : cleared ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399] shrink-0" aria-label="Floor Cleared" />
                          ) : (
                            <span
                              className="w-2.5 h-2.5 rounded-full ring-1 ring-white/25 shrink-0"
                              style={{ background: reward.swatchGradient }}
                            />
                          )}
                        </div>
                        <div className="mt-1.5 min-w-0">
                          <div className="text-[13px] font-semibold text-[#F4EFE6] truncate">
                            {flBot.title}
                          </div>
                          <div className="text-[12px] text-[#9AA3B5] truncate">{reward.name}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Floor Summary + Optional Trial Toggle */}
                <div className="rounded-2xl bg-[#141824] ring-1 ring-white/[0.08] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3 min-w-0">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <WizardAvatar botId={activeTowerBot.id} size={42} className="shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[15px] font-semibold text-[#F4EFE6] truncate">
                          Floor {activeTowerFloorSpec.floor}: {activeTowerFloorSpec.realmTitle}
                        </div>
                        <div className="text-[13px] text-[#9AA3B5] truncate">
                          Unlocks <span className="text-[#D4AF37] font-medium">{activeTowerReward.name}</span>
                        </div>
                      </div>
                    </div>
                    <span
                      className="w-6 h-6 rounded-full ring-1 ring-white/25 shrink-0"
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
                      className={`ui-press w-full min-h-[48px] px-3.5 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 cursor-pointer ${
                        towerTrialEnabled
                          ? 'bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/50'
                          : 'bg-[#0B0D14] ring-1 ring-white/[0.08]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-semibold text-[#F4EFE6] truncate">
                          Trial: {activeTowerFloorSpec.trial.name}
                        </div>
                        <div className="text-[12px] text-[#9AA3B5] truncate">
                          {activeTowerFloorSpec.trial.description}
                        </div>
                      </div>
                      <span
                        className={`text-[12px] font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                          towerTrialEnabled
                            ? 'bg-[#D4AF37] text-[#0B0D14]'
                            : 'bg-[#1B2133] text-[#9AA3B5]'
                        }`}
                      >
                        {towerTrialEnabled ? 'Active' : 'Off'}
                      </span>
                    </button>
                  )}

                  {renderCompetitiveOptionsRow('tower')}
                </div>
              </div>
            ) : selectedMode === 'whatsapp_rivalry' ? (
              <div
                className="rounded-2xl bg-[#141824] ring-1 ring-white/[0.08] p-4 text-left space-y-3.5"
                data-testid="mobile-whatsapp-panel"
              >
                <div>
                  <h2 className="text-[18px] font-semibold text-[#F4EFE6] leading-snug">
                    Play a Friend
                  </h2>
                  <p className="mt-1 text-[13px] text-[#9AA3B5] leading-relaxed">
                    Play live together, or take turns over WhatsApp whenever you each have a minute.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block min-w-0">
                    <span className="text-[13px] font-medium text-[#9AA3B5]">Your Name</span>
                    <input
                      type="text"
                      maxLength={28}
                      value={playerName}
                      onChange={(e) => onChangePlayerName(e.target.value)}
                      placeholder="Your name"
                      data-testid="mobile-player-name-input"
                      className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.1] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#9AA3B5]/60"
                    />
                  </label>
                  <label className="block min-w-0">
                    <span className="text-[13px] font-medium text-[#9AA3B5]">Friend&apos;s Name</span>
                    <input
                      type="text"
                      maxLength={28}
                      value={friendName}
                      onChange={(e) => onChangeFriendName(e.target.value)}
                      placeholder="e.g. Sam"
                      data-testid="mobile-friend-name-input"
                      className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.1] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#9AA3B5]/60"
                    />
                  </label>
                </div>

                {/* Pick White or Black */}
                <div
                  className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.08]"
                  role="group"
                  aria-label="Choose Your Side for WhatsApp Rivalry"
                >
                  {(['w', 'b'] as const).map((c) => {
                    const active = playerColor === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => onSelectColor(c)}
                        aria-pressed={active}
                        className={`ui-press min-h-[44px] px-2 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#1E2436] text-[#F4EFE6] ring-1 ring-[#D4AF37]/45'
                            : 'text-[#9AA3B5] hover:text-[#F4EFE6]'
                        }`}
                      >
                        <span aria-hidden="true">{c === 'w' ? '♔' : '♚'}</span>
                        <span>{c === 'w' ? 'White (Move 1)' : 'Black (Invite)'}</span>
                      </button>
                    );
                  })}
                </div>

                {renderLiveCard('mobile')}

                <RivalryScoreboard
                  rivals={profile.rivals}
                  friendName={friendName}
                  onSelectFriend={onChangeFriendName}
                  onSaveFriend={onSaveFriend}
                  compact
                />
              </div>
            ) : selectedMode === 'pass_and_play' ? (
              <div
                className="rounded-2xl bg-[#141824] ring-1 ring-white/[0.08] p-4 text-left space-y-3.5"
                data-testid="mobile-pass-panel"
              >
                <div>
                  <h2 className="text-[18px] font-semibold text-[#F4EFE6] leading-snug">
                    Pass &amp; Play
                  </h2>
                  <p className="mt-1 text-[13px] text-[#9AA3B5] leading-relaxed">
                    Two players on one device with automatic board flip, full FIDE rules, and local rivalry tracking.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block min-w-0">
                    <span className="text-[13px] font-medium text-[#9AA3B5]">White (You)</span>
                    <input
                      type="text"
                      maxLength={28}
                      value={playerName}
                      onChange={(e) => onChangePlayerName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.1] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#9AA3B5]/60"
                    />
                  </label>
                  <label className="block min-w-0">
                    <span className="text-[13px] font-medium text-[#9AA3B5]">Black (Friend)</span>
                    <input
                      type="text"
                      maxLength={28}
                      value={friendName}
                      onChange={(e) => onChangeFriendName(e.target.value)}
                      placeholder="Friend's name"
                      className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.1] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#9AA3B5]/60"
                    />
                  </label>
                </div>

                <TimeControlPicker value={timeControl} onChange={onChangeTimeControl} testId="pass-clock" />

                <RivalryScoreboard
                  rivals={profile.rivals}
                  friendName={friendName}
                  onSelectFriend={onChangeFriendName}
                  onSaveFriend={onSaveFriend}
                  compact
                />
              </div>
            ) : (
              <div className="rounded-2xl bg-[#141824] ring-1 ring-white/[0.08] p-4 text-left space-y-1.5">
                <h2 className="text-[18px] font-semibold text-[#F4EFE6] leading-snug">
                  Analysis Board
                </h2>
                <p className="text-[13px] text-[#9AA3B5] leading-relaxed">
                  Explore openings, sacrifices, and endgames freely for both sides with live centipawn evaluation, best-move arrows, and Threat Radar.
                </p>
              </div>
            )}

            {/* E. Structured 2-Row Daily Puzzle / Vault / Dojo Card (Zero Overlaps) */}
            {profile.gamesPlayed > 0 && renderHowToPlay('mobile')}
            {renderTrainingQuickCard('mobile')}
          </div>

          {/* Sticky Bottom Thumb-Zone Footer (padded with env(safe-area-inset-bottom)) */}
          <div className="shrink-0 px-4 pt-2.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-[#0B0D14] border-t border-white/[0.08] flex flex-col short:flex-row-reverse gap-2">
            {renderRejoinLive('mobile')}
            {savedGame && (
              <button
                type="button"
                onClick={onResumeMatch}
                data-testid="resume-saved-match"
                className="ui-press w-full min-h-[44px] px-4 rounded-xl bg-[#141824] hover:bg-[#1B2133] ring-1 ring-[#D4AF37]/35 text-[#F4EFE6] font-medium text-[14px] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span className="tabular-nums">
                  Resume Match ({Math.ceil(savedGame.moves.length / 2)} {savedGame.moves.length > 2 ? 'moves' : 'move'})
                </span>
              </button>
            )}

            <button
              type="button"
              data-start="true"
              onClick={handlePrimaryCta}
              className="ui-press w-full min-h-[52px] px-5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B0D14] font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_12px_32px_rgba(212,175,55,0.25)] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span className="truncate">{primaryCtaLabel}</span>
            </button>
            {selectedMode !== 'whatsapp_rivalry' && (
              <button
                type="button"
                onClick={() => onSelectMode('whatsapp_rivalry')}
                className="ui-press w-full min-h-[44px] px-4 rounded-xl bg-[#141824] hover:bg-[#1B2133] ring-1 ring-[#25D366]/45 text-[#F4EFE6] font-semibold text-[14px] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                <span>Challenge a friend on WhatsApp</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* ===================================================================== */}
      {/* DESKTOP LOBBY (>= lg): Balanced 12-Col Composition over 3D Stage      */}
      {/* ===================================================================== */}
      <div className="hidden lg:grid flex-1 min-h-0 w-full max-w-6xl mx-auto px-6 py-4 grid-cols-12 gap-8 items-center">
        {/* Left Hero Lockup + Primary CTA + Clean 2-Row Training Card */}
        <div className="pointer-events-auto col-span-5 flex flex-col items-start text-left gap-4">
          <div className="flex flex-col items-start">
            <ArcaneTitleCrest className="w-14 h-14 mb-3 drop-shadow-[0_10px_28px_rgba(0,0,0,0.75)]" />
            <h1 className="font-display text-5xl font-bold text-[#F4EFE6] leading-[1.06] [text-wrap:balance] drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
              ARCANE GAMBIT
            </h1>
            <p className="mt-1.5 text-[15px] font-medium text-[#D4AF37]">
              3D Wizard&apos;s Chess
            </p>
            <p className="mt-3 text-[15px] text-[#C8CFDC] max-w-md leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.88)]">
              Carved obsidian and ivory Staunton chess with a 6-floor Wizard&apos;s Tower climb, collectible 3D finishes, and real-time tactical radar.
            </p>
          </div>

          <div className="w-full max-w-sm flex flex-col gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={handlePrimaryCta}
              className="ui-press w-full min-h-[52px] px-6 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B0D14] font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_14px_34px_rgba(212,175,55,0.28)] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span className="truncate">{primaryCtaLabel}</span>
            </button>
            {selectedMode !== 'whatsapp_rivalry' && (
              <button
                type="button"
                onClick={() => onSelectMode('whatsapp_rivalry')}
                className="ui-press w-full min-h-[48px] px-4 rounded-xl bg-[#141824] hover:bg-[#1B2133] ring-1 ring-[#25D366]/45 text-[#F4EFE6] font-semibold text-[14px] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                <span>Challenge a friend on WhatsApp</span>
              </button>
            )}

            {renderRejoinLive('desktop')}
            {savedGame && (
              <button
                type="button"
                onClick={onResumeMatch}
                className="ui-press w-full min-h-[48px] px-5 rounded-xl bg-[#141824] hover:bg-[#1B2133] ring-1 ring-white/[0.08] text-[#F4EFE6] font-medium text-[14px] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span className="tabular-nums">
                  Resume Match ({Math.ceil(savedGame.moves.length / 2)} {savedGame.moves.length > 2 ? 'moves' : 'move'})
                </span>
              </button>
            )}
          </div>

          <div className="w-full max-w-sm space-y-3">
            {renderHowToPlay('desktop')}
            {renderTrainingQuickCard('desktop')}
          </div>
        </div>

        {/* Right Obsidian Command Deck */}
        <div className="pointer-events-auto col-span-7 lobby-glass-panel rounded-3xl p-5 flex flex-col gap-4 max-h-[82dvh] overflow-y-auto no-scrollbar">
          {renderModeNavTabs('desktop')}

          {selectedMode === 'bot' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <h2 className="text-[18px] font-semibold text-[#F4EFE6] truncate">
                  Select Offline Opponent
                </h2>
                <span className="text-[13px] font-medium tabular-nums text-[#D4AF37] whitespace-nowrap shrink-0">
                  Tier {selectedBot.tier} · {selectedBot.eloLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {BOT_TIERS.map((bot) => {
                  const isSelected = bot.id === selectedBotId;
                  const unlocked = profile.unlockedBadges.includes(bot.id);
                  return (
                    <button
                      key={bot.id}
                      type="button"
                      onClick={() => onSelectBot(bot.id)}
                      aria-pressed={isSelected}
                      className={`ui-press flex items-start gap-3 p-3.5 rounded-2xl text-left cursor-pointer ${
                        isSelected
                          ? 'bg-[#1B2133] ring-1 ring-[#D4AF37]/50'
                          : 'bg-[#141824] ring-1 ring-white/[0.08] hover:bg-[#1B2133]/70'
                      }`}
                    >
                      <WizardAvatar botId={bot.id} size={44} className="shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5 min-w-0">
                          <span className="text-[15px] font-semibold text-[#F4EFE6] truncate">
                            {bot.title}
                          </span>
                          {unlocked && (
                            <Award
                              className="w-4 h-4 text-[#D4AF37] shrink-0"
                              aria-label="Defeated badge unlocked"
                            />
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-2 min-w-0">
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-lg bg-[#0B0D14] ring-1 ring-white/[0.08] text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0"
                            style={{ color: bot.accentColor }}
                          >
                            {bot.eloLabel}
                          </span>
                          <span className="text-[13px] text-[#9AA3B5] truncate">{bot.name}</span>
                        </div>
                        <p className="mt-1.5 text-[13px] text-[#9AA3B5] leading-snug line-clamp-2">
                          {bot.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Offline Arcane Grand Prix 6-Wizard Tournament Card */}
              {(() => {
                const gp = profile.grandPrix;
                const gpStandings = gp ? computeGrandPrixStandings(gp) : null;
                const gpPlayer = gpStandings?.find((r) => r.participant.isPlayer) ?? null;
                const subtitle = !gp
                  ? '6-Wizard Offline Round-Robin · 5 Rounds · Live Crosstable & Elo Sims'
                  : gp.status === 'completed'
                    ? `Tournament Complete · Finished #${gpPlayer?.rank ?? 1} (${formatGrandPrixPoints(gpPlayer?.points ?? 0)}/5 pts)`
                    : `Round ${gp.currentRound} of ${GRAND_PRIX_TOTAL_ROUNDS} · Currently #${gpPlayer?.rank ?? 1} (${formatGrandPrixPoints(gpPlayer?.points ?? 0)} pts)`;
                return (
                  <button
                    type="button"
                    onClick={onOpenGrandPrix}
                    data-testid="grand-prix-card-desktop"
                    className="ui-press w-full min-h-[64px] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#211C10] via-[#171B29] to-[#141824] ring-1 ring-[#D4AF37]/45 hover:ring-[#D4AF37]/70 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/50 flex items-center justify-center shrink-0">
                        <Trophy className="w-5 h-5 text-[#D4AF37]" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[15px] font-bold text-[#F4EFE6] truncate">
                            Arcane Grand Prix
                          </span>
                          {profile.grandPrixTrophies > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#D4AF37]/20 text-[11px] font-bold tabular-nums text-[#F7DF84] shrink-0">
                              <Crown className="w-3 h-3 text-[#D4AF37]" />
                              {profile.grandPrixTrophies}× Champion
                            </span>
                          )}
                        </div>
                        <div className="text-[12px] text-[#9AA3B5] tabular-nums truncate mt-0.5">
                          {subtitle}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 px-3.5 py-2 rounded-xl bg-[#D4AF37] text-[#0B0D14] text-[13px] font-bold whitespace-nowrap">
                      {gp && gp.status === 'active' ? 'Open Crosstable' : 'Enter Grand Prix'}
                    </span>
                  </button>
                );
              })()}

              <div className="pt-3.5 border-t border-white/[0.08]">{renderMatchOptionsStrip()}</div>
            </div>
          ) : selectedMode === 'tower' ? (
            <div className="space-y-4" data-testid="desktop-tower-panel">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <h2 className="text-[18px] font-semibold text-[#F4EFE6] truncate">
                  Wizard&apos;s Tower Campaign
                </h2>
                <span className="text-[13px] font-medium tabular-nums text-[#D4AF37] whitespace-nowrap shrink-0">
                  Floor {towerProgress.highestUnlockedFloor}/6 · {collectedFinishCount}/6 Finishes
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                      className={`ui-press flex items-center gap-3 p-3.5 rounded-2xl text-left min-h-[82px] ${
                        !unlocked
                          ? 'bg-[#141824]/60 opacity-45 cursor-not-allowed ring-1 ring-white/[0.06]'
                          : isSelected
                            ? 'bg-[#1B2133] ring-1 ring-[#D4AF37]/50 cursor-pointer'
                            : 'bg-[#141824] ring-1 ring-white/[0.08] hover:bg-[#1B2133]/70 cursor-pointer'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <WizardAvatar botId={flBot.id} size={42} />
                        <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-md bg-[#0B0D14] tabular-nums text-[12px] font-semibold text-[#D4AF37] ring-1 ring-[#D4AF37]/40 leading-none">
                          F{fl.floor}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5 min-w-0">
                          <span className="text-[15px] font-semibold text-[#F4EFE6] truncate">
                            {flBot.title}
                          </span>
                          {!unlocked ? (
                            <Lock className="w-4 h-4 text-[#9AA3B5] shrink-0" />
                          ) : trialCleared ? (
                            <Crown className="w-4 h-4 text-[#D4AF37] shrink-0" aria-label="Trial Cleared" />
                          ) : cleared ? (
                            <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" aria-label="Floor Cleared" />
                          ) : null}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-3 h-3 rounded-full ring-1 ring-white/25 shrink-0"
                            style={{ background: reward.swatchGradient }}
                            aria-hidden="true"
                          />
                          <span className="text-[13px] text-[#D4AF37] truncate font-medium">
                            {reward.name}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] text-[#9AA3B5] truncate">
                          {fl.trial ? `Trial: ${fl.trial.name}` : fl.realmTitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-3.5 border-t border-white/[0.08] space-y-3">
                {activeTowerFloorSpec.trial ? (
                  <button
                    type="button"
                    onClick={() => onToggleTowerTrial(!towerTrialEnabled)}
                    aria-pressed={towerTrialEnabled}
                    data-testid="desktop-tower-trial-toggle"
                    className={`ui-press w-full min-h-[54px] px-4 py-3 rounded-2xl text-left flex items-center justify-between gap-3 cursor-pointer ${
                      towerTrialEnabled
                        ? 'bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/50'
                        : 'bg-[#141824] ring-1 ring-white/[0.08] hover:bg-[#1B2133]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[14px] font-semibold text-[#F4EFE6]">
                        <span>Optional Trial · {activeTowerFloorSpec.trial.name}</span>
                        {towerProgress.trialClearedFloors.includes(activeTowerFloorSpec.floor) && (
                          <span className="text-[12px] text-[#34D399]">(Cleared)</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[13px] text-[#9AA3B5] leading-snug">
                        {activeTowerFloorSpec.trial.description}
                      </p>
                    </div>
                    <span
                      className={`text-[13px] font-semibold px-3 py-1.5 rounded-xl shrink-0 ${
                        towerTrialEnabled
                          ? 'bg-[#D4AF37] text-[#0B0D14]'
                          : 'bg-[#1B2133] text-[#9AA3B5]'
                      }`}
                    >
                      {towerTrialEnabled ? 'Active' : 'Off'}
                    </span>
                  </button>
                ) : (
                  <div className="rounded-2xl bg-[#141824] ring-1 ring-white/[0.08] px-4 py-3.5 text-[13px] text-[#9AA3B5]">
                    Defeat <strong className="text-[#F4EFE6]">Floor 1 ({activeTowerBot.title})</strong> to unlock Floor 2 and claim the{' '}
                    <strong className="text-[#D4AF37]">{activeTowerReward.name}</strong> 3D finish.
                  </div>
                )}

                {renderCompetitiveOptionsRow('tower')}
              </div>
            </div>
          ) : selectedMode === 'whatsapp_rivalry' ? (
            <div className="space-y-4" data-testid="desktop-whatsapp-panel">
              <div>
                <h2 className="text-[18px] font-semibold text-[#F4EFE6]">
                  Play a Friend
                </h2>
                <p className="mt-1 text-[13px] text-[#9AA3B5] leading-relaxed">
                  Play live together, or take turns over WhatsApp whenever you each have a minute.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block min-w-0">
                  <span className="text-[13px] font-medium text-[#9AA3B5]">Your Name</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={playerName}
                    onChange={(e) => onChangePlayerName(e.target.value)}
                    placeholder="Enter your name"
                    data-testid="desktop-player-name-input"
                    className="mt-1.5 w-full min-h-[46px] px-3.5 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.1] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#9AA3B5]/60"
                  />
                </label>
                <label className="block min-w-0">
                  <span className="text-[13px] font-medium text-[#9AA3B5]">Friend&apos;s Name</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={friendName}
                    onChange={(e) => onChangeFriendName(e.target.value)}
                    placeholder="e.g. Sam"
                    data-testid="desktop-friend-name-input"
                    className="mt-1.5 w-full min-h-[46px] px-3.5 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.1] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#9AA3B5]/60"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium text-[#9AA3B5]">Choose your side</span>
                <div
                  className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.08]"
                  role="group"
                  aria-label="Choose Piece Color"
                >
                  {(['w', 'b'] as const).map((c) => {
                    const active = playerColor === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => onSelectColor(c)}
                        aria-pressed={active}
                        className={`ui-press px-4 min-h-[44px] rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#1E2436] text-[#F4EFE6] ring-1 ring-[#D4AF37]/45'
                            : 'text-[#9AA3B5] hover:text-[#F4EFE6]'
                        }`}
                      >
                        <span aria-hidden="true">{c === 'w' ? '♔' : '♚'}</span>
                        <span>{c === 'w' ? 'White · Move 1' : 'Black · Invite'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {renderLiveCard('desktop')}

              <RivalryScoreboard
                rivals={profile.rivals}
                friendName={friendName}
                onSelectFriend={onChangeFriendName}
                onSaveFriend={onSaveFriend}
              />
            </div>
          ) : selectedMode === 'pass_and_play' ? (
            <div className="space-y-4" data-testid="desktop-pass-panel">
              <div>
                <h2 className="text-[18px] font-semibold text-[#F4EFE6]">Pass &amp; Play</h2>
                <p className="mt-1 text-[13px] text-[#9AA3B5] leading-relaxed">
                  Challenge a friend on one device with automatic board flipping between turns, full FIDE rules, and local head-to-head rivalry tracking.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block min-w-0">
                  <span className="text-[13px] font-medium text-[#9AA3B5]">White (You)</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={playerName}
                    onChange={(e) => onChangePlayerName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full min-h-[46px] px-3.5 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.1] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#9AA3B5]/60"
                  />
                </label>
                <label className="block min-w-0">
                  <span className="text-[13px] font-medium text-[#9AA3B5]">Black (Friend)</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={friendName}
                    onChange={(e) => onChangeFriendName(e.target.value)}
                    placeholder="e.g. Sam"
                    className="mt-1.5 w-full min-h-[46px] px-3.5 rounded-xl bg-[#0B0D14] ring-1 ring-white/[0.1] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37] outline-none text-[16px] text-[#F4EFE6] placeholder:text-[#9AA3B5]/60"
                  />
                </label>
              </div>

              <TimeControlPicker value={timeControl} onChange={onChangeTimeControl} testId="desktop-pass-clock" />

              <RivalryScoreboard
                rivals={profile.rivals}
                friendName={friendName}
                onSelectFriend={onChangeFriendName}
                onSaveFriend={onSaveFriend}
              />
            </div>
          ) : (
            <div className="space-y-2.5 py-2">
              <h2 className="text-[18px] font-semibold text-[#F4EFE6]">Analysis Board</h2>
              <p className="text-[15px] text-[#9AA3B5] leading-relaxed">
                Explore openings, sacrifices, and endgames freely for both sides. Live evaluation bar, tactical threat radar, and engine best-move arrows update after every move.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Quiet Control Hint */}
      <div className="hidden lg:block shrink-0 w-full max-w-6xl mx-auto text-center text-[13px] text-[#9AA3B5] pb-3">
        Tap pieces to move · Drag to orbit 3D camera · Enter to start
      </div>

      {/* iOS / Manual Install Guide Popover Modal */}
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
                <h3 id="lobby-pwa-guide-title" className="text-[18px] font-semibold text-[#F4EFE6]">
                  Install Arcane Gambit
                </h3>
                <p className="text-[13px] text-[#9AA3B5] mt-0.5">
                  Play 100% offline with zero internet connection
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                aria-label="Close install instructions"
                className="ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#9AA3B5] hover:text-[#F4EFE6] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-[15px] text-[#F4EFE6]">
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums text-[13px] text-[#D4AF37] font-bold mt-0.5">01.</span>
                  <span>
                    Tap the{' '}
                    <strong className="text-[#D4AF37] inline-flex items-center gap-1">
                      <Share className="w-3.5 h-3.5 inline" /> Share
                    </strong>{' '}
                    icon in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums text-[13px] text-[#D4AF37] font-bold mt-0.5">02.</span>
                  <span>
                    Scroll down and select <strong className="text-[#D4AF37]">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums text-[13px] text-[#D4AF37] font-bold mt-0.5">03.</span>
                  <span>
                    Tap <strong className="text-[#D4AF37]">Add</strong> to launch fullscreen offline anytime.
                  </span>
                </li>
              </ol>
            ) : (
              <p className="mt-4 text-[15px] text-[#9AA3B5] leading-relaxed">
                Open your browser menu and select{' '}
                <strong className="text-[#F4EFE6]">Install App</strong> or{' '}
                <strong className="text-[#F4EFE6]">Add to Home Screen</strong>. All 6 AI tiers, 3D models, and procedural audio run completely offline.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="ui-press mt-5 w-full min-h-[48px] rounded-xl bg-[#D4AF37] text-[#0B0D14] font-semibold text-[15px] hover:bg-[#E5C158] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
