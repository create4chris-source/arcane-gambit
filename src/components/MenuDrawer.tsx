import React, { useState } from 'react';
import type { Color } from 'chess.js';
import {
  Award,
  BarChart3,
  Castle,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Eye,
  Flag,
  FlipVertical2,
  History,
  Home,
  Lock,
  MessageCircle,
  Microscope,
  Palette,
  Play,
  Radar,
  RefreshCw,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { BOT_TIERS, getBotById } from '../chess/bots';
import {
  ARCHMAGE_PROFILE_BORDER_ID,
  CAMPAIGN_COMPLETION_BADGE_ID,
  CAMPAIGN_COMPLETION_BADGE_NAME,
  getTowerFloor,
  PIECE_FINISHES,
  TOWER_FLOORS,
} from '../chess/tower';
import type {
  GameMode,
  GuidedPlayMode,
  MatchSummary,
  PieceFinishId,
  PlayerProfile,
  ProfileBorderId,
  ThemeId,
  ViewMode,
} from '../chess/types';
import { getResultTitle } from '../chess/review';
import { getRivalAverageAccuracy } from '../chess/rivalry';
import { THEME_LIST } from '../services/themes';
import { BackupPanel } from './BackupPanel';
import { BottomSheet } from './BottomSheet';
import { ImportGamePanel } from './ImportGamePanel';
import { PWAInstallBanner } from './PWAInstallBanner';
import { SyncPanel } from './SyncPanel';
import type { SyncControls } from '../hooks/useSync';
import { RivalryScoreboard } from './RivalryScoreboard';
import { UpdateCheckButton } from './UpdateCheckButton';
import { WizardAvatar } from './WizardAvatar';

interface MenuDrawerProps {
  open: boolean;
  sync: SyncControls;
  onClose: () => void;
  profile: PlayerProfile;
  mode: GameMode;
  botId: string;
  playerColor: Color;
  playerName: string;
  friendName: string;
  onChangePlayerName: (name: string) => void;
  onChangeFriendName: (name: string) => void;
  onSaveFriend: (name: string) => void;
  towerFloor: number;
  towerTrialEnabled: boolean;
  rewindSealed?: boolean;
  radarSealed?: boolean;
  matchHistory: MatchSummary[];
  onSelectTheme: (theme: ThemeId) => void;
  onSelectPieceFinish: (finish: PieceFinishId) => void;
  onSelectProfileBorder: (border: ProfileBorderId) => void;
  onToggleMute: () => void;
  onToggleEvalBar: () => void;
  onToggleAutoFlip: () => void;
  onToggleTrainingMode: () => void;
  onToggleInstantPremoves: () => void;
  onToggleTouchMoveIronman: () => void;
  onChangeGuidedPlayMode: (mode: GuidedPlayMode) => void;
  onFlipBoard: () => void;
  onNewMatch: () => void;
  onSwitchGameMode: (nextMode: GameMode, nextBotId: string, nextColor: Color) => void;
  onStartTowerMode: (floor: number, trialEnabled: boolean) => void;
  onStartWhatsAppRivalry: (color: Color) => void;
  onReturnToTitle: () => void;
  onResignAndReview: () => void;
  onOpenHistoryReview: (summary: MatchSummary) => void;
  onSelectViewMode: (viewMode: ViewMode) => void;
  onImportReviewed: (summary: MatchSummary) => void;
  onOpenDnaDrawer?: () => void;
}

const MENU_TABS = ['settings', 'modes', 'themes', 'history'] as const;
const MODE_LIST: GameMode[] = ['bot', 'tower', 'whatsapp_rivalry', 'pass_and_play', 'analysis'];

export const MenuDrawer: React.FC<MenuDrawerProps> = ({
  open,
  sync,
  onClose,
  profile,
  mode,
  botId,
  playerColor,
  playerName,
  friendName,
  onChangePlayerName,
  onChangeFriendName,
  onSaveFriend,
  towerFloor,
  towerTrialEnabled,
  rewindSealed = false,
  radarSealed = false,
  matchHistory,
  onSelectTheme,
  onSelectPieceFinish,
  onSelectProfileBorder,
  onToggleMute,
  onToggleEvalBar,
  onToggleAutoFlip,
  onToggleTrainingMode,
  onToggleInstantPremoves,
  onToggleTouchMoveIronman,
  onChangeGuidedPlayMode,
  onFlipBoard,
  onNewMatch,
  onSwitchGameMode,
  onStartTowerMode,
  onStartWhatsAppRivalry,
  onReturnToTitle,
  onResignAndReview,
  onOpenHistoryReview,
  onSelectViewMode,
  onImportReviewed,
  onOpenDnaDrawer,
}) => {
  const [tab, setTab] = useState<(typeof MENU_TABS)[number]>('settings');
  // A live game is started from the Rivals tab
  const listedMode: GameMode = mode === 'live' ? 'whatsapp_rivalry' : mode;
  const [draftMode, setDraftMode] = useState<GameMode>(listedMode);
  const [draftBotId, setDraftBotId] = useState<string>(botId);
  const [draftColor, setDraftColor] = useState<Color>(playerColor);
  const [draftTowerFloor, setDraftTowerFloor] = useState<number>(towerFloor);
  const [draftTowerTrial, setDraftTowerTrial] = useState<boolean>(towerTrialEnabled);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeTabIdx = Math.max(0, MENU_TABS.indexOf(tab));
  const draftModeIdx = Math.max(0, MODE_LIST.indexOf(draftMode));
  const draftColorIdx = draftColor === 'w' ? 0 : 1;
  const draftFloorSpec = getTowerFloor(draftTowerFloor);

  const handleCopyPgn = (m: MatchSummary) => {
    navigator.clipboard?.writeText(m.pgn).catch(() => {});
    setCopiedId(m.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const tabBar = (
    <div className="px-4 py-2 bg-[#0B0D14]/90 border-b border-white/8" role="tablist" aria-label="Sanctuary Sections">
      <div className="relative grid grid-cols-4">
        <span
          aria-hidden="true"
          className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/4 rounded-xl bg-[#1D2335] shadow-[0_0_0_1px_rgba(212,175,55,0.35)]"
          style={{ transform: `translate3d(${activeTabIdx * 100}%, 0, 0)` }}
        />
        {(
          [
            { id: 'settings', label: 'Settings', icon: SlidersHorizontal },
            { id: 'modes', label: 'Modes', icon: Swords },
            { id: 'themes', label: 'Themes', icon: Palette },
            { id: 'history', label: 'Chronicle', icon: History },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              if (id === 'modes') {
                setDraftMode(listedMode);
                setDraftBotId(botId);
                setDraftColor(playerColor);
                setDraftTowerFloor(towerFloor);
                setDraftTowerTrial(towerTrialEnabled);
              }
            }}
            className={`ui-press relative z-10 flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl text-[11px] sm:text-xs font-medium cursor-pointer whitespace-nowrap ${
              tab === id ? 'text-[#E8C967]' : 'text-[#A9B1C2] hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      ariaLabel="Game Settings, Modes, Themes and History"
      testId="menu-bottom-sheet"
      title="Arcane Sanctuary"
      subtitle={
        <span className="font-mono-chess tabular-nums">
          Elo {profile.elo} · {profile.wins}W / {profile.draws}D / {profile.losses}L
        </span>
      }
      subHeader={tabBar}
    >
      <div className="space-y-4">
        {tab === 'settings' && (
          <>
            {onOpenDnaDrawer && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDnaDrawer();
                }}
                data-testid="menu-open-dna-btn"
                className="ui-press w-full flex items-center justify-between min-h-[48px] px-4 rounded-xl bg-[#1A2032] hover:bg-[#222A40] shadow-[0_0_0_1px_rgba(212,175,55,0.3)] text-sm font-medium text-[#F3EFE6] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Radar className="w-4 h-4 text-[#E8C967]" />
                  <span>Wizard’s DNA Profile</span>
                </span>
                <span className="font-mono-chess tabular-nums text-xs text-[#E8C967]">
                  {profile.elo} Elo
                </span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onFlipBoard();
                  onClose();
                }}
                className="ui-press flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#22293D] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-sm font-medium text-[#F3EFE6] cursor-pointer"
              >
                <FlipVertical2 className="w-4 h-4 text-[#D4AF37]" />
                <span>Flip Board</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                className="ui-press flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#22293D] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-sm font-medium text-[#F3EFE6] cursor-pointer"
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
                disabled={radarSealed}
                onClick={onToggleEvalBar}
                className={`ui-press flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl text-sm font-medium ${
                  radarSealed
                    ? 'bg-[#121622] text-[#667085] shadow-[0_0_0_1px_rgba(255,255,255,0.05)] cursor-not-allowed'
                    : 'bg-[#1A1F2E] hover:bg-[#22293D] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-[#F3EFE6] cursor-pointer'
                }`}
              >
                {radarSealed ? (
                  <Lock className="w-4 h-4 text-[#5C8BB0]/80" />
                ) : (
                  <BarChart3 className="w-4 h-4 text-[#5C8BB0]" />
                )}
                <span>{radarSealed ? 'Eval: Sealed' : `Eval Bar: ${profile.preferences.showEvalBar ? 'On' : 'Off'}`}</span>
              </button>

              <button
                type="button"
                disabled={rewindSealed}
                onClick={onToggleTrainingMode}
                className={`ui-press flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl text-sm font-medium ${
                  rewindSealed
                    ? 'bg-[#121622] text-[#667085] shadow-[0_0_0_1px_rgba(255,255,255,0.05)] cursor-not-allowed'
                    : 'bg-[#1A1F2E] hover:bg-[#22293D] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-[#F3EFE6] cursor-pointer'
                }`}
              >
                {rewindSealed ? (
                  <Lock className="w-4 h-4 text-[#CA3431]/80" />
                ) : (
                  <RefreshCw className="w-4 h-4 text-[#1BADA6]" />
                )}
                <span>{rewindSealed ? 'Rewind: Sealed' : `Rewind: ${profile.preferences.trainingMode ? 'On' : 'Off'}`}</span>
              </button>
            </div>

            <div className="pt-2 border-t border-white/8 space-y-2">
              <h3 className="text-[13px] font-semibold text-[#F4EFE6]">Graphics</h3>
              <div role="group" aria-label="Graphics" className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: '3d', label: '3D board', note: 'Full effects' },
                    { id: '2d', label: 'Lite', note: 'Flat board, saves battery' },
                  ] as const
                ).map(({ id, label, note }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={profile.preferences.viewMode === id}
                    onClick={() => onSelectViewMode(id)}
                    data-testid={`graphics-${id}`}
                    className={`ui-press min-h-[54px] px-3 py-2 rounded-xl text-left cursor-pointer ${
                      profile.preferences.viewMode === id
                        ? 'bg-[#D4AF37]/16 ring-1 ring-[#D4AF37]/50'
                        : 'bg-[#1A1F2E] hover:bg-[#22293D] ring-1 ring-white/[0.08]'
                    }`}
                  >
                    <div className="text-[14px] font-semibold text-[#F4EFE6]">{label}</div>
                    <div className="text-[12px] text-[#9AA3B5]">{note}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Guided Play — Sixth-Sense Training Dial */}
            <div className="pt-2 border-t border-white/8 space-y-2">
              <div className="text-[12px] font-semibold text-[#9AA3B5] px-0.5">
                Training Settings · Sixth-Sense
              </div>

              <div
                className={`rounded-xl p-3 space-y-2.5 ${
                  profile.preferences.guidedPlayMode !== 'off'
                    ? 'bg-[#D4AF37]/12 ring-1 ring-[#D4AF37]/45'
                    : 'bg-[#1A1F2E] ring-1 ring-white/[0.08]'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    onChangeGuidedPlayMode(
                      profile.preferences.guidedPlayMode === 'off' ? 'nudge' : 'off',
                    )
                  }
                  aria-pressed={profile.preferences.guidedPlayMode !== 'off'}
                  data-testid="settings-toggle-guided-play"
                  className="ui-press w-full min-h-[44px] text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <Eye
                      className={`w-4 h-4 shrink-0 ${
                        profile.preferences.guidedPlayMode !== 'off'
                          ? 'text-[#F7DF84]'
                          : 'text-[#9AA3B5]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[#F4EFE6] truncate">
                        Guided Play · Sixth-Sense
                      </div>
                      <div className="text-[12px] text-[#9AA3B5] truncate">
                        Sense critical 1–2 move cliffs before moving
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[12px] font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                      profile.preferences.guidedPlayMode !== 'off'
                        ? 'bg-[#D4AF37] text-[#0B0D14]'
                        : 'bg-[#0B0D14] text-[#9AA3B5]'
                    }`}
                  >
                    {profile.preferences.guidedPlayMode !== 'off' ? 'On' : 'Off'}
                  </span>
                </button>

                <div
                  role="radiogroup"
                  aria-label="Guided Play Assistance Level"
                  className="grid grid-cols-2 gap-2"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={profile.preferences.guidedPlayMode === 'nudge'}
                    data-testid="guided-dial-nudge"
                    onClick={() => onChangeGuidedPlayMode('nudge')}
                    className={`ui-press min-h-[48px] px-2.5 py-2 rounded-lg text-left cursor-pointer ${
                      profile.preferences.guidedPlayMode === 'nudge'
                        ? 'bg-[#D4AF37]/20 ring-1 ring-[#D4AF37]/70 text-[#F7DF84]'
                        : 'bg-[#0B0D14]/70 hover:bg-[#141824] ring-1 ring-white/[0.08] text-[#C8CFDC]'
                    }`}
                  >
                    <div className="text-[12px] font-semibold leading-tight">Nudge Only</div>
                    <div className="text-[11px] text-[#9AA3B5] leading-snug mt-0.5">
                      Alert pill on sharp tactics
                    </div>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={profile.preferences.guidedPlayMode === 'aura'}
                    data-testid="guided-dial-aura"
                    onClick={() => onChangeGuidedPlayMode('aura')}
                    className={`ui-press min-h-[48px] px-2.5 py-2 rounded-lg text-left cursor-pointer ${
                      profile.preferences.guidedPlayMode === 'aura'
                        ? 'bg-[#D4AF37]/20 ring-1 ring-[#D4AF37]/70 text-[#F7DF84]'
                        : 'bg-[#0B0D14]/70 hover:bg-[#141824] ring-1 ring-white/[0.08] text-[#C8CFDC]'
                    }`}
                  >
                    <div className="text-[12px] font-semibold leading-tight">Guided Aura</div>
                    <div className="text-[11px] text-[#9AA3B5] leading-snug mt-0.5">
                      Softly glows key piece
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Competitive Gameplay Options: Instant Premoves & Touch-Move Ironman */}
            <div className="pt-2 border-t border-white/8 space-y-2">
              <div className="text-[12px] font-semibold text-[#9AA3B5] px-0.5">
                Competitive Rules
              </div>

              <button
                type="button"
                onClick={onToggleInstantPremoves}
                aria-pressed={profile.preferences.instantPremoves}
                data-testid="settings-toggle-premoves"
                className={`ui-press w-full min-h-[54px] px-3.5 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 cursor-pointer ${
                  profile.preferences.instantPremoves
                    ? 'bg-[#E11D48]/14 ring-1 ring-[#F43F5E]/45'
                    : 'bg-[#1A1F2E] hover:bg-[#22293D] ring-1 ring-white/[0.08]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <Zap
                    className={`w-4 h-4 shrink-0 ${
                      profile.preferences.instantPremoves ? 'text-[#FB7185]' : 'text-[#9AA3B5]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#F4EFE6] truncate">
                      Instant Premoves
                    </div>
                    <div className="text-[12px] text-[#9AA3B5] truncate">
                      Queue 1 move while bot thinks
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[12px] font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                    profile.preferences.instantPremoves
                      ? 'bg-[#E11D48] text-white'
                      : 'bg-[#0B0D14] text-[#9AA3B5]'
                  }`}
                >
                  {profile.preferences.instantPremoves ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleTouchMoveIronman}
                aria-pressed={profile.preferences.touchMoveIronman}
                data-testid="settings-toggle-ironman"
                className={`ui-press w-full min-h-[54px] px-3.5 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 cursor-pointer ${
                  profile.preferences.touchMoveIronman
                    ? 'bg-[#D4AF37]/16 ring-1 ring-[#D4AF37]/50'
                    : 'bg-[#1A1F2E] hover:bg-[#22293D] ring-1 ring-white/[0.08]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <Shield
                    className={`w-4 h-4 shrink-0 ${
                      profile.preferences.touchMoveIronman ? 'text-[#D4AF37]' : 'text-[#9AA3B5]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#F4EFE6] truncate">
                      Touch-Move Ironman
                    </div>
                    <div className="text-[12px] text-[#9AA3B5] truncate">
                      Touched piece locks · Ironman Laurel
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[12px] font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                    profile.preferences.touchMoveIronman
                      ? 'bg-[#D4AF37] text-[#0B0D14]'
                      : 'bg-[#0B0D14] text-[#9AA3B5]'
                  }`}
                >
                  {profile.preferences.touchMoveIronman ? 'Active' : 'Off'}
                </span>
              </button>
            </div>

            {mode === 'pass_and_play' && (
              <button
                type="button"
                onClick={onToggleAutoFlip}
                className="ui-press w-full flex items-center justify-between min-h-[48px] px-4 rounded-xl bg-[#1A1F2E] hover:bg-[#22293D] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-sm text-[#F3EFE6] cursor-pointer"
              >
                <span>Auto-Flip Board (Pass &amp; Play)</span>
                <span className="font-mono-chess text-xs text-[#D4AF37]">
                  {profile.preferences.autoFlipPassAndPlay ? 'ENABLED' : 'OFF'}
                </span>
              </button>
            )}

            <div className="pt-2 border-t border-white/8 space-y-2.5">
              {mode !== 'live' && (
              <button
                type="button"
                onClick={() => {
                  onNewMatch();
                  onClose();
                }}
                className="ui-press w-full min-h-[48px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Restart Match</span>
              </button>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onResignAndReview();
                    onClose();
                  }}
                  className="ui-press min-h-[48px] px-3 rounded-xl bg-[#CA3431]/15 hover:bg-[#CA3431]/25 shadow-[0_0_0_1px_rgba(202,52,49,0.4)] text-[#FFB4B2] font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  <span>{mode === 'live' || mode === 'bot' || mode === 'tower' ? 'Resign' : 'End & Review'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onReturnToTitle();
                    onClose();
                  }}
                  className="ui-press min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#232A3D] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-[#F3EFE6] font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Home className="w-4 h-4 text-[#A9B1C2]" />
                  <span>Title Lobby</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-white/8 space-y-3">
              <SyncPanel sync={sync} currentElo={profile.elo} gamesHere={profile.gamesPlayed} />
              <BackupPanel currentElo={profile.elo} />
              <UpdateCheckButton />
              <PWAInstallBanner />
            </div>
          </>
        )}

        {tab === 'modes' && (
          <div className="space-y-3.5">
            {/* Mode Segmented Selector with GPU Sliding Pill */}
            <div className="p-1 rounded-2xl bg-[#0B0D14] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
              <div className="relative grid grid-cols-5">
                <span
                  aria-hidden="true"
                  className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/5 rounded-xl bg-[#1D2438] shadow-[0_0_0_1px_rgba(212,175,55,0.4)]"
                  style={{ transform: `translate3d(${draftModeIdx * 100}%, 0, 0)` }}
                />
                {(
                  [
                    { id: 'bot', label: 'Bots', icon: Swords },
                    { id: 'tower', label: 'Tower', icon: Castle },
                    { id: 'whatsapp_rivalry', label: 'Rivals', icon: MessageCircle },
                    { id: 'pass_and_play', label: 'Pass', icon: Users },
                    { id: 'analysis', label: 'Board', icon: Microscope },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDraftMode(id)}
                    className={`ui-press relative z-10 min-h-[44px] px-1 rounded-xl text-[10px] sm:text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                      draftMode === id ? 'text-[#E8C967]' : 'text-[#A9B1C2] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {draftMode === 'bot' ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {BOT_TIERS.map((b) => {
                    const selected = draftBotId === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setDraftBotId(b.id)}
                        aria-pressed={selected}
                        className={`ui-press flex items-center gap-2.5 p-2.5 rounded-xl text-left cursor-pointer ${
                          selected
                            ? 'bg-[#1D2438] shadow-[0_0_0_1px_rgba(212,175,55,0.55)]'
                            : 'bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.07)] hover:bg-[#171D2E]'
                        }`}
                      >
                        <WizardAvatar botId={b.id} size={36} className="shrink-0" />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-bold text-[#F3EFE6] truncate">
                            {b.title}
                          </div>
                          <div
                            className="font-mono-chess tabular-nums text-[10px] font-semibold"
                            style={{ color: b.accentColor }}
                          >
                            {b.eloLabel.toUpperCase()}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* White / Black GPU Sliding Pill */}
                <div className="p-1 rounded-2xl bg-[#0B0D14] shadow-[0_0_0_1px_rgba(255,255,255,0.07)]">
                  <div className="relative grid grid-cols-2">
                    <span
                      aria-hidden="true"
                      className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-xl bg-[#D4AF37]/22 shadow-[0_0_0_1px_rgba(212,175,55,0.5)]"
                      style={{ transform: `translate3d(${draftColorIdx * 100}%, 0, 0)` }}
                    />
                    {(['w', 'b'] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setDraftColor(c)}
                        aria-pressed={draftColor === c}
                        className={`ui-press relative z-10 min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                          draftColor === c ? 'text-[#F3EFE6]' : 'text-[#A9B1C2]'
                        }`}
                      >
                        <span aria-hidden="true">{c === 'w' ? '♔' : '♚'}</span>
                        <span>Play {c === 'w' ? 'White' : 'Black'}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : draftMode === 'tower' ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  {TOWER_FLOORS.map((fl) => {
                    const unlocked = fl.floor <= profile.towerProgress.highestUnlockedFloor;
                    const cleared = profile.towerProgress.clearedFloors.includes(fl.floor);
                    const trialCleared = profile.towerProgress.trialClearedFloors.includes(fl.floor);
                    const selected = draftTowerFloor === fl.floor;
                    const flBot = getBotById(fl.botId);
                    return (
                      <button
                        key={fl.floor}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          setDraftTowerFloor(fl.floor);
                          if (!fl.trial) setDraftTowerTrial(false);
                        }}
                        aria-pressed={selected}
                        className={`ui-press flex items-center gap-2.5 p-2.5 rounded-xl text-left ${
                          !unlocked
                            ? 'bg-[#0B0D14]/65 opacity-45 cursor-not-allowed shadow-[0_0_0_1px_rgba(255,255,255,0.05)]'
                            : selected
                              ? 'bg-[#1D2438] shadow-[0_0_0_1px_rgba(212,175,55,0.55)] cursor-pointer'
                              : 'bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.07)] hover:bg-[#171D2E] cursor-pointer'
                        }`}
                      >
                        <WizardAvatar botId={flBot.id} size={34} className="shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-display text-xs font-bold text-[#F3EFE6] truncate">
                              F{fl.floor} · {flBot.title}
                            </span>
                            {!unlocked ? (
                              <Lock className="w-3 h-3 text-[#768096] shrink-0" />
                            ) : trialCleared ? (
                              <Crown className="w-3.5 h-3.5 text-[#F6D365] shrink-0" />
                            ) : cleared ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#96BC4B] shrink-0" />
                            ) : null}
                          </div>
                          <div className="text-[10px] text-[#8D96AA] truncate">
                            {fl.trial ? `Trial: ${fl.trial.name}` : fl.realmTitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {draftFloorSpec.trial && (
                  <button
                    type="button"
                    onClick={() => setDraftTowerTrial((prev) => !prev)}
                    aria-pressed={draftTowerTrial}
                    className={`ui-press w-full min-h-[48px] px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 cursor-pointer ${
                      draftTowerTrial
                        ? 'bg-[#D4AF37]/16 shadow-[0_0_0_1px_rgba(212,175,55,0.52)]'
                        : 'bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        className="text-xs font-semibold"
                        style={{ color: draftFloorSpec.trial.accentColor }}
                      >
                        Trial: {draftFloorSpec.trial.name}
                      </div>
                      <div className="text-[11px] text-[#A9B1C2] truncate">
                        {draftFloorSpec.trial.description}
                      </div>
                    </div>
                    <span
                      className={`font-mono-chess text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                        draftTowerTrial ? 'bg-[#D4AF37] text-[#0B0D14]' : 'bg-white/8 text-[#A9B1C2]'
                      }`}
                    >
                      {draftTowerTrial ? 'ON' : 'OFF'}
                    </span>
                  </button>
                )}
              </div>
            ) : draftMode === 'whatsapp_rivalry' ? (
              <div className="space-y-3 rounded-xl bg-[#0F131E] p-3.5 shadow-[0_0_0_1px_rgba(255,255,255,0.07)]">
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[10px] font-medium text-[#A9B1C2]">Your Name</span>
                    <input
                      type="text"
                      maxLength={28}
                      value={playerName}
                      onChange={(e) => onChangePlayerName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1 w-full min-h-[40px] px-2.5 rounded-lg bg-[#0B0D14] shadow-[0_0_0_1px_rgba(255,255,255,0.1)] text-xs text-[#F3EFE6] outline-none focus:shadow-[0_0_0_1px_rgba(212,175,55,0.65)]"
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
                      className="mt-1 w-full min-h-[40px] px-2.5 rounded-lg bg-[#0B0D14] shadow-[0_0_0_1px_rgba(255,255,255,0.1)] text-xs text-[#F3EFE6] outline-none focus:shadow-[0_0_0_1px_rgba(212,175,55,0.65)]"
                    />
                  </label>
                </div>

                <div className="p-1 rounded-xl bg-[#0B0D14] shadow-[0_0_0_1px_rgba(255,255,255,0.07)]">
                  <div className="relative grid grid-cols-2">
                    <span
                      aria-hidden="true"
                      className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-lg bg-[#D4AF37]/22 shadow-[0_0_0_1px_rgba(212,175,55,0.5)]"
                      style={{ transform: `translate3d(${draftColorIdx * 100}%, 0, 0)` }}
                    />
                    {(['w', 'b'] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setDraftColor(c)}
                        aria-pressed={draftColor === c}
                        className={`ui-press relative z-10 min-h-[40px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          draftColor === c ? 'text-[#F3EFE6]' : 'text-[#A9B1C2]'
                        }`}
                      >
                        <span aria-hidden="true">{c === 'w' ? '♔' : '♚'}</span>
                        <span>{c === 'w' ? 'White (Move 1)' : 'Black (Invite)'}</span>
                      </button>
                    ))}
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
            ) : (
              <p className="text-xs text-[#A9B1C2] leading-relaxed rounded-xl bg-[#0F131E] p-3.5 shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
                {draftMode === 'pass_and_play'
                  ? 'Challenge a friend locally on this device with optional auto-flip between turns and live move accuracy analysis.'
                  : 'Explore openings, endgames, and lines for both sides freely with live centipawn evaluation and best-move arrows.'}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                if (draftMode === 'tower') {
                  onStartTowerMode(draftTowerFloor, draftTowerTrial);
                } else if (draftMode === 'whatsapp_rivalry') {
                  onStartWhatsAppRivalry(draftColor);
                } else {
                  onSwitchGameMode(draftMode, draftBotId, draftColor);
                }
                onClose();
              }}
              className="ui-press w-full min-h-[48px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {draftMode === 'tower'
                  ? draftFloorSpec.trial && draftTowerTrial
                    ? `Begin Floor ${draftFloorSpec.floor} Trial`
                    : `Ascend Floor ${draftFloorSpec.floor} · ${getBotById(draftFloorSpec.botId).title}`
                  : draftMode === 'whatsapp_rivalry'
                    ? 'Challenge Friend via Link'
                    : draftMode === 'bot'
                      ? `Start vs ${(BOT_TIERS.find((b) => b.id === draftBotId) ?? BOT_TIERS[2]).title}`
                      : draftMode === 'pass_and_play'
                        ? 'Start Pass & Play'
                        : 'Open Analysis Board'}
              </span>
            </button>
          </div>
        )}

        {tab === 'themes' && (
          <div className="space-y-4">
            {/* Collectible 3D Piece Finishes unlocked via Wizard's Tower */}
            <div className="space-y-2.5" data-testid="piece-finishes-section">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-[#E8C967] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Collectible 3D Piece Finishes</span>
                </h3>
                <span className="font-mono-chess tabular-nums text-[11px] text-[#A9B1C2]">
                  {Math.max(0, profile.towerProgress.unlockedFinishes.length - 1)}/6 Unlocked
                </span>
              </div>

              <div className="space-y-2">
                {PIECE_FINISHES.map((finish) => {
                  const unlocked =
                    finish.unlockFloor === null ||
                    profile.towerProgress.unlockedFinishes.includes(finish.id);
                  const active = profile.preferences.pieceFinish === finish.id;

                  return (
                    <button
                      key={finish.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onSelectPieceFinish(finish.id)}
                      aria-pressed={active}
                      data-testid={`piece-finish-${finish.id}`}
                      className={`ui-press w-full flex items-center justify-between gap-3 p-3 rounded-xl text-left ${
                        !unlocked
                          ? 'bg-[#0C1019] opacity-55 shadow-[0_0_0_1px_rgba(255,255,255,0.05)] cursor-not-allowed'
                          : active
                            ? 'bg-[#1D2436] shadow-[0_0_0_1px_rgba(212,175,55,0.65)] cursor-pointer'
                            : 'bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:bg-[#171D2E] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-8 h-8 rounded-full border border-white/25 shrink-0 flex items-center justify-center shadow-inner"
                          style={{ background: finish.swatchGradient }}
                        >
                          {!unlocked && <Lock className="w-3.5 h-3.5 text-[#F3EFE6]/90 drop-shadow" />}
                          {unlocked && active && <Check className="w-4 h-4 text-[#0B0D14] drop-shadow" />}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold text-[#F3EFE6] truncate">
                              {finish.name}
                            </span>
                            {finish.emissiveNote && unlocked && (
                              <span
                                className="text-[10px] font-mono-chess shrink-0"
                                style={{ color: finish.accentHex }}
                              >
                                · {finish.emissiveNote}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#A9B1C2] mt-0.5 truncate">
                            {unlocked
                              ? finish.subtitle
                              : `Defeat Tower Floor ${finish.unlockFloor} to unlock`}
                          </div>
                        </div>
                      </div>

                      {!unlocked && (
                        <span className="font-mono-chess text-[10px] text-[#768096] shrink-0 whitespace-nowrap">
                          Floor {finish.unlockFloor}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Board Environment Themes */}
            <div className="space-y-2.5 pt-3 border-t border-white/8">
              <div>
                <h3 className="text-xs font-semibold text-[#A9B1C2]">Board &amp; Lighting Themes</h3>
                <p className="text-[11px] text-[#768096] mt-0.5">
                  Instantly updates both 3D physical lighting/materials and 2D tournament palettes.
                </p>
              </div>
              {THEME_LIST.map((t) => {
                const active = profile.preferences.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTheme(t.id)}
                    aria-pressed={active}
                    data-testid={`theme-option-${t.id}`}
                    className={`ui-press w-full flex items-center justify-between gap-3 p-3.5 rounded-xl text-left cursor-pointer ${
                      active
                        ? 'bg-[#1D2436] shadow-[0_0_0_1px_rgba(212,175,55,0.65)]'
                        : 'bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:bg-[#171D2E]'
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
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-4">
            <ImportGamePanel
              onReviewed={(summary) => {
                onImportReviewed(summary);
                onClose();
              }}
            />
            {/* Wizard's Tower Campaign Mastery & Exclusive Profile Border */}
            {(() => {
              const hasCampaignBadge = profile.unlockedBadges.includes(CAMPAIGN_COMPLETION_BADGE_ID);
              const hasArchmageBorder = profile.unlockedProfileBorders.includes(ARCHMAGE_PROFILE_BORDER_ID);
              const archmageEquipped = profile.profileBorder === ARCHMAGE_PROFILE_BORDER_ID;
              const botBadgeCount = BOT_TIERS.filter((b) => profile.unlockedBadges.includes(b.id)).length;

              return (
                <>
                  <div className="space-y-2" data-testid="campaign-mastery-section">
                    <h3 className="text-xs font-semibold text-[#E8C967] flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-[#F6D365]" />
                      <span>Tower Mastery &amp; Profile Border</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {/* One-Time Campaign Completion Badge */}
                      <div
                        data-testid="campaign-completion-badge"
                        className={`flex items-center gap-2.5 p-3 rounded-xl text-xs ${
                          hasCampaignBadge
                            ? 'bg-gradient-to-br from-[#231C3A] to-[#1A1610] shadow-[0_0_0_1px_rgba(246,211,101,0.55)] text-[#F3EFE6]'
                            : 'bg-[#0E121B] shadow-[0_0_0_1px_rgba(255,255,255,0.06)] text-[#606A7E]'
                        }`}
                      >
                        <Crown
                          className={`w-4 h-4 shrink-0 ${
                            hasCampaignBadge ? 'text-[#F6D365]' : 'text-[#4A5264]'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{CAMPAIGN_COMPLETION_BADGE_NAME}</div>
                          <div className="text-[10px] opacity-80 truncate">
                            {hasCampaignBadge
                              ? 'Tower Apex Conquered · Earned'
                              : 'Conquer Floor 6 to earn'}
                          </div>
                        </div>
                      </div>

                      {/* Exclusive Archmage Profile Border Toggle */}
                      <button
                        type="button"
                        disabled={!hasArchmageBorder}
                        onClick={() =>
                          onSelectProfileBorder(
                            archmageEquipped ? 'default' : ARCHMAGE_PROFILE_BORDER_ID,
                          )
                        }
                        aria-pressed={archmageEquipped}
                        data-testid="archmage-border-toggle"
                        className={`ui-press flex items-center justify-between gap-2 p-3 rounded-xl text-left text-xs min-h-[52px] ${
                          !hasArchmageBorder
                            ? 'bg-[#0E121B] shadow-[0_0_0_1px_rgba(255,255,255,0.06)] text-[#606A7E] cursor-not-allowed'
                            : archmageEquipped
                              ? 'bg-gradient-to-r from-[#241B3E] via-[#171A2C] to-[#2B1F0B] shadow-[0_0_0_1px_rgba(246,211,101,0.7)] text-[#F3EFE6] cursor-pointer'
                              : 'bg-[#121726] shadow-[0_0_0_1px_rgba(255,255,255,0.1)] text-[#D6DBE6] hover:bg-[#192033] cursor-pointer'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold truncate">Archmage Border</div>
                          <div className="text-[10px] opacity-80 truncate">
                            {!hasArchmageBorder
                              ? 'Locked · Floor 6 Reward'
                              : archmageEquipped
                                ? 'Equipped on Profile'
                                : 'Tap to equip border'}
                          </div>
                        </div>
                        {!hasArchmageBorder ? (
                          <Lock className="w-3.5 h-3.5 shrink-0 text-[#4A5264]" />
                        ) : (
                          <span
                            className={`font-mono-chess text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 whitespace-nowrap ${
                              archmageEquipped
                                ? 'bg-[#F6D365] text-[#0B0D14]'
                                : 'bg-white/10 text-[#A9B1C2]'
                            }`}
                          >
                            {archmageEquipped ? 'ACTIVE' : 'EQUIP'}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Local Head-to-Head Rivalries */}
                  {profile.rivals.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold text-[#A9B1C2] mb-2">
                        Head-to-Head Rivalries ({profile.rivals.length})
                      </h3>
                      <div className="space-y-1.5">
                        {profile.rivals.map((r) => (
                          <div
                            key={r.id}
                            className="p-2.5 rounded-xl bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.07)] flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-[#F3EFE6] truncate">{r.name}</div>
                              <div className="font-mono-chess tabular-nums text-[10px] text-[#A9B1C2] mt-0.5">
                                {r.wins}W / {r.losses}L / {r.draws}D ·{' '}
                                {r.gamesPlayed > 0 ? `${getRivalAverageAccuracy(r).toFixed(1)}% Acc` : 'No games yet'}
                              </div>
                            </div>
                            <div className="font-mono-chess tabular-nums text-[11px] font-semibold text-[#1BADA6] shrink-0 whitespace-nowrap">
                              {r.brilliantMoves} !!
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Unlocked Bot Academy Badges */}
                  <div>
                    <h3 className="text-xs font-semibold text-[#A9B1C2] mb-2">
                      Bot Academy Badges ({botBadgeCount}/{BOT_TIERS.length})
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {BOT_TIERS.map((b) => {
                        const earned = profile.unlockedBadges.includes(b.id);
                        return (
                          <div
                            key={b.id}
                            className={`flex items-center gap-2 p-2.5 rounded-xl text-xs ${
                              earned
                                ? 'bg-[#1A2130] shadow-[0_0_0_1px_rgba(212,175,55,0.45)] text-[#F3EFE6]'
                                : 'bg-[#0E121B] shadow-[0_0_0_1px_rgba(255,255,255,0.06)] text-[#606A7E]'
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
                </>
              );
            })()}

            {/* Saved Match History */}
            <div>
              <h3 className="text-xs font-semibold text-[#A9B1C2] mb-2">
                Match Chronicle (Offline Storage)
              </h3>
              {matchHistory.length === 0 ? (
                <p className="text-xs text-[#768096] py-6 text-center bg-[#0E121B] rounded-xl shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
                  Completed matches with PGN and accuracy scores will appear here.
                </p>
              ) : (
                <div className="space-y-2">
                  {matchHistory.map((m) => (
                    <div
                      key={m.id}
                      className="p-3 rounded-xl bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] flex items-center justify-between gap-3"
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
                            {getResultTitle(m)}
                          </span>
                          <span className="text-[#F3EFE6] font-medium truncate">
                            vs {m.botName}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono-chess tabular-nums text-[#A9B1C2] mt-0.5">
                          Acc {m.playerColor === 'w' ? m.whiteAccuracy : m.blackAccuracy}% · {m.totalPlies} plies · {m.openingName || 'Open Game'}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyPgn(m)}
                          aria-label="Copy match PGN"
                          className="ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-[#1A1F2E] text-[#A9B1C2] hover:text-white cursor-pointer"
                        >
                          {copiedId === m.id ? <Check className="w-4 h-4 text-[#96BC4B]" /> : <Copy className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onOpenHistoryReview(m);
                            onClose();
                          }}
                          className="ui-press px-3 min-h-[44px] rounded-lg bg-[#D4AF37]/15 shadow-[0_0_0_1px_rgba(212,175,55,0.4)] text-[#E8C967] text-xs font-medium hover:bg-[#D4AF37]/25 cursor-pointer"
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
    </BottomSheet>
  );
};
