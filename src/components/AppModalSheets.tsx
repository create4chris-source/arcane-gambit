import React from 'react';
import type { Color, PieceSymbol, Square } from 'chess.js';
import type { DnaTargetAction } from '../chess/dna';
import { getNextDojoDrill, getTotalDojoStars, MAX_DOJO_STARS } from '../chess/dojo';
import { CURATED_PUZZLES, pickNextPracticePuzzle } from '../chess/puzzles';
import { getTowerFloor } from '../chess/tower';
import type {
  EndgameDrill,
  EvaluatedMove,
  GameMode,
  MatchSummary,
  PieceFinishId,
  PlayerProfile,
  ProfileBorderId,
  SavedGameState,
  TacticalPuzzle,
  ThemeId,
} from '../chess/types';
import type { DojoSessionStatus } from '../hooks/useDojoSession';
import type { AppScreenState } from '../hooks/usePuzzleSession';
import { audioEngine } from '../services/audio';
import { DojoResultCard } from './DojoResultCard';
import { MenuDrawer } from './MenuDrawer';
import { PostGameReview } from './PostGameReview';
import { PromotionModal } from './PromotionModal';
import type { PuzzleFeedbackStatus } from './PuzzleBanner';
import { PuzzleLibraryModal, type TrainingLibraryTab } from './PuzzleLibraryModal';
import { PuzzleSolvedCard } from './PuzzleSolvedCard';
import { TitleScreen } from './TitleScreen';
import { WizardDnaDrawer } from './WizardDnaDrawer';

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
  pendingPromotion: { from: Square; to: Square } | null;
  menuOpen: boolean;
  dnaDrawerOpen: boolean;
  reviewSummary: MatchSummary | null;
  replayPly: number;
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
  onRetryDojoDrill: () => void;
  onExecutePuzzleAttempt: (from: Square, to: Square, promotion?: PieceSymbol) => void;
  onExecuteDojoPlayerMove: (from: Square, to: Square, promotion?: PieceSymbol) => void;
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
  onSetReplayPly: (ply: number) => void;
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
  pendingPromotion,
  menuOpen,
  dnaDrawerOpen,
  reviewSummary,
  replayPly,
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
  onRetryDojoDrill,
  onExecutePuzzleAttempt,
  onExecuteDojoPlayerMove,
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
  onSetReplayPly,
  onCloseReview,
}) => {
  const nextDojoDrill = activeDojoDrill ? getNextDojoDrill(activeDojoDrill.id) : null;
  const totalDojoStars = getTotalDojoStars(profile.dojoProgress);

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
      onNextPractice={() => {
        if (!activePuzzle) return;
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

    {/* Offline Tactical Practice Pack + Endgame Dojo Library Modal */}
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
      onSelectPuzzle={(p, isDaily) => onLaunchPuzzle(p, isDaily)}
      onSelectDojoDrill={onLaunchDojoDrill}
    />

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
        } else {
          onExecutePlayerMove(pendingPromotion.from, pendingPromotion.to, piece);
        }
      }}
      onCancel={onCancelPromotion}
    />

    {/* Native Swipeable Settings, Modes, Themes & Chronicle Bottom Sheet */}
    <MenuDrawer
      open={menuOpen}
      onClose={onCloseMenu}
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
      onFlipBoard={onFlipBoard}
      onNewMatch={onStartNewMatch}
      onReturnToTitle={() => onReturnToTitle(false)}
      onResignAndReview={onResignAndReview}
      onOpenHistoryReview={onOpenHistoryReview}
      onOpenDnaDrawer={onOpenDnaDrawer}
    />

    {/* Wizard's DNA Offline 5-Axis Player Profile Drawer */}
    <WizardDnaDrawer
      open={dnaDrawerOpen}
      onClose={onCloseDnaDrawer}
      profile={profile}
      matchHistory={matchHistory}
      onLaunchTarget={onLaunchDnaTarget}
    />

    {/* Post-Game Review Screen & Live Board Replay Scrubber (interruptible sheet) */}
    <PostGameReview
      summary={reviewSummary}
      replayPly={replayPly}
      playerDisplayName={playerName || profile.displayName}
      equippedFinish={profile.preferences.pieceFinish}
      onEquipFinish={(pieceFinish) => {
        audioEngine.playUiClick();
        onUpdatePrefs({ pieceFinish });
      }}
      onAscendTowerFloor={(nextFloor) => {
        onStartTowerFloor(nextFloor, false);
      }}
      onSetReplayPly={onSetReplayPly}
      onPlayAgain={onStartNewMatch}
      onCloseReview={onCloseReview}
    />
  </>
  );
};
