import React, { lazy } from 'react';
import { buildLineLesson, getOpeningProgress } from '../chess/repertoire';
import { comesBackIn } from '../chess/spacing';
import { lessonHome } from './home/places';
import type { Color, PieceSymbol, Square } from 'chess.js';
import type { DnaTargetAction } from '../chess/dna';
import { getNextDojoDrill, getTotalDojoStars, MAX_DOJO_STARS } from '../chess/dojo';
import { getMasteredTrapCount, getNextTrapSpell, TOTAL_GRIMOIRE_SPELLS } from '../chess/grimoire';
import type {
  EndgameDrill,
  GameMode,
  GrimoireStage,
  MatchSummary,
  PlayerProfile,
  TrapSpell,
  UserPreferences,
} from '../chess/types';
import type { Leaderboard } from '../hooks/useLeaderboard';
import type { useDojoSession } from '../hooks/useDojoSession';
import type { useGrimoireSession } from '../hooks/useGrimoireSession';
import type { AppScreenState, usePuzzleSession } from '../hooks/usePuzzleSession';
import { DojoResultCard } from './DojoResultCard';
import { GameOverCard } from './GameOverCard';
import { GrimoireResultCard } from './GrimoireResultCard';
import type { HomeSegment, HomeTab } from './home/places';
import { LazyMount } from './LazyMount';
import { PromotionModal } from './PromotionModal';
import { PuzzleSolvedCard } from './PuzzleSolvedCard';
import { RushResultCard } from './RushPanels';

// Sheets load the first time they open, which keeps startup light
const GameMenu = lazy(() => import('./GameMenu').then((m) => ({ default: m.GameMenu })));
const PostGameReview = lazy(() => import('./PostGameReview').then((m) => ({ default: m.PostGameReview })));
const WizardDnaDrawer = lazy(() => import('./WizardDnaDrawer').then((m) => ({ default: m.WizardDnaDrawer })));

type MoveHandler = (from: Square, to: Square, promotion?: PieceSymbol) => void;

/** A small card first; then the full report, or the board with the move controls. */
export type EndView = 'card' | 'report' | 'board';

export interface AppModalSheetsProps {
  screen: AppScreenState;
  profile: PlayerProfile;
  mode: GameMode;
  orientation: Color;
  currentChessTurn: Color;
  playerName: string;
  matchHistory: MatchSummary[];
  puzzle: ReturnType<typeof usePuzzleSession>;
  dojo: ReturnType<typeof useDojoSession>;
  grimoire: ReturnType<typeof useGrimoireSession>;
  suggestionsAllowed: boolean;
  rewindSealed: boolean;
  radarSealed: boolean;
  mistakesLeft: number;
  board: Leaderboard;
  reviewMistakes: number;
  pendingPromotion: { from: Square; to: Square } | null;
  menuOpen: boolean;
  dnaDrawerOpen: boolean;
  reviewSummary: MatchSummary | null;
  replayPly: number;
  highlightReelPlaying: boolean;
  highlightCount: number;
  /** The last move of a puzzle or lesson has finished on the board, and the result was not closed. */
  resultReady: boolean;
  onCloseResult: () => void;
  onNextPuzzle: () => void;
  /** How a finished game is shown on a phone. */
  endView: EndView;
  onEndView: (view: EndView) => void;
  onGoHome: (tab: HomeTab, segment?: HomeSegment) => void;
  onLeaveGame: () => void;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onPractiseReviewMistakes: () => void;
  onExecutePlayerMove: MoveHandler;
  onCancelPromotion: () => void;
  onCloseMenu: () => void;
  onCloseDnaDrawer: () => void;
  onLaunchDnaTarget: (action: DnaTargetAction) => void;
  onLaunchDrill: (drill: EndgameDrill) => void;
  onLaunchLesson: (lesson: TrapSpell, stage?: GrimoireStage) => void;
  onFlipBoard: () => void;
  onStartNewMatch: () => void;
  onPlayFromHere: (fen: string) => void;
  onStartTowerFloor: (floor: number, trial: boolean) => void;
  onOfferDraw: (() => void) | null;
  onResignAndReview: () => void;
  onSetReplayPly: (ply: number) => void;
  onWatchHighlightReel: () => void;
  onCloseReview: () => void;
}

export const AppModalSheets: React.FC<AppModalSheetsProps> = ({
  screen,
  profile,
  mode,
  orientation,
  currentChessTurn,
  playerName,
  matchHistory,
  puzzle,
  dojo,
  grimoire,
  suggestionsAllowed,
  rewindSealed,
  radarSealed,
  mistakesLeft,
  board,
  reviewMistakes,
  pendingPromotion,
  menuOpen,
  dnaDrawerOpen,
  reviewSummary,
  replayPly,
  highlightReelPlaying,
  highlightCount,
  resultReady,
  onCloseResult,
  onNextPuzzle,
  endView,
  onEndView,
  onGoHome,
  onLeaveGame,
  onUpdatePrefs,
  onPractiseReviewMistakes,
  onExecutePlayerMove,
  onCancelPromotion,
  onCloseMenu,
  onCloseDnaDrawer,
  onLaunchDnaTarget,
  onLaunchDrill,
  onLaunchLesson,
  onFlipBoard,
  onStartNewMatch,
  onPlayFromHere,
  onStartTowerFloor,
  onOfferDraw,
  onResignAndReview,
  onSetReplayPly,
  onWatchHighlightReel,
  onCloseReview,
}) => {
  const { activePuzzle, rush } = puzzle;
  const { activeDrill } = dojo;
  const { activeTrap } = grimoire;
  const nextDrill = activeDrill ? getNextDojoDrill(activeDrill.id) : null;
  const nextLesson = activeTrap ? getNextTrapSpell(activeTrap.id) : null;
  const opening = activeTrap?.line ? getOpeningProgress(activeTrap.line.openingId, profile.reviewPlan, puzzle.todayKey) : null;

  return (
    <>
      <PuzzleSolvedCard
        open={screen === 'puzzle' && !rush && Boolean(activePuzzle) && puzzle.puzzleFeedback === 'solved' && resultReady}
        puzzle={activePuzzle}
        isDaily={puzzle.isDailySession}
        wrongCount={puzzle.puzzleWrongCount}
        hintsUsed={puzzle.puzzleHintsUsed}
        currentStreak={puzzle.activeStreak}
        rating={profile.puzzleStats.rating}
        ratingChange={puzzle.ratingChange}
        mistakesLeft={mistakesLeft}
        comesBack={activePuzzle ? comesBackIn(profile.reviewPlan[activePuzzle.id], puzzle.todayKey) : null}
        onNext={onNextPuzzle}
        onClose={onCloseResult}
        onReplay={() => activePuzzle && puzzle.launchPuzzle(activePuzzle, puzzle.isDailySession)}
        onHome={() => onGoHome('puzzles')}
      />

      <RushResultCard
        run={screen === 'puzzle' ? rush : null}
        onAgain={() => rush && void puzzle.launchRush(rush.mode)}
        onReview={(missed) => puzzle.launchPuzzle(missed, false)}
        onHome={() => onGoHome('puzzles', 'rush')}
        onOpenBoard={() => onGoHome('puzzles', 'weekly')}
        board={board}
        playerName={playerName}
      />

      <DojoResultCard
        open={screen === 'dojo' && Boolean(activeDrill) && dojo.dojoStatus !== 'playing' && resultReady}
        onClose={onCloseResult}
        drill={activeDrill}
        status={dojo.dojoStatus}
        reason={dojo.dojoResultReason}
        movesUsed={dojo.dojoPlayerMoves}
        stars={dojo.dojoEarnedStars}
        totalStars={getTotalDojoStars(profile.dojoProgress)}
        maxStars={MAX_DOJO_STARS}
        hasNextDrill={Boolean(nextDrill)}
        onNextDrill={() => nextDrill && onLaunchDrill(nextDrill)}
        onRetry={dojo.resetDojoDrill}
        onOpenDojoMenu={() => onGoHome('learn', 'endgames')}
      />

      <GrimoireResultCard
        open={screen === 'grimoire' && Boolean(activeTrap) && grimoire.status !== 'playing' && resultReady}
        onClose={onCloseResult}
        trap={activeTrap}
        status={grimoire.status}
        wrongAttemptCount={grimoire.wrongAttemptCount}
        masteredCount={getMasteredTrapCount(profile.grimoireProgress)}
        totalTraps={TOTAL_GRIMOIRE_SPELLS}
        hasNextTrap={activeTrap?.line ? Boolean(opening?.next) : Boolean(nextLesson)}
        line={
          opening && activeTrap
            ? {
                comesBack: comesBackIn(profile.reviewPlan[activeTrap.id], puzzle.todayKey),
                learned: opening.learned,
                total: opening.total,
                next: opening.next && (opening.next.stage === 'cast' ? 'due' : 'new'),
              }
            : null
        }
        onStartCastLive={() => grimoire.switchStage('cast')}
        onNextTrap={() => {
          const line = activeTrap?.line && opening?.next && buildLineLesson(activeTrap.line.openingId, opening.next.index);
          if (line) onLaunchLesson(line, opening.next!.stage);
          else if (nextLesson) onLaunchLesson(nextLesson, 'learn');
        }}
        onReplay={grimoire.resetTrap}
        onOpenGrimoireMenu={() => onGoHome('learn', lessonHome(activeTrap))}
      />

      <PromotionModal
        open={Boolean(pendingPromotion)}
        color={currentChessTurn}
        theme={profile.preferences.theme}
        boardColor={profile.preferences.boardColor}
        isAcross={mode === 'pass_and_play' && profile.preferences.facePlayers && currentChessTurn !== orientation}
        anchorOrigin={!pendingPromotion || (pendingPromotion.to[1] === '8') === (orientation === 'w') ? 'top' : 'bottom'}
        onChoose={(piece) => {
          if (!pendingPromotion) return;
          const { from, to } = pendingPromotion;
          if (screen === 'puzzle') puzzle.executePuzzleAttempt(from, to, piece);
          else if (screen === 'dojo') dojo.executeDojoPlayerMove(from, to, piece);
          else if (screen === 'grimoire') grimoire.executeGrimoireMove(from, to, piece);
          else onExecutePlayerMove(from, to, piece);
        }}
        onCancel={onCancelPromotion}
      />

      <LazyMount when={menuOpen}>
        <GameMenu
          open={menuOpen}
          onClose={onCloseMenu}
          profile={profile}
          mode={mode}
          suggestionsAllowed={suggestionsAllowed}
          rewindSealed={rewindSealed}
          radarSealed={radarSealed}
          onUpdatePrefs={onUpdatePrefs}
          onFlipBoard={onFlipBoard}
          onRestart={onStartNewMatch}
          onOfferDraw={onOfferDraw}
          onResign={onResignAndReview}
          onLeave={onLeaveGame}
        />
      </LazyMount>

      <LazyMount when={dnaDrawerOpen}>
        <WizardDnaDrawer
          open={dnaDrawerOpen}
          onClose={onCloseDnaDrawer}
          profile={profile}
          matchHistory={matchHistory}
          onLaunchTarget={onLaunchDnaTarget}
        />
      </LazyMount>

      <GameOverCard
        summary={reviewSummary}
        open={endView === 'card' && !highlightReelPlaying}
        onReview={() => onEndView('report')}
        onLookAtBoard={() => onEndView('board')}
        onPlayAgain={onStartNewMatch}
      />

      <LazyMount when={Boolean(reviewSummary)}>
        <PostGameReview
          summary={reviewSummary}
          hidden={highlightReelPlaying || endView === 'card'}
          startOnBoard={endView === 'board'}
          replayPly={replayPly}
          highlightCount={highlightCount}
          playerDisplayName={playerName || profile.displayName}
          grandPrixTrophies={profile.grandPrixTrophies}
          equippedFinish={profile.preferences.pieceFinish}
          onEquipFinish={(pieceFinish) => onUpdatePrefs({ pieceFinish })}
          onAscendTowerFloor={(floor) => onStartTowerFloor(floor, false)}
          onOpenGrandPrix={() => onGoHome('play', 'tournament')}
          onSetReplayPly={onSetReplayPly}
          onWatchHighlightReel={onWatchHighlightReel}
          mistakeCount={reviewMistakes}
          onPractiseMistakes={onPractiseReviewMistakes}
          onPlayAgain={onStartNewMatch}
          onPlayFromHere={onPlayFromHere}
          onCloseReview={onCloseReview}
        />
      </LazyMount>
    </>
  );
};
