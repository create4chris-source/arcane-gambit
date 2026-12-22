import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Eye,
  EyeOff,
  Flame,
  GraduationCap,
  Library,
  ScrollText,
  Star,
} from 'lucide-react';
import { ENDGAME_DOJO_DRILLS, getNextDojoDrill, getTotalDojoStars, MAX_DOJO_STARS } from '../chess/dojo';
import {
  getMasteredTrapCount,
  getNextTrapSpell,
  TOTAL_GRIMOIRE_SPELLS,
} from '../chess/grimoire';
import {
  CURATED_PUZZLES,
  getPuzzleDifficulty,
  getPuzzlePlayerColor,
  pickNextPracticePuzzle,
} from '../chess/puzzles';
import {
  CLASSIFICATION_META,
  type DojoCoachGuide,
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

export interface PuzzleChronicleSidebarProps {
  activePuzzle: TacticalPuzzle;
  isDailySession: boolean;
  activeStreak: number;
  solvedIds: string[];
  puzzleMovesSan: string[];
  dailyPuzzleId: string;
  onLaunchPuzzle: (puzzle: TacticalPuzzle, isDaily: boolean) => void;
  onOpenLibrary: () => void;
}

export const PuzzleChronicleSidebar: React.FC<PuzzleChronicleSidebarProps> = ({
  activePuzzle,
  isDailySession,
  activeStreak,
  solvedIds,
  puzzleMovesSan,
  dailyPuzzleId,
  onLaunchPuzzle,
  onOpenLibrary,
}) => {
  const diff = getPuzzleDifficulty(activePuzzle.rating);

  return (
    <aside className="hidden lg:flex w-72 shrink-0 flex-col bg-[#10141F] border-l border-white/8 p-4">
      <div className="flex items-center justify-between pb-3 border-b border-white/8">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#F3EFE6]">
            Tactical Chronicle
          </h2>
          <p className="text-xs text-[#A9B1C2] truncate max-w-[180px]">
            {isDailySession ? 'Daily Challenge' : 'Bonus Practice'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 font-mono-chess text-xs text-[#D4AF37]">
          <Flame className="w-3.5 h-3.5" />
          {activeStreak}d
        </span>
      </div>

      <div className="py-3 border-b border-white/8 space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#768096]">Difficulty</span>
          <span
            data-testid="sidebar-puzzle-difficulty"
            className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold tracking-wide whitespace-nowrap ${diff.bgClass} ${diff.borderClass} ${diff.textClass}`}
          >
            {diff.label}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#768096]">Motif</span>
          <span className="text-[#F3EFE6] font-medium">{activePuzzle.motif}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#768096]">Rating</span>
          <span className="font-mono-chess text-[#D4AF37]">{activePuzzle.rating}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#768096]">Side</span>
          <span className="text-[#F3EFE6]">
            {getPuzzlePlayerColor(activePuzzle) === 'w' ? 'White' : 'Black'}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#768096]">Pack Progress</span>
          <span className="font-mono-chess text-[#7CEAE4]">
            {solvedIds.length}/{CURATED_PUZZLES.length}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-3">
        <div className="text-[11px] font-semibold text-[#768096] uppercase tracking-wider mb-2">
          Winning Line Played
        </div>
        {puzzleMovesSan.length === 0 ? (
          <p className="text-xs text-[#768096] py-4">
            Find the tactical strike to begin the line.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5 font-mono-chess text-xs">
            {puzzleMovesSan.map((san, idx) => (
              <span
                key={`${san}-${idx}`}
                className={`px-2 py-1 rounded-lg border ${
                  idx % 2 === 0
                    ? 'bg-[#1D2438] border-[#96BC4B]/40 text-[#C7E78B]'
                    : 'bg-[#141824] border-white/10 text-[#A9B1C2]'
                }`}
              >
                {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : ''}
                {san}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-white/8 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            const next = pickNextPracticePuzzle(solvedIds, activePuzzle.id);
            onLaunchPuzzle(next, next.id === dailyPuzzleId);
          }}
          className="ui-press w-full min-h-[44px] px-3 rounded-xl bg-[#1D2438] hover:bg-[#252E47] border border-[#D4AF37]/40 text-[#F3EFE6] text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>Next Practice Puzzle</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.playUiClick();
            onOpenLibrary();
          }}
          className="ui-press w-full min-h-[44px] px-3 rounded-xl bg-[#0F131E] hover:bg-[#192033] border border-white/10 text-[#A9B1C2] hover:text-[#F3EFE6] text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Library className="w-3.5 h-3.5 text-[#7CEAE4]" />
          <span>Browse Puzzles &amp; Dojo</span>
        </button>
      </div>
    </aside>
  );
};

export interface DojoChronicleSidebarProps {
  activeDrill: EndgameDrill;
  dojoProgress: DojoProgress;
  dojoMovesSan: string[];
  coachOverlayEnabled: boolean;
  dojoGuide: DojoCoachGuide | null;
  onToggleCoachOverlay: () => void;
  onLaunchDojoDrill: (drill: EndgameDrill) => void;
  onOpenDojoLibrary: () => void;
}

export const DojoChronicleSidebar: React.FC<DojoChronicleSidebarProps> = ({
  activeDrill,
  dojoProgress,
  dojoMovesSan,
  coachOverlayEnabled,
  dojoGuide,
  onToggleCoachOverlay,
  onLaunchDojoDrill,
  onOpenDojoLibrary,
}) => {
  const totalStars = getTotalDojoStars(dojoProgress);
  const bestRec = dojoProgress[activeDrill.id];
  const nextDrill = getNextDojoDrill(activeDrill.id);

  return (
    <aside className="hidden lg:flex w-72 shrink-0 flex-col bg-[#10141F] border-l border-white/8 p-4">
      <div className="flex items-center justify-between pb-3 border-b border-white/8">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#F3EFE6]">
            Endgame Dojo
          </h2>
          <p className="text-xs text-[#A9B1C2] truncate max-w-[175px]">
            Drill #{activeDrill.order} · {activeDrill.category}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 font-mono-chess text-xs text-[#E8C967]">
          <Star className="w-3.5 h-3.5 fill-[#E8C967]" />
          {totalStars}/{MAX_DOJO_STARS}
        </span>
      </div>

      <div className="py-3 border-b border-white/8 space-y-1.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[#768096]">Objective</span>
          <span className="text-[#7CEAE4] font-mono-chess font-medium">
            {activeDrill.objectiveLabel}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#768096]">Opponent</span>
          <span className="text-[#F3EFE6] font-medium">Grandmaster AI</span>
        </div>
        {activeDrill.objective !== 'hold_draw' && (
          <div className="flex items-center justify-between">
            <span className="text-[#768096]">Star Targets</span>
            <span className="font-mono-chess text-[11px] text-[#E8C967]">
              3★ ≤{activeDrill.starThresholds[0]} · 2★ ≤{activeDrill.starThresholds[1]}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-[#768096]">Best Record</span>
          <span className="inline-flex items-center gap-0.5 font-mono-chess text-[#E8C967]">
            {bestRec ? `${bestRec.stars}★ (${bestRec.bestMoves}m)` : 'Unmastered'}
          </span>
        </div>
      </div>

      {/* Coach Overlay Card */}
      <div className="py-3 border-b border-white/8 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-[#768096] uppercase tracking-wider">
            Coach Overlay
          </span>
          <button
            type="button"
            onClick={onToggleCoachOverlay}
            className="text-xs text-[#7CEAE4] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            {coachOverlayEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{coachOverlayEnabled ? 'On' : 'Off'}</span>
          </button>
        </div>
        {dojoGuide && (
          <p className="text-xs text-[#D7ECEB] leading-relaxed bg-[#141A2B] border border-white/8 rounded-xl p-2.5">
            {dojoGuide.tip}
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-3">
        <div className="text-[11px] font-semibold text-[#768096] uppercase tracking-wider mb-2">
          Drill Moves
        </div>
        {dojoMovesSan.length === 0 ? (
          <p className="text-xs text-[#768096] py-4">
            Make your first move against the Grandmaster.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5 font-mono-chess text-xs">
            {dojoMovesSan.map((san, idx) => (
              <span
                key={`${san}-${idx}`}
                className={`px-2 py-1 rounded-lg border ${
                  idx % 2 === 0
                    ? 'bg-[#1D2438] border-[#D4AF37]/35 text-[#F3EFE6]'
                    : 'bg-[#141824] border-white/10 text-[#A9B1C2]'
                }`}
              >
                {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : ''}
                {san}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-white/8 flex flex-col gap-2">
        {nextDrill && (
          <button
            type="button"
            onClick={() => onLaunchDojoDrill(nextDrill)}
            className="ui-press w-full min-h-[44px] px-3 rounded-xl bg-[#1D2438] hover:bg-[#252E47] border border-[#D4AF37]/40 text-[#F3EFE6] text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Next: {nextDrill.title.split(' ')[0]} Drill</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            audioEngine.playUiClick();
            onOpenDojoLibrary();
          }}
          className="ui-press w-full min-h-[44px] px-3 rounded-xl bg-[#0F131E] hover:bg-[#192033] border border-white/10 text-[#A9B1C2] hover:text-[#F3EFE6] text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <GraduationCap className="w-3.5 h-3.5 text-[#E8C967]" />
          <span>All {ENDGAME_DOJO_DRILLS.length} Endgame Drills</span>
        </button>
      </div>
    </aside>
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
    <aside className="hidden lg:flex w-72 shrink-0 flex-col bg-[#10141F] border-l border-white/[0.08] p-4">
      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
        <div>
          <h2 className="font-display text-[14px] font-semibold text-[#F4EFE6]">
            Trap Grimoire
          </h2>
          <p className="text-[12px] text-[#9AA3B5] truncate max-w-[175px]">
            Spell #{activeTrap.order} · {activeTrap.openingFamily}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 tabular-nums text-[12px] font-semibold text-[#D4AF37]">
          <Award className="w-3.5 h-3.5" />
          {masteredCount}/{TOTAL_GRIMOIRE_SPELLS}
        </span>
      </div>

      <div className="py-3 border-b border-white/[0.08] space-y-2 text-[12px]">
        <div className="flex items-center justify-between">
          <span className="text-[#9AA3B5]">Plays As</span>
          <span className="text-[#F4EFE6] font-medium">
            {activeTrap.playsAs === 'w' ? 'White' : 'Black'}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#9AA3B5]">Trap Length</span>
          <span className="text-[#E8C967] tabular-nums font-medium">
            {activeTrap.moveCount} moves
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#9AA3B5]">Status</span>
          <span className={record?.mastered ? 'text-[#D4AF37] font-semibold' : 'text-[#9AA3B5]'}>
            {record?.mastered ? 'GRIMOIRE MASTERED' : record?.learned ? 'Learned' : 'In Training'}
          </span>
        </div>

        {/* 2-Stage Switcher */}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => onSwitchStage('learn')}
            className={`ui-press min-h-[40px] px-2 rounded-xl text-[12px] font-semibold flex items-center justify-center gap-1 cursor-pointer ${
              isLearn
                ? 'bg-[#D4AF37]/20 border border-[#D4AF37]/55 text-[#F5DC87]'
                : 'bg-[#141824] border border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Learn</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchStage('cast')}
            className={`ui-press min-h-[40px] px-2 rounded-xl text-[12px] font-semibold flex items-center justify-center gap-1 cursor-pointer ${
              !isLearn
                ? 'bg-[#D4AF37]/20 border border-[#D4AF37]/55 text-[#F5DC87]'
                : 'bg-[#141824] border border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6]'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Cast Live</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-3">
        <div className="text-[12px] font-semibold text-[#9AA3B5] mb-2">Spell Sequence</div>
        {movesSan.length === 0 ? (
          <p className="text-[12px] text-[#9AA3B5] py-3">
            {isLearn
              ? 'Follow the glowing squares to learn every move of the trap.'
              : 'Execute the opening trap from memory with hints off.'}
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5 text-[12px] tabular-nums">
            {movesSan.map((san, idx) => (
              <span
                key={`${san}-${idx}`}
                className={`px-2 py-1 rounded-lg border ${
                  idx % 2 === 0
                    ? 'bg-[#1D2438] border-[#D4AF37]/35 text-[#F4EFE6]'
                    : 'bg-[#141824] border-white/[0.08] text-[#9AA3B5]'
                }`}
              >
                {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : ''}
                {san}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-white/[0.08] flex flex-col gap-2">
        {nextTrap && (
          <button
            type="button"
            onClick={() => onLaunchTrap(nextTrap, 'learn')}
            className="ui-press w-full min-h-[44px] px-3 rounded-xl bg-[#1D2438] hover:bg-[#252E47] border border-[#D4AF37]/40 text-[#F4EFE6] text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span className="truncate">Next: {nextTrap.title}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            audioEngine.playUiClick();
            onOpenGrimoireLibrary();
          }}
          className="ui-press w-full min-h-[44px] px-3 rounded-xl bg-[#0F131E] hover:bg-[#192033] border border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6] text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ScrollText className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>All {TOTAL_GRIMOIRE_SPELLS} Lessons</span>
        </button>
      </div>
    </aside>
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
}) => (
  <aside className="hidden lg:flex w-72 shrink-0 flex-col bg-[#10141F] border-l border-white/8 p-4">
    <div className="flex items-center justify-between pb-3 border-b border-white/8">
      <div>
        <h2 className="font-display text-sm font-semibold text-[#F3EFE6]">
          Match Chronicle
        </h2>
        <p className="text-xs text-[#A9B1C2] truncate max-w-[180px]">
          {openingName || 'Opening Phase'}
        </p>
      </div>
      <span className="font-mono-chess text-xs text-[#D4AF37]">Elo {elo}</span>
    </div>

    <div className="flex-1 overflow-y-auto py-3 space-y-1">
      {moveRows.length === 0 ? (
        <p className="text-xs text-[#768096] py-8 text-center">
          No moves played yet. Select a piece to begin.
        </p>
      ) : (
        moveRows.map((row) => (
          <div
            key={row.num}
            className="grid grid-cols-12 items-center text-xs font-mono-chess py-1 px-2 rounded-lg hover:bg-white/4"
          >
            <span className="col-span-2 text-[#768096]">{row.num}.</span>
            <span className="col-span-5 flex items-center gap-1.5 text-[#F3EFE6]">
              {row.white && (
                <>
                  <span>{row.white.san}</span>
                  <span
                    className="text-[10px] font-bold"
                    style={{
                      color: CLASSIFICATION_META[row.white.classification].color,
                    }}
                  >
                    {CLASSIFICATION_META[row.white.classification].symbol}
                  </span>
                </>
              )}
            </span>
            <span className="col-span-5 flex items-center gap-1.5 text-[#F3EFE6]">
              {row.black && (
                <>
                  <span>{row.black.san}</span>
                  <span
                    className="text-[10px] font-bold"
                    style={{
                      color: CLASSIFICATION_META[row.black.classification].color,
                    }}
                  >
                    {CLASSIFICATION_META[row.black.classification].symbol}
                  </span>
                </>
              )}
            </span>
          </div>
        ))
      )}
    </div>

    <div className="pt-3 border-t border-white/8 text-[11px] text-[#768096] flex items-center justify-between">
      <span>
        Threat Radar:{' '}
        {trialSealsRadarAndEval ? 'Sealed' : effectiveThreatRadar ? 'Active' : 'Off'}
      </span>
      <span>
        {trialSealsRadarAndEval
          ? 'Blind Radar Trial'
          : `${threats.hangingSquares.length} hanging`}
      </span>
    </div>
  </aside>
);
