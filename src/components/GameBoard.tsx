import type { Color, Square } from 'chess.js';
import { lazy, type RefObject, Suspense } from 'react';
import { describeMove } from '../chess/describe';
import type {
  CriticalPositionHint,
  EvaluatedMove,
  LastMoveVisual,
  MatchSummary,
  PlayerProfile,
  PremoveSpec,
  TacticalMotif,
  ThreatInfo,
  ViewMode,
} from '../chess/types';
import type { useDojoSession } from '../hooks/useDojoSession';
import type { useGrimoireSession } from '../hooks/useGrimoireSession';
import type { useHighlightReel } from '../hooks/useHighlightReel';
import type { AppScreenState } from '../hooks/usePuzzleSession';
import type { useVoiceCommand } from '../hooks/useVoiceCommand';
import { BoardKeyboard } from './BoardKeyboard';
import { ChessBoard2D } from './ChessBoard2D';

// Three.js is the largest part of the app, so it loads separately from the interface
export const loadScene3D = () => import('./ChessScene3D');
const ChessScene3D = lazy(() => loadScene3D().then((m) => ({ default: m.ChessScene3D })));

interface GameBoardProps {
  profileLoaded: boolean;
  screen: AppScreenState;
  viewMode: ViewMode;
  highlightReel: ReturnType<typeof useHighlightReel>;
  displayedFen: string;
  orientation: Color;
  profile: PlayerProfile;
  fogState: { visibleSquares: Set<Square>; shroudedEnemySquares: Square[] } | null;
  playerColor: Color;
  selectedSquare: Square | null;
  legalTargetSquares: Square[];
  captureTargetSquares: Square[];
  displayedLastMove: LastMoveVisual | null;
  effectiveThreatRadar: boolean;
  threats: ThreatInfo;
  bestMoveArrow: { from: Square; to: Square } | null;
  reviewSummary: MatchSummary | null;
  premoveOrigin: Square | null;
  queuedPremove: PremoveSpec | null;
  touchMoveLockedSquare: Square | null;
  grimoire: ReturnType<typeof useGrimoireSession>;
  dojo: ReturnType<typeof useDojoSession>;
  shownMotif: TacticalMotif | null;
  voiceCommand: ReturnType<typeof useVoiceCommand>;
  criticalHint: CriticalPositionHint | null;
  resetCameraNonce: number;
  handleSquareClick: (sq: Square) => void;
  faceToFace: boolean;
  showsReview: boolean;
  closedResult: boolean;
  moves: EvaluatedMove[];
  rewindUsedRef: RefObject<boolean>;
  dragColor: Color | null;
  latestMove: EvaluatedMove | null;
}

/** The board of the chosen style, with its keyboard controls and spoken moves. */
export function GameBoard({
  profileLoaded,
  screen,
  viewMode,
  highlightReel,
  displayedFen,
  orientation,
  profile,
  fogState,
  playerColor,
  selectedSquare,
  legalTargetSquares,
  captureTargetSquares,
  displayedLastMove,
  effectiveThreatRadar,
  threats,
  bestMoveArrow,
  reviewSummary,
  premoveOrigin,
  queuedPremove,
  touchMoveLockedSquare,
  grimoire,
  dojo,
  shownMotif,
  voiceCommand,
  criticalHint,
  resetCameraNonce,
  handleSquareClick,
  faceToFace,
  showsReview,
  closedResult,
  moves,
  rewindUsedRef,
  dragColor,
  latestMove,
}: GameBoardProps) {
  const isPlaying = screen === 'playing' && !reviewSummary && !highlightReel.isPlaying;
  /** The same for both boards */
  const shared = {
    fen: displayedFen,
    orientation,
    themeId: profile.preferences.theme,
    boardColor: profile.preferences.boardColor,
    pieceFinish: profile.preferences.pieceFinish,
    fogOfWarEnabled: Boolean(fogState),
    fogViewerColor: playerColor,
    visibleSquares: fogState?.visibleSquares ?? null,
    selectedSquare: highlightReel.isPlaying ? null : selectedSquare,
    legalTargetSquares: highlightReel.isPlaying ? [] : legalTargetSquares,
    captureTargetSquares: highlightReel.isPlaying ? [] : captureTargetSquares,
    lastMove: displayedLastMove,
    threatRadarEnabled: screen === 'grimoire' || highlightReel.isPlaying ? false : effectiveThreatRadar,
    threats,
    bestMoveArrow,
    premoveOrigin: screen === 'playing' && !reviewSummary ? premoveOrigin : null,
    queuedPremove: screen === 'playing' && !reviewSummary ? queuedPremove : null,
    touchMoveLockedSquare: screen === 'playing' && !reviewSummary ? touchMoveLockedSquare : null,
    dojoGuide: screen === 'grimoire' ? grimoire.grimoireGuide : screen === 'dojo' && dojo.coachOverlayEnabled ? dojo.dojoGuide : null,
    tacticalMotif: highlightReel.isPlaying ? highlightReel.activeMotif : !reviewSummary ? shownMotif : null,
    voiceAmbiguousSquares: isPlaying ? voiceCommand.ambiguousSquares : [],
    voiceConfirmSquare: isPlaying ? voiceCommand.confirmFlash : null,
    guidedAuraSquare: isPlaying && profile.preferences.guidedPlayMode === 'aura' && criticalHint?.isCritical ? criticalHint.keyPieceSquare : null,
    onSquareClick: handleSquareClick,
  };

  return (
    <>
      {!profileLoaded || screen === 'title' ? null : viewMode === '3d' || highlightReel.isPlaying ? (
        <Suspense
          fallback={
            <div className="absolute inset-0 grid place-items-center text-[15px] text-mute">Setting up the board…</div>
          }
        >
          <ChessScene3D
            {...shared}
            isTitleMode={false}
            highlightFocus={highlightReel.isPlaying ? highlightReel.highlightFocus : null}
            resetCameraNonce={resetCameraNonce}
          />
        </Suspense>
      ) : (
        <ChessBoard2D
          {...shared}
          facePlayers={faceToFace}
          still={showsReview || closedResult}
          dealt={screen === 'playing' && moves.length === 0 && !rewindUsedRef.current}
          dragColor={dragColor}
        />
      )}

      {profileLoaded && screen !== 'title' && viewMode === '3d' && !highlightReel.isPlaying && (
        <BoardKeyboard
          fen={displayedFen}
          orientation={orientation}
          selectedSquare={selectedSquare}
          legalTargetSquares={legalTargetSquares}
          visibleSquares={fogState?.visibleSquares ?? null}
          onSquareClick={handleSquareClick}
        />
      )}
      <p className="sr-only" aria-live="polite" data-testid="move-announcer">
        {screen === 'playing' && latestMove
          ? fogState && latestMove.color !== playerColor && !fogState.visibleSquares.has(latestMove.to)
            ? 'Your opponent moved in the fog'
            : describeMove(latestMove)
          : ''}
      </p>
    </>
  );
}
