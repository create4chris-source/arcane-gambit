import type { Chess, Color } from 'chess.js';
import type { ReactNode, Dispatch, RefObject, SetStateAction } from 'react';
import { formatEvalLabel } from '../chess/review';
import type { EvaluatedMove, GameMode, MatchSummary, PlayerProfile } from '../chess/types';
import type { useDojoSession } from '../hooks/useDojoSession';
import type { useGrimoireSession } from '../hooks/useGrimoireSession';
import type { useHighlightReel } from '../hooks/useHighlightReel';
import type { useLiveGame } from '../hooks/useLiveGame';
import type { useModeLaunchers } from '../hooks/useModeLaunchers';
import type { AppScreenState, usePuzzleSession } from '../hooks/usePuzzleSession';
import type { useTowerMode } from '../hooks/useTowerMode';
import type { useWhatsAppRivalry } from '../hooks/useWhatsAppRivalry';
import type { LiveSnapshot } from '../live/game';
import { audioEngine } from '../services/audio';
import { CoachPill } from './CoachPill';
import { DojoBanner } from './DojoBanner';
import { GrimoireBanner } from './GrimoireBanner';
import { LiveGameBar } from './LivePanels';
import { PuzzleBanner } from './PuzzleBanner';
import { RushHud } from './RushPanels';
import { TowerHudBanner } from './TowerHudBanner';
import { WhatsAppTurnBanner } from './WhatsAppTurnBanner';

interface GameHeaderProps {
  screen: AppScreenState;
  puzzle: ReturnType<typeof usePuzzleSession>;
  handleReturnToTitle: (playClick?: boolean) => void;
  currentTurn: Color;
  profile: PlayerProfile;
  updatePrefs: (patch: Partial<PlayerProfile['preferences']>) => void;
  closedResult: boolean;
  nextPuzzle: () => void;
  dojo: ReturnType<typeof useDojoSession>;
  setResultClosed: Dispatch<SetStateAction<boolean>>;
  grimoire: ReturnType<typeof useGrimoireSession>;
  faceToFace: boolean;
  tablePlayer: (color: Color) => ReactNode;
  topColor: Color;
  isShort: boolean;
  orientation: Color;
  highlightReel: ReturnType<typeof useHighlightReel>;
  mode: GameMode;
  reviewSummary: MatchSummary | null;
  tower: ReturnType<typeof useTowerMode>;
  playerColor: Color;
  isBotThinking: boolean;
  rivalry: ReturnType<typeof useWhatsAppRivalry>;
  latestMove: EvaluatedMove | null;
  moves: EvaluatedMove[];
  chessRef: RefObject<Chess>;
  launchers: ReturnType<typeof useModeLaunchers>;
  liveSealed: boolean;
  liveSnapshot: LiveSnapshot | null;
  live: ReturnType<typeof useLiveGame>;
  playerPlate: (color: Color) => ReactNode;
  friendSealed: boolean;
  coachMove: EvaluatedMove | null;
  effectiveShowEvalBar: boolean;
  isNarrow: boolean;
  shownOpeningName: string;
  isEvaluating: boolean;
  coachExpanded: boolean;
  setCoachExpanded: Dispatch<SetStateAction<boolean>>;
  showBestMoveArrow: boolean;
  setShowBestMoveArrow: Dispatch<SetStateAction<boolean>>;
  canUndo: boolean;
}

/** Everything above the board: the coach, the puzzle or lesson, and the player at the top. */
export function GameHeader({
  screen,
  puzzle,
  handleReturnToTitle,
  currentTurn,
  profile,
  updatePrefs,
  closedResult,
  nextPuzzle,
  dojo,
  setResultClosed,
  grimoire,
  faceToFace,
  tablePlayer,
  topColor,
  isShort,
  orientation,
  highlightReel,
  mode,
  reviewSummary,
  tower,
  playerColor,
  isBotThinking,
  rivalry,
  latestMove,
  moves,
  chessRef,
  launchers,
  liveSealed,
  liveSnapshot,
  live,
  playerPlate,
  friendSealed,
  coachMove,
  effectiveShowEvalBar,
  isNarrow,
  shownOpeningName,
  isEvaluating,
  coachExpanded,
  setCoachExpanded,
  showBestMoveArrow,
  setShowBestMoveArrow,
  canUndo,
}: GameHeaderProps) {
  return (
    <>
      {/* Top Compact HUD Bar: Match Coach vs Puzzle Banner vs Endgame Dojo Banner */}
      {screen === 'puzzle' && puzzle.rush ? (
        <RushHud run={puzzle.rush} playerColor={puzzle.puzzlePlayerColor} onQuit={() => puzzle.stopRush() || handleReturnToTitle(true)} />
      ) : screen === 'puzzle' && puzzle.activePuzzle ? (
        <PuzzleBanner
          puzzle={puzzle.activePuzzle}
          isDaily={puzzle.isDailySession}
          playerColor={puzzle.puzzlePlayerColor}
          currentTurn={currentTurn}
          stepIndex={puzzle.puzzleStepIndex}
          feedbackStatus={puzzle.puzzleFeedback}
          feedbackNote={puzzle.puzzleFeedbackNote}
          hintLevel={puzzle.puzzleHintLevel}
          wrongCount={puzzle.puzzleWrongCount}
          activeStreak={puzzle.activeStreak}
          isReplying={puzzle.isPuzzleReplying}
          muted={profile.preferences.muted}
          threatRadar={profile.preferences.threatRadar}
          onToggleMute={() => updatePrefs({ muted: !profile.preferences.muted })}
          onToggleRadar={() => {
            audioEngine.playUiClick();
            updatePrefs({ threatRadar: !profile.preferences.threatRadar, threatsChosen: true });
          }}
          onRevealStep={puzzle.handlePuzzleRevealStep}
          onNext={closedResult ? nextPuzzle : null}
          onBackToTitle={() => handleReturnToTitle(true)}
        />
      ) : screen === 'dojo' && dojo.activeDrill ? (
        <DojoBanner
          drill={dojo.activeDrill}
          playerMoves={dojo.dojoPlayerMoves}
          status={dojo.dojoStatus}
          isThinking={dojo.isDojoThinking}
          coachOverlayEnabled={dojo.coachOverlayEnabled}
          guide={dojo.dojoGuide}
          slip={dojo.dojoSlip}
          muted={profile.preferences.muted}
          onToggleMute={() => updatePrefs({ muted: !profile.preferences.muted })}
          onResult={closedResult ? () => setResultClosed(false) : null}
          onBackToTitle={() => handleReturnToTitle(true)}
        />
      ) : screen === 'grimoire' && grimoire.activeTrap ? (
        <GrimoireBanner
          trap={grimoire.activeTrap}
          stage={grimoire.stage}
          status={grimoire.status}
          completedMoves={grimoire.playerProgress.completedPlayerMoves}
          totalMoves={grimoire.playerProgress.totalPlayerMoves}
          isOpponentMoving={grimoire.isOpponentMoving}
          lastFeedback={grimoire.lastFeedback}
          isMoveShown={grimoire.isMoveShown}
          currentStep={grimoire.currentStep}
          lastOpponentNote={grimoire.lastOpponentNote}
          muted={profile.preferences.muted}
          onToggleMute={() => updatePrefs({ muted: !profile.preferences.muted })}
          onResult={closedResult ? () => setResultClosed(false) : null}
          onBackToTitle={() => handleReturnToTitle(true)}
        />
      ) : faceToFace ? (
        <header className="relative z-20 pt-[env(safe-area-inset-top)] flex flex-col short:justify-between">
          {tablePlayer(topColor)}
          {isShort && tablePlayer(orientation)}
        </header>
      ) : (
        screen !== 'title' &&
        !highlightReel.isPlaying && (
          <header className="relative z-20 pt-[env(safe-area-inset-top)] flex flex-col">
            {/* Slim Wizard's Tower Campaign Floor & Trial Timer Strip */}
            {mode === 'tower' && !reviewSummary && (
              <TowerHudBanner
                floorSpec={tower.activeTowerSpec}
                trialEnabled={tower.towerTrialEnabled}
                clockMs={tower.towerClockMs}
                isPlayerTurn={currentTurn === playerColor && !isBotThinking}
              />
            )}

            {/* Serverless WhatsApp Rivalry Turn Banner (Move 1 Prompt, Incoming Replay, Gold Share CTA) */}
            {mode === 'whatsapp_rivalry' && !reviewSummary && (
              <WhatsAppTurnBanner
                whiteName={rivalry.rivalryWhiteName}
                blackName={rivalry.rivalryBlackName}
                playerColor={playerColor}
                currentTurn={currentTurn}
                latestMove={latestMove}
                totalPlies={moves.length}
                lastMoveTimestamp={rivalry.rivalryLastMoveTs}
                shareUrl={rivalry.whatsAppShareUrl}
                isGameOver={chessRef.current.isGameOver()}
                canUndoBeforeSend={moves.length > rivalry.rivalryMinPlyForUndo}
                onUndoBeforeSend={launchers.handleUndo}
              />
            )}

            {liveSealed && liveSnapshot && (
              <LiveGameBar
                snapshot={liveSnapshot}
                isMyTurn={currentTurn === playerColor}
                game={live.gameRef.current}
                onEnableAlerts={live.enableAlerts}
              />
            )}

            {isShort && playerPlate(topColor)}

            {!friendSealed && (
              <CoachPill
                latestMove={coachMove}
                evalSealed={tower.trialSealsRadarAndEval && !reviewSummary}
                score={
                  effectiveShowEvalBar && isNarrow && latestMove && !latestMove.isCheckmate
                    ? formatEvalLabel(latestMove.evalAfterCp, latestMove.mateIn ?? null)
                    : null
                }
                openingName={shownOpeningName}
                isEvaluating={isEvaluating}
                expanded={coachExpanded}
                onToggleExpand={() => setCoachExpanded((p) => !p)}
                onCloseExpand={() => setCoachExpanded(false)}
                showBestMoveArrow={showBestMoveArrow}
                onToggleBestMoveArrow={() => setShowBestMoveArrow((p) => !p)}
                canRewindBlunder={canUndo}
                onRewindBlunder={launchers.handleUndo}
              />
            )}
            {!isShort && playerPlate(topColor)}
            {isShort && <div className="mt-auto">{playerPlate(orientation)}</div>}
          </header>
        )
      )}
    </>
  );
}
