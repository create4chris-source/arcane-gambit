import type { EvaluatedMove, MatchSummary, PlayerProfile, ThreatInfo } from '../chess/types';
import type { useDojoSession } from '../hooks/useDojoSession';
import type { useGrimoireSession } from '../hooks/useGrimoireSession';
import type { AppScreenState, usePuzzleSession } from '../hooks/usePuzzleSession';
import {
  DojoChronicleSidebar,
  GrimoireChronicleSidebar,
  MatchChronicleSidebar,
  PuzzleChronicleSidebar,
} from './DesktopSidebars';
import { type HomeSegment, type HomeTab, lessonHome } from './home/places';

interface GameSidebarsProps {
  screen: AppScreenState;
  puzzle: ReturnType<typeof usePuzzleSession>;
  profile: PlayerProfile;
  openHome: (tab: HomeTab, segment?: HomeSegment) => void;
  dojo: ReturnType<typeof useDojoSession>;
  grimoire: ReturnType<typeof useGrimoireSession>;
  reviewSummary: MatchSummary | null;
  shownOpeningName: string;
  moveRows: { num: number; white?: EvaluatedMove; black?: EvaluatedMove }[];
  engineHelpSealed: boolean;
  effectiveThreatRadar: boolean;
  threats: ThreatInfo;
}

/** The list beside the board on wide screens. */
export function GameSidebars({
  screen,
  puzzle,
  profile,
  openHome,
  dojo,
  grimoire,
  reviewSummary,
  shownOpeningName,
  moveRows,
  engineHelpSealed,
  effectiveThreatRadar,
  threats,
}: GameSidebarsProps) {
  return (
    <>
      {/* Desktop-only Compact Tactical Chronicle Sidebar in Puzzle Mode */}
      {screen === 'puzzle' && puzzle.activePuzzle && !puzzle.activePuzzle.mistake && !puzzle.rush && (
        <PuzzleChronicleSidebar
          activePuzzle={puzzle.activePuzzle}
          isDailySession={puzzle.isDailySession}
          activeStreak={puzzle.activeStreak}
          solvedIds={profile.puzzleStats.solvedIds}
          puzzleMovesSan={puzzle.puzzleMovesSan}
          onNext={() => void puzzle.launchPractice(puzzle.isDailySession ? null : puzzle.practiceMotif)}
          onOpenLibrary={() => openHome('puzzles')}
        />
      )}

      {/* Desktop-only Compact Endgame Dojo Sidebar */}
      {screen === 'dojo' && dojo.activeDrill && (
        <DojoChronicleSidebar
          activeDrill={dojo.activeDrill}
          dojoProgress={profile.dojoProgress}
          dojoMovesSan={dojo.dojoMovesSan}
          onLaunchDojoDrill={dojo.launchDojoDrill}
          onOpenDojoLibrary={() => openHome('learn', 'endgames')}
        />
      )}

      {/* Desktop-only Compact Trap Grimoire Sidebar */}
      {screen === 'grimoire' && grimoire.activeTrap && (
        <GrimoireChronicleSidebar
          activeTrap={grimoire.activeTrap}
          stage={grimoire.stage}
          grimoireProgress={profile.grimoireProgress}
          movesSan={grimoire.movesSan}
          onSwitchStage={grimoire.switchStage}
          onLaunchTrap={grimoire.launchTrap}
          onOpenGrimoireLibrary={() => openHome('learn', lessonHome(grimoire.activeTrap))}
        />
      )}

      {/* Desktop-only Compact Notation Sheet (lg: only — never clutters mobile!) */}
      {screen === 'playing' && !reviewSummary && (
        <MatchChronicleSidebar
          openingName={shownOpeningName}
          elo={profile.elo}
          moveRows={moveRows}
          trialSealsRadarAndEval={engineHelpSealed}
          effectiveThreatRadar={effectiveThreatRadar}
          threats={threats}
        />
      )}
    </>
  );
}
