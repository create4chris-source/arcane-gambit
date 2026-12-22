import React, { lazy } from 'react';
import type { Color, PieceSymbol, Square } from 'chess.js';
import type { DnaTargetAction } from '../chess/dna';
import { getNextDojoDrill, getTotalDojoStars, MAX_DOJO_STARS } from '../chess/dojo';
import {
  getMasteredTrapCount,
  getNextTrapSpell,
  TOTAL_GRIMOIRE_SPELLS,
} from '../chess/grimoire';
import { CURATED_PUZZLES, pickNextPracticePuzzle } from '../chess/puzzles';
import { getTowerFloor } from '../chess/tower';
import type {
  EndgameDrill,
  EvaluatedMove,
  GameMode,
  GrimoireStage,
  GuidedPlayMode,
  MatchSummary,
  PieceFinishId,
  PlayerProfile,
  ProfileBorderId,
  SavedGameState,
  TacticalPuzzle,
  ThemeId,
  TrapSpell,
} from '../chess/types';
import type { DojoSessionStatus } from '../hooks/useDojoSession';
import type { GrimoireSessionStatus } from '../hooks/useGrimoireSession';
import type { AppScreenState } from '../hooks/usePuzzleSession';
import { audioEngine } from '../services/audio';
import { DojoResultCard } from './DojoResultCard';
import { GrimoireResultCard } from './GrimoireResultCard';
import { LazyMount } from './LazyMount';
import { PromotionModal } from './PromotionModal';
import type { PuzzleFeedbackStatus } from './PuzzleBanner';
import type { TrainingLibraryTab } from './PuzzleLibraryModal';
import { PuzzleSolvedCard } from './PuzzleSolvedCard';
import { TitleScreen } from './TitleScreen';
import type { SyncControls } from '../hooks/useSync';

// Sheets load the first time they open, which keeps startup light
const GrandPrixModal = lazy(() => import('./GrandPrixModal').then((m) => ({ default: m.GrandPrixModal })));
const MenuDrawer = lazy(() => import('./MenuDrawer').then((m) => ({ default: m.MenuDrawer })));
const PostGameReview = lazy(() => import('./PostGameReview').then((m) => ({ default: m.PostGameReview })));
const PuzzleLibraryModal = lazy(() => import('./PuzzleLibraryModal').then((m) => ({ default: m.PuzzleLibraryModal })));
const WizardDnaDrawer = lazy(() => import('./WizardDnaDrawer').then((m) => ({ default: m.WizardDnaDrawer })));

export interface AppModalSheetsProps {
  screen: AppScreenState;
  profile: PlayerProfile;
  mode: GameMode;
  botId: string;
  playerColor: Color;
  orientation: Color;
  currentChessTurn: Color;
  playerName: string;
  friendName: string;
  towerFloor: number;
  towerTrialEnabled: boolean;
  trialDisablesRewind: boolean;
  trialSealsRadarAndEval: boolean;
  savedGame: SavedGameState | null;
  matchHistory: MatchSummary[];
  mistakesLeft: number;
  reviewMistakes: number;
  onPractiseMistakes: () => void;
  onPractiseReviewMistakes: () => void;
  liveError: string | null;
  /** Name of the friend in an unfinished live game, empty if nobody joined yet, null if there is none. */
  savedLiveFriend: string | null;
  onStartLive: (color: Color) => Promise<void>;
  onFindOpponent: () => void;
  isLiveFriendWaiting: boolean;
  sync: SyncControls;
  onRejoinLive: () => void;
  moves: EvaluatedMove[];
  dailyPuzzle: TacticalPuzzle;
  dailySolvedToday: boolean;
  activeStreak: number;
  activePuzzle: TacticalPuzzle | null;
  isDailySession: boolean;
  puzzleFeedback: PuzzleFeedbackStatus;
  puzzleWrongCount: number;
  puzzleHintsUsed: number;
  puzzleLibraryOpen: boolean;
  trainingLibraryTab: TrainingLibraryTab;
  activeDojoDrill: EndgameDrill | null;
  dojoStatus: DojoSessionStatus;
  dojoResultReason: string;
  dojoPlayerMoves: number;
  dojoEarnedStars: 1 | 2 | 3 | null;
  activeTrapSpell: TrapSpell | null;
  grimoireStatus: GrimoireSessionStatus;
  grimoireWrongCount: number;
  pendingPromotion: { from: Square; to: Square } | null;
  menuOpen: boolean;
  dnaDrawerOpen: boolean;
  grandPrixOpen: boolean;
  reviewSummary: MatchSummary | null;
  replayPly: number;
  highlightReelPlaying: boolean;
  highlightCount: number;
  onSelectMode: (mode: GameMode) => void;
  onSelectBot: (botId: string) => void;
  onSelectTowerFloor: (floor: number) => void;
  onToggleTowerTrial: (val: boolean) => void;
  onSelectColor: (c: Color) => void;
  onChangePlayerName: (name: string) => void;
  onChangeFriendName: (name: string) => void;
  onSaveFriend: (name: string) => void;
  onUpdatePrefs: (patch: Partial<PlayerProfile['preferences']>) => void;
  onSelectProfileBorder: (border: ProfileBorderId) => void;
  onStartNewMatch: () => void;
  onStartTowerFloor: (floor?: number, trial?: boolean) => void;
  onStartWhatsAppRivalry: (color?: Color) => void;
  onResumeSavedMatch: () => void;
  onSwitchGameMode: (nextMode: GameMode, nextBotId: string, nextColor: Color) => void;
  onLaunchPuzzle: (puzzle: TacticalPuzzle, isDaily: boolean) => void;
  onLaunchDojoDrill: (drill: EndgameDrill) => void;
  onOpenEndgameDojo: () => void;
  onOpenGrandPrix: () => void;
  onCloseGrandPrix: () => void;
  onLaunchGrandPrixRound: (round: number, botId: string, color: Color) => void;
  onStartNewGrandPrix: () => void;
  onRetryDojoDrill: () => void;
  onLaunchTrapSpell: (trap: TrapSpell, stage?: GrimoireStage) => void;
  onStartGrimoireCastLive: () => void;
  onRetryGrimoireTrap: () => void;
  onOpenTrapGrimoire: () => void;
  onExecutePuzzleAttempt: (from: Square, to: Square, promotion?: PieceSymbol) => void;
  onExecuteDojoPlayerMove: (from: Square, to: Square, promotion?: PieceSymbol) => void;
  onExecuteGrimoireMove: (from: Square, to: Square, promotion?: PieceSymbol) => void;
  onExecutePlayerMove: (from: Square, to: Square, promotion?: PieceSymbol) => void;
  onClosePuzzleLibrary: () => void;
  onCancelPromotion: () => void;
  onOpenMenu: () => void;
  onCloseMenu: () => void;
  onOpenDnaDrawer: () => void;
  onCloseDnaDrawer: () => void;
  onLaunchDnaTarget: (action: DnaTargetAction) => void;
  onFlipBoard: () => void;
  onReturnToTitle: (playClick?: boolean) => void;
  onResignAndReview: () => void;
  onOpenHistoryReview: (summary: MatchSummary) => void;
  onImportReviewed: (summary: MatchSummary) => void;
  onSetReplayPly: (ply: number) => void;
  onWatchHighlightReel: () => void;
  onCloseReview: () => void;
}

export const AppModalSheets: React.FC<AppModalSheetsProps> = ({
  screen,
  profile,
  mode,
  botId,
  playerColor,
  orientation,
  currentChessTurn,
  playerName,
  friendName,
  towerFloor,
  towerTrialEnabled,
  trialDisablesRewind,
  trialSealsRadarAndEval,
  savedGame,
  matchHistory,
  mistakesLeft,
  reviewMistakes,
  onPractiseMistakes,
  onPractiseReviewMistakes,
  liveError,
  savedLiveFriend,
  onStartLive,
  onFindOpponent,
  isLiveFriendWaiting,
  sync,
  onRejoinLive,
  dailyPuzzle,
  dailySolvedToday,
  activeStreak,
  activePuzzle,
  isDailySession,
  puzzleFeedback,
  puzzleWrongCount,
  puzzleHintsUsed,
  puzzleLibraryOpen,
  trainingLibraryTab,
  activeDojoDrill,
  dojoStatus,
  dojoResultReason,
  dojoPlayerMoves,
  dojoEarnedStars,
  activeTrapSpell,
  grimoireStatus,
  grimoireWrongCount,
  pendingPromotion,
  menuOpen,
  dnaDrawerOpen,
  grandPrixOpen,
  reviewSummary,
  replayPly,
  highlightReelPlaying,
  highlightCount,
  onSelectMode,
  onSelectBot,
  onSelectTowerFloor,
  onToggleTowerTrial,
  onSelectColor,
  onChangePlayerName,
  onChangeFriendName,
  onSaveFriend,
  onUpdatePrefs,
  onSelectProfileBorder,
  onStartNewMatch,
  onStartTowerFloor,
  onStartWhatsAppRivalry,
  onResumeSavedMatch,
  onSwitchGameMode,
  onLaunchPuzzle,
  onLaunchDojoDrill,
  onOpenEndgameDojo,
  onOpenGrandPrix,
  onCloseGrandPrix,
  onLaunchGrandPrixRound,
  onStartNewGrandPrix,
  onRetryDojoDrill,
  onLaunchTrapSpell,
  onStartGrimoireCastLive,
  onRetryGrimoireTrap,
  onOpenTrapGrimoire,
  onExecutePuzzleAttempt,
  onExecuteDojoPlayerMove,
  onExecuteGrimoireMove,
  onExecutePlayerMove,
  onClosePuzzleLibrary,
  onCancelPromotion,
  onOpenMenu,
  onCloseMenu,
  onOpenDnaDrawer,
  onCloseDnaDrawer,
  onLaunchDnaTarget,
  onFlipBoard,
  onReturnToTitle,
  onResignAndReview,
  onOpenHistoryReview,
  onImportReviewed,
  onSetReplayPly,
  onWatchHighlightReel,
  onCloseReview,
}) => {
  const nextDojoDrill = activeDojoDrill ? getNextDojoDrill(activeDojoDrill.id) : null;
  const totalDojoStars = getTotalDojoStars(profile.dojoProgress);
  const nextTrapSpell = activeTrapSpell ? getNextTrapSpell(activeTrapSpell.id) : null;
  const masteredTrapCount = getMasteredTrapCount(profile.grimoireProgress);

  return (
  <>
    {/* Title Screen & Bot Academy / Wizard's Tower Selector Overlay */}
    {screen === 'title' && (
      <TitleScreen
        profile={profile}
        selectedMode={mode}
        onSelectMode={onSelectMode}
        selectedBotId={botId}
        onSelectBot={onSelectBot}
        selectedTowerFloor={towerFloor}
        onSelectTowerFloor={(fl) => {
          onSelectTowerFloor(fl);
          if (!getTowerFloor(fl).trial) onToggleTowerTrial(false);
        }}
        towerTrialEnabled={towerTrialEnabled}
        onToggleTowerTrial={onToggleTowerTrial}
        playerColor={playerColor}
        onSelectColor={onSelectColor}
        playerName={playerName}
        onChangePlayerName={onChangePlayerName}
        friendName={friendName}
        onChangeFriendName={onChangeFriendName}
        onSaveFriend={onSaveFriend}
        trainingMode={profile.preferences.trainingMode}
        onToggleTrainingMode={(val) => onUpdatePrefs({ trainingMode: val })}
        instantPremoves={profile.preferences.instantPremoves}
        onToggleInstantPremoves={(val) => onUpdatePrefs({ instantPremoves: val })}
        touchMoveIronman={profile.preferences.touchMoveIronman}
        onToggleTouchMoveIronman={(val) => onUpdatePrefs({ touchMoveIronman: val })}
        timeControl={profile.preferences.timeControl}
        onChangeTimeControl={(timeControl) => onUpdatePrefs({ timeControl })}
        liveTimeControl={profile.preferences.liveTimeControl}
        onChangeLiveTimeControl={(liveTimeControl) => onUpdatePrefs({ liveTimeControl })}
        liveError={liveError}
        savedLiveFriend={savedLiveFriend}
        onStartLive={() => onStartLive(playerColor)}
        onFindOpponent={onFindOpponent}
        isLiveFriendWaiting={isLiveFriendWaiting}
        onRejoinLive={onRejoinLive}
        mistakesLeft={mistakesLeft}
        onPractiseMistakes={onPractiseMistakes}
        savedGame={savedGame}
        onStartMatch={onStartNewMatch}
        onStartTowerFloor={() => onStartTowerFloor(towerFloor, towerTrialEnabled)}
        onStartWhatsAppRivalry={() => onStartWhatsAppRivalry(playerColor)}
        onResumeMatch={onResumeSavedMatch}
        dailyPuzzle={dailyPuzzle}
        dailySolvedToday={dailySolvedToday}
        activeStreak={activeStreak}
        onStartDailyPuzzle={() => onLaunchPuzzle(dailyPuzzle, true)}
        onStartPracticePuzzle={() => {
          const next = pickNextPracticePuzzle(profile.puzzleStats.solvedIds);
          onLaunchPuzzle(next, next.id === dailyPuzzle.id);
        }}
        onOpenEndgameDojo={onOpenEndgameDojo}
        onOpenGrandPrix={onOpenGrandPrix}
        onOpenDnaDrawer={onOpenDnaDrawer}
        onOpenSettings={onOpenMenu}
      />
    )}

    {/* Puzzle Solved Summary Card (interruptible GPU toast transition) */}
    <PuzzleSolvedCard
      open={screen === 'puzzle' && Boolean(activePuzzle) && puzzleFeedback === 'solved'}
      puzzle={activePuzzle}
      isDaily={isDailySession}
      wrongCount={puzzleWrongCount}
      hintsUsed={puzzleHintsUsed}
      currentStreak={activeStreak}
      bestStreak={profile.puzzleStats.bestStreak}
      totalSolved={profile.puzzleStats.solvedIds.length}
      totalPackCount={CURATED_PUZZLES.length}
      mistakesLeft={mistakesLeft}
      onNextPractice={() => {
        if (!activePuzzle) return;
        if (activePuzzle.mistake && mistakesLeft > 0) {
          onPractiseMistakes();
          return;
        }
        const next = pickNextPracticePuzzle(profile.puzzleStats.solvedIds, activePuzzle.id);
        onLaunchPuzzle(next, next.id === dailyPuzzle.id);
      }}
      onReplay={() => {
        if (!activePuzzle) return;
        onLaunchPuzzle(activePuzzle, isDailySession);
      }}
      onReturnToTitle={() => onReturnToTitle(true)}
    />

    {/* Endgame Dojo Drill Completion / Retry Card */}
    <DojoResultCard
      open={screen === 'dojo' && Boolean(activeDojoDrill) && dojoStatus !== 'playing'}
      drill={activeDojoDrill}
      status={dojoStatus}
      reason={dojoResultReason}
      movesUsed={dojoPlayerMoves}
      stars={dojoEarnedStars}
      totalStars={totalDojoStars}
      maxStars={MAX_DOJO_STARS}
      hasNextDrill={Boolean(nextDojoDrill)}
      onNextDrill={() => {
        if (nextDojoDrill) onLaunchDojoDrill(nextDojoDrill);
      }}
      onRetry={onRetryDojoDrill}
      onOpenDojoMenu={onOpenEndgameDojo}
    />

    {/* Trap Grimoire Stage 1 Learned / Stage 2 GRIMOIRE MASTERED Card */}
    <GrimoireResultCard
      open={screen === 'grimoire' && Boolean(activeTrapSpell) && grimoireStatus !== 'playing'}
      trap={activeTrapSpell}
      status={grimoireStatus}
      wrongAttemptCount={grimoireWrongCount}
      masteredCount={masteredTrapCount}
      totalTraps={TOTAL_GRIMOIRE_SPELLS}
      hasNextTrap={Boolean(nextTrapSpell)}
      onStartCastLive={onStartGrimoireCastLive}
      onNextTrap={() => {
        if (nextTrapSpell) onLaunchTrapSpell(nextTrapSpell, 'learn');
      }}
      onReplay={onRetryGrimoireTrap}
      onOpenGrimoireMenu={onOpenTrapGrimoire}
    />

    {/* Offline Tactical Practice Pack + Endgame Dojo + Trap Grimoire Library Modal */}
    <LazyMount when={puzzleLibraryOpen}>
      <PuzzleLibraryModal
        open={puzzleLibraryOpen}
        initialTab={trainingLibraryTab}
        onClose={onClosePuzzleLibrary}
        dailyPuzzle={dailyPuzzle}
        dailySolvedToday={dailySolvedToday}
        activeStreak={activeStreak}
        solvedIds={profile.puzzleStats.solvedIds}
        activePuzzleId={activePuzzle?.id ?? null}
        dojoProgress={profile.dojoProgress}
        activeDojoId={activeDojoDrill?.id ?? null}
        grimoireProgress={profile.grimoireProgress}
        activeTrapId={activeTrapSpell?.id ?? null}
        onSelectPuzzle={(p, isDaily) => onLaunchPuzzle(p, isDaily)}
        onSelectDojoDrill={onLaunchDojoDrill}
        onSelectTrapSpell={onLaunchTrapSpell}
      />
    </LazyMount>

    {/* Pawn Promotion Picker Modal (scales from 0.95 anchored to promoting board edge) */}
    <PromotionModal
      open={Boolean(pendingPromotion)}
      color={currentChessTurn}
      anchorOrigin={
        pendingPromotion
          ? (orientation === 'w' && pendingPromotion.to[1] === '8') ||
            (orientation === 'b' && pendingPromotion.to[1] === '1')
            ? 'top'
            : 'bottom'
          : 'top'
      }
      onChoose={(piece) => {
        if (!pendingPromotion) return;
        if (screen === 'puzzle') {
          onExecutePuzzleAttempt(pendingPromotion.from, pendingPromotion.to, piece);
        } else if (screen === 'dojo') {
          onExecuteDojoPlayerMove(pendingPromotion.from, pendingPromotion.to, piece);
        } else if (screen === 'grimoire') {
          onExecuteGrimoireMove(pendingPromotion.from, pendingPromotion.to, piece);
        } else {
          onExecutePlayerMove(pendingPromotion.from, pendingPromotion.to, piece);
        }
      }}
      onCancel={onCancelPromotion}
    />

    {/* Native Swipeable Settings, Modes, Themes & Chronicle Bottom Sheet */}
    <LazyMount when={menuOpen}>
      <MenuDrawer
        open={menuOpen}
        onClose={onCloseMenu}
        sync={sync}
        profile={profile}
        mode={mode}
        botId={botId}
        playerColor={playerColor}
        playerName={playerName}
        friendName={friendName}
        onChangePlayerName={onChangePlayerName}
        onChangeFriendName={onChangeFriendName}
        onSaveFriend={onSaveFriend}
        towerFloor={towerFloor}
        towerTrialEnabled={towerTrialEnabled}
        rewindSealed={trialDisablesRewind}
        radarSealed={trialSealsRadarAndEval}
        matchHistory={matchHistory}
        onSelectTheme={(theme: ThemeId) => {
          audioEngine.playUiClick();
          onUpdatePrefs({ theme });
        }}
        onSelectPieceFinish={(pieceFinish: PieceFinishId) => {
          audioEngine.playUiClick();
          onUpdatePrefs({ pieceFinish });
        }}
        onSelectProfileBorder={onSelectProfileBorder}
        onSwitchGameMode={onSwitchGameMode}
        onStartTowerMode={(floor, trialOn) => onStartTowerFloor(floor, trialOn)}
        onStartWhatsAppRivalry={(color) => onStartWhatsAppRivalry(color)}
        onToggleMute={() => onUpdatePrefs({ muted: !profile.preferences.muted })}
        onToggleEvalBar={() => {
          if (trialSealsRadarAndEval) return;
          onUpdatePrefs({ showEvalBar: !profile.preferences.showEvalBar });
        }}
        onToggleAutoFlip={() =>
          onUpdatePrefs({ autoFlipPassAndPlay: !profile.preferences.autoFlipPassAndPlay })
        }
        onToggleTrainingMode={() => {
          if (trialDisablesRewind) return;
          onUpdatePrefs({ trainingMode: !profile.preferences.trainingMode });
        }}
        onToggleInstantPremoves={() =>
          onUpdatePrefs({ instantPremoves: !profile.preferences.instantPremoves })
        }
        onToggleTouchMoveIronman={() =>
          onUpdatePrefs({ touchMoveIronman: !profile.preferences.touchMoveIronman })
        }
        onChangeGuidedPlayMode={(guidedPlayMode: GuidedPlayMode) => {
          audioEngine.playUiClick();
          onUpdatePrefs({ guidedPlayMode });
        }}
        onFlipBoard={onFlipBoard}
        onNewMatch={onStartNewMatch}
        onReturnToTitle={() => onReturnToTitle(false)}
        onResignAndReview={onResignAndReview}
        onOpenHistoryReview={onOpenHistoryReview}
        onImportReviewed={onImportReviewed}
        onSelectViewMode={(viewMode) => {
          audioEngine.playUiClick();
          onUpdatePrefs({ viewMode });
        }}
        onOpenDnaDrawer={onOpenDnaDrawer}
      />
    </LazyMount>

    {/* Offline Arcane Grand Prix 6-Wizard Round-Robin Crosstable Modal */}
    <LazyMount when={grandPrixOpen}>
      <GrandPrixModal
        open={grandPrixOpen}
        onClose={onCloseGrandPrix}
        tournament={profile.grandPrix}
        trophies={profile.grandPrixTrophies}
        onPlayRound={onLaunchGrandPrixRound}
        onStartNewTournament={onStartNewGrandPrix}
      />
    </LazyMount>

    {/* Wizard's DNA Offline 5-Axis Player Profile Drawer */}
    <LazyMount when={dnaDrawerOpen}>
      <WizardDnaDrawer
        open={dnaDrawerOpen}
        onClose={onCloseDnaDrawer}
        profile={profile}
        matchHistory={matchHistory}
        onLaunchTarget={onLaunchDnaTarget}
      />
    </LazyMount>

    {/* Post-Game Review Screen & Live Board Replay Scrubber (interruptible sheet) */}
    <LazyMount when={Boolean(reviewSummary)}>
      <PostGameReview
        summary={reviewSummary}
        hidden={highlightReelPlaying}
        replayPly={replayPly}
        highlightCount={highlightCount}
        playerDisplayName={playerName || profile.displayName}
        grandPrixTrophies={profile.grandPrixTrophies}
        equippedFinish={profile.preferences.pieceFinish}
        onEquipFinish={(pieceFinish) => {
          audioEngine.playUiClick();
          onUpdatePrefs({ pieceFinish });
        }}
        onAscendTowerFloor={(nextFloor) => {
          onStartTowerFloor(nextFloor, false);
        }}
        onOpenGrandPrix={onOpenGrandPrix}
        onSetReplayPly={onSetReplayPly}
        onWatchHighlightReel={onWatchHighlightReel}
        mistakeCount={reviewMistakes}
        onPractiseMistakes={onPractiseReviewMistakes}
        onPlayAgain={onStartNewMatch}
        onCloseReview={onCloseReview}
      />
    </LazyMount>
  </>
  );
};
