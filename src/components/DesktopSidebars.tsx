import React from 'react';
import { ArrowRight } from './icons';
import { Choice, QUIET_BUTTON } from './home/ui';
import { getNextDojoDrill, getTotalDojoStars, MAX_DOJO_STARS } from '../chess/dojo';
import {
  getMasteredTrapCount,
  getNextTrapSpell,
  TOTAL_GRIMOIRE_SPELLS,
} from '../chess/grimoire';
import {
  getPuzzleDifficulty,
  getPuzzlePlayerColor,
} from '../chess/puzzles';
import {
  CLASSIFICATION_META,
  type DojoProgress,
  type EndgameDrill,
  type EvaluatedMove,
  type GrimoireProgress,
  type GrimoireStage,
  type TacticalPuzzle,
  type ThreatInfo,
  type TrapSpell,
} from '../chess/types';
import { audioEngine } from '../services/audio';

const Panel: React.FC<{ title: React.ReactNode; note?: React.ReactNode; children: React.ReactNode; actions?: React.ReactNode }> = ({
  title,
  note,
  children,
  actions,
}) => (
  <aside className="hidden lg:flex w-80 shrink-0 flex-col bg-edge">
    <div className="px-5 pt-5 pb-4">
      <h2 className="font-display text-[23px] font-bold leading-[1.15] text-ivory">{title}</h2>
      {note && <p className="mt-0.5 text-[16px] leading-snug text-mute">{note}</p>}
    </div>
    {children}
    {actions && <div className="mt-auto flex flex-col gap-px">{actions}</div>}
  </aside>
);

const Facts: React.FC<{ rows: [React.ReactNode, React.ReactNode, string?][] }> = ({ rows }) => (
  <dl className="px-5 pb-4 space-y-1.5 text-[16px] leading-snug">
    {rows.map(([name, value, testId], i) => (
      <div key={i} className="flex items-baseline justify-between gap-4">
        <dt className="text-mute">{name}</dt>
        <dd className="text-right font-semibold tabular-nums text-ivory" data-testid={testId}>
          {value}
        </dd>
      </div>
    ))}
  </dl>
);

/** The moves so far, two to a row. */
const Moves: React.FC<{ sans: string[]; empty: string }> = ({ sans, empty }) => (
  <div className="flex-1 min-h-0 overflow-y-auto">
    {sans.length === 0 ? (
      <p className="px-5 py-3 text-[16px] text-mute">{empty}</p>
    ) : (
      <ol className="grid grid-cols-[3rem_1fr_1fr] text-[17px] tabular-nums" translate="no">
        {sans.map((san, i) => (
          <React.Fragment key={i}>
            {i % 2 === 0 && <li className="pl-5 py-1.5 bg-tile text-mute">{i / 2 + 1}.</li>}
            <li className={`px-3 py-1.5 font-semibold text-ivory ${i % 2 ? 'bg-tile-2' : 'bg-tile'} ${i === sans.length - 1 ? 'lit' : ''}`}>{san}</li>
          </React.Fragment>
        ))}
      </ol>
    )}
  </div>
);

export interface PuzzleChronicleSidebarProps {
  activePuzzle: TacticalPuzzle;
  isDailySession: boolean;
  activeStreak: number;
  solvedIds: string[];
  puzzleMovesSan: string[];
  onNext: () => void;
  onOpenLibrary: () => void;
}

export const PuzzleChronicleSidebar: React.FC<PuzzleChronicleSidebarProps> = ({
  activePuzzle,
  isDailySession,
  activeStreak,
  solvedIds,
  puzzleMovesSan,
  onNext,
  onOpenLibrary,
}) => {
  const diff = getPuzzleDifficulty(activePuzzle.rating);

  return (
    <Panel
      title="Puzzle"
      note={isDailySession ? 'Daily puzzle' : 'Practice'}
      actions={
        <>
          <button type="button" onClick={onNext} className={QUIET_BUTTON}>
            <span>Next puzzle</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              onOpenLibrary();
            }}
            className={QUIET_BUTTON}
          >
            All puzzles
          </button>
        </>
      }
    >
      <Facts
        rows={[
          ['Difficulty', diff.label, 'sidebar-puzzle-difficulty'],
          ['Theme', activePuzzle.motif],
          ['Rating', activePuzzle.rating],
          ['Side', getPuzzlePlayerColor(activePuzzle) === 'w' ? 'White' : 'Black'],
          ['Solved', solvedIds.length],
          ['Days in a row', activeStreak],
        ]}
      />
      <Moves sans={puzzleMovesSan} empty="Find a winning move." />
    </Panel>
  );
};

export interface DojoChronicleSidebarProps {
  activeDrill: EndgameDrill;
  dojoProgress: DojoProgress;
  dojoMovesSan: string[];
  onLaunchDojoDrill: (drill: EndgameDrill) => void;
  onOpenDojoLibrary: () => void;
}

export const DojoChronicleSidebar: React.FC<DojoChronicleSidebarProps> = ({
  activeDrill,
  dojoProgress,
  dojoMovesSan,
  onLaunchDojoDrill,
  onOpenDojoLibrary,
}) => {
  const totalStars = getTotalDojoStars(dojoProgress);
  const bestRec = dojoProgress[activeDrill.id];
  const nextDrill = getNextDojoDrill(activeDrill.id);

  return (
    <Panel
      title="Endgame"
      note={activeDrill.category}
      actions={
        <>
          {nextDrill && (
            <button type="button" onClick={() => onLaunchDojoDrill(nextDrill)} className={QUIET_BUTTON}>
              <span>Next endgame</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              onOpenDojoLibrary();
            }}
            className={QUIET_BUTTON}
          >
            All endgames
          </button>
        </>
      }
    >
      <Facts
        rows={[
          ['Objective', activeDrill.objectiveLabel],
          ['Opponent', 'Stockfish'],
          ...(activeDrill.objective !== 'hold_draw'
            ? ([['Three stars', `${activeDrill.starThresholds[0]} moves`]] as [string, string][])
            : []),
          ['Your best', bestRec ? `${bestRec.bestMoves} moves` : 'Not yet'],
          ['Stars, all endgames', `${totalStars} / ${MAX_DOJO_STARS}`],
        ]}
      />
      <Moves sans={dojoMovesSan} empty="Make your first move." />
    </Panel>
  );
};

export interface GrimoireChronicleSidebarProps {
  activeTrap: TrapSpell;
  stage: GrimoireStage;
  grimoireProgress: GrimoireProgress;
  movesSan: string[];
  onSwitchStage: (nextStage: GrimoireStage) => void;
  onLaunchTrap: (trap: TrapSpell, stage?: GrimoireStage) => void;
  onOpenGrimoireLibrary: () => void;
}

export const GrimoireChronicleSidebar: React.FC<GrimoireChronicleSidebarProps> = ({
  activeTrap,
  stage,
  grimoireProgress,
  movesSan,
  onSwitchStage,
  onLaunchTrap,
  onOpenGrimoireLibrary,
}) => {
  const masteredCount = getMasteredTrapCount(grimoireProgress);
  const record = grimoireProgress[activeTrap.id];
  const nextTrap = getNextTrapSpell(activeTrap.id);
  const isLearn = stage === 'learn';

  return (
    <Panel
      title={activeTrap.line ? 'Opening trainer' : 'Lesson'}
      note={activeTrap.line ? `${activeTrap.title}, line ${activeTrap.line.index + 1} of ${activeTrap.line.total}` : activeTrap.openingFamily}
      actions={
        <>
          {nextTrap && (
            <button type="button" onClick={() => onLaunchTrap(nextTrap, 'learn')} className={QUIET_BUTTON}>
              <span className="truncate">Next: {nextTrap.title}</span>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              onOpenGrimoireLibrary();
            }}
            className={QUIET_BUTTON}
          >
            {activeTrap.line ? 'Back to openings' : `All ${TOTAL_GRIMOIRE_SPELLS} lessons`}
          </button>
        </>
      }
    >
      <Facts
        rows={[
          ['You play', activeTrap.playsAs === 'w' ? 'White' : 'Black'],
          ['Length', `${activeTrap.moveCount} moves`],
          ...(!activeTrap.line
            ? ([
                ['Status', record?.mastered ? 'Mastered' : record?.learned ? 'Learned' : 'New'],
                ['Lessons mastered', `${masteredCount} / ${TOTAL_GRIMOIRE_SPELLS}`],
              ] as [string, string][])
            : []),
        ]}
      />
      <Choice
        label="How to practise"
        value={stage}
        options={[
          { id: 'learn', label: 'Learn' },
          { id: 'cast', label: 'From memory' },
        ]}
        onChange={onSwitchStage}
      />
      <Moves sans={movesSan} empty={isLearn ? 'Follow the arrow and play each move.' : 'Play the moves from memory. Hints are off.'} />
    </Panel>
  );
};

export interface MatchChronicleSidebarProps {
  openingName: string;
  elo: number;
  moveRows: { num: number; white?: EvaluatedMove; black?: EvaluatedMove }[];
  trialSealsRadarAndEval: boolean;
  effectiveThreatRadar: boolean;
  threats: ThreatInfo;
}

export const MatchChronicleSidebar: React.FC<MatchChronicleSidebarProps> = ({
  openingName,
  elo,
  moveRows,
  trialSealsRadarAndEval,
  effectiveThreatRadar,
  threats,
}) => {
  const last = moveRows[moveRows.length - 1];
  const cell = (move: EvaluatedMove | undefined, tone: string) => {
    const meta = move && CLASSIFICATION_META[move.classification];
    const isLast = move && move === (last?.black ?? last?.white);
    return (
      <li className={`px-3 py-1.5 flex items-baseline justify-between gap-2 font-semibold text-ivory ${isLast ? 'lit' : tone}`}>
        {move && <span>{move.san}</span>}
        {meta && (
          <span className="text-[15px] font-bold" style={{ color: meta.color }}>
            {meta.symbol}
          </span>
        )}
      </li>
    );
  };
  return (
    <Panel title="Moves" note={openingName || <>Elo {elo}</>}>
      <div className="flex-1 min-h-0 overflow-y-auto">
        {moveRows.length === 0 ? (
          <p className="px-5 py-3 text-[16px] text-mute">No moves played yet. Select a piece to begin.</p>
        ) : (
          <ol className="grid grid-cols-[3rem_1fr_1fr] text-[17px] tabular-nums" translate="no">
            {moveRows.map((row) => (
              <React.Fragment key={row.num}>
                <li className="pl-5 py-1.5 bg-tile text-mute">{row.num}.</li>
                {cell(row.white, 'bg-tile')}
                {cell(row.black, 'bg-tile-2')}
              </React.Fragment>
            ))}
          </ol>
        )}
      </div>
      <p className="px-5 py-4 text-[16px] text-mute">
        {trialSealsRadarAndEval
          ? 'Threats are hidden in this game'
          : effectiveThreatRadar
            ? `Pieces in danger: ${threats.hangingSquares.length}`
            : 'Threats are off'}
      </p>
    </Panel>
  );
};
