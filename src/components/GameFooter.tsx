import type { Color, Square } from 'chess.js';
import type { ReactNode, Dispatch, SetStateAction } from 'react';
import type { EvaluatedMove, PlayerProfile, ViewMode } from '../chess/types';
import type { useDojoSession } from '../hooks/useDojoSession';
import type { useGrimoireSession } from '../hooks/useGrimoireSession';
import type { useHighlightReel } from '../hooks/useHighlightReel';
import type { useModeLaunchers } from '../hooks/useModeLaunchers';
import type { AppScreenState, usePuzzleSession } from '../hooks/usePuzzleSession';
import type { useTowerMode } from '../hooks/useTowerMode';
import { audioEngine } from '../services/audio';
import { BottomDock } from './BottomDock';
import { DojoBottomDock } from './DojoBottomDock';
import { LessonMoves } from './GameParts';
import { GrimoireBottomDock } from './GrimoireBottomDock';
import { type HomeSegment, type HomeTab, lessonHome } from './home/places';
import { MoveStrip } from './MoveStrip';
import { PuzzleBottomDock } from './PuzzleBottomDock';

interface GameFooterProps {
  screen: AppScreenState;
  puzzle: ReturnType<typeof usePuzzleSession>;
  profile: PlayerProfile;
  chooseView: (next: ViewMode) => void;
  openHome: (tab: HomeTab, segment?: HomeSegment) => void;
  setResetCameraNonce: Dispatch<SetStateAction<number>>;
  dojo: ReturnType<typeof useDojoSession>;
  grimoire: ReturnType<typeof useGrimoireSession>;
  highlightReel: ReturnType<typeof useHighlightReel>;
  isShort: boolean;
  faceToFace: boolean;
  tablePlayer: (color: Color) => ReactNode;
  orientation: Color;
  playerPlate: (color: Color) => ReactNode;
  showsReview: boolean;
  fogState: { visibleSquares: Set<Square>; shroudedEnemySquares: Square[] } | null;
  moves: EvaluatedMove[];
  peekedMove: { fen: string; move: EvaluatedMove | null } | null;
  peekPly: number | null;
  setPeekPly: Dispatch<SetStateAction<number | null>>;
  viewMode: ViewMode;
  effectiveThreatRadar: boolean;
  canUndo: boolean;
  friendSealed: boolean;
  tower: ReturnType<typeof useTowerMode>;
  liveSealed: boolean;
  engineHelpSealed: boolean;
  suggestionsAllowed: boolean;
  toggleSuggestions: () => void;
  launchers: ReturnType<typeof useModeLaunchers>;
  updatePrefs: (patch: Partial<PlayerProfile['preferences']>) => void;
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
}

/** Everything below the board: the player, the moves and the buttons. */
export function GameFooter({
  screen,
  puzzle,
  profile,
  chooseView,
  openHome,
  setResetCameraNonce,
  dojo,
  grimoire,
  highlightReel,
  isShort,
  faceToFace,
  tablePlayer,
  orientation,
  playerPlate,
  showsReview,
  fogState,
  moves,
  peekedMove,
  peekPly,
  setPeekPly,
  viewMode,
  effectiveThreatRadar,
  canUndo,
  friendSealed,
  tower,
  liveSealed,
  engineHelpSealed,
  suggestionsAllowed,
  toggleSuggestions,
  launchers,
  updatePrefs,
  setMenuOpen,
}: GameFooterProps) {
  return (
    <>
      {/* The row under the board */}
      {screen === 'puzzle' && puzzle.rush ? null : screen === 'puzzle' && puzzle.activePuzzle ? (
        <footer className="relative z-20 pb-[env(safe-area-inset-bottom)] flex flex-col">
          <LessonMoves moves={puzzle.puzzleMovesSan} />
          <PuzzleBottomDock
            viewMode={profile.preferences.viewMode}
            hintLevel={puzzle.puzzleHintLevel}
            canHint={
              puzzle.puzzleFeedback !== 'solved' &&
              !puzzle.isPuzzleReplying &&
              puzzle.puzzleHintLevel < 2
            }
            onHint={puzzle.handlePuzzleHint}
            onResetPuzzle={() =>
              puzzle.activePuzzle && puzzle.launchPuzzle(puzzle.activePuzzle, puzzle.isDailySession)
            }
            onChooseView={chooseView}
            onOpenLibrary={() => openHome('puzzles')}
            onResetCamera={() => {
              audioEngine.playUiClick();
              setResetCameraNonce((n) => n + 1);
            }}
          />
        </footer>
      ) : screen === 'dojo' && dojo.activeDrill ? (
        <footer className="relative z-20 pb-[env(safe-area-inset-bottom)] flex flex-col">
          <LessonMoves moves={dojo.dojoMovesSan} />
          <DojoBottomDock
            viewMode={profile.preferences.viewMode}
            coachOverlayEnabled={dojo.coachOverlayEnabled}
            canUndo={dojo.canUndoDojo}
            canHint={!dojo.isDojoThinking && !dojo.isHintLoading && dojo.dojoStatus === 'playing'}
            isHintLoading={dojo.isHintLoading}
            onHint={dojo.requestDojoHint}
            onToggleCoachOverlay={dojo.toggleCoachOverlay}
            onUndo={dojo.undoDojoTurn}
            onResetDrill={dojo.resetDojoDrill}
            onChooseView={chooseView}
            onOpenDojoLibrary={() => openHome('learn', 'endgames')}
            onResetCamera={() => {
              audioEngine.playUiClick();
              setResetCameraNonce((n) => n + 1);
            }}
          />
        </footer>
      ) : screen === 'grimoire' && grimoire.activeTrap ? (
        <footer className="relative z-20 pb-[env(safe-area-inset-bottom)] flex flex-col">
          <LessonMoves moves={grimoire.movesSan} />
          <GrimoireBottomDock
            viewMode={profile.preferences.viewMode}
            stage={grimoire.stage}
            onSwitchStage={grimoire.switchStage}
            onResetTrap={grimoire.resetTrap}
            onChooseView={chooseView}
            onOpenGrimoireLibrary={() => openHome('learn', lessonHome(grimoire.activeTrap))}
            onResetCamera={() => {
              audioEngine.playUiClick();
              setResetCameraNonce((n) => n + 1);
            }}
          />
        </footer>
      ) : (
        screen !== 'title' &&
        !highlightReel.isPlaying && (
          <footer className="relative z-20 pb-[env(safe-area-inset-bottom)] flex flex-col">
            {!isShort && (faceToFace ? tablePlayer(orientation) : playerPlate(orientation))}
            {!faceToFace && !showsReview && !fogState && (
              <MoveStrip moves={moves} ply={peekedMove ? peekPly : null} onLook={setPeekPly} />
            )}
            <BottomDock
              viewMode={viewMode}
              flatOnly={faceToFace}
              threatRadar={effectiveThreatRadar}
              canUndo={canUndo}
              friendGame={friendSealed}
              rewindSealed={tower.trialDisablesRewind || liveSealed}
              radarSealed={engineHelpSealed}
              suggestions={suggestionsAllowed ? profile.preferences.moveSuggestions : null}
              onToggleSuggestions={toggleSuggestions}
              onUndo={launchers.handleUndo}
              onToggleRadar={() => {
                if (engineHelpSealed) return;
                audioEngine.playUiClick();
                updatePrefs({ threatRadar: !profile.preferences.threatRadar, threatsChosen: true });
              }}
              onChooseView={chooseView}
              onResetCamera={() => {
                audioEngine.playUiClick();
                setResetCameraNonce((n) => n + 1);
              }}
              onOpenMenu={() => {
                audioEngine.playUiClick();
                setMenuOpen(true);
              }}
            />
          </footer>
        )
      )}
    </>
  );
}
