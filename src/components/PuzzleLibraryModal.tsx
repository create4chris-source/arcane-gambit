import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  GraduationCap,
  ScrollText,
  Sparkles,
  Star,
  Swords,
} from 'lucide-react';
import {
  ENDGAME_DOJO_DRILLS,
  getTotalDojoStars,
  MAX_DOJO_STARS,
} from '../chess/dojo';
import {
  getMasteredTrapCount,
  TOTAL_GRIMOIRE_SPELLS,
  TRAP_GRIMOIRE_SPELLS,
} from '../chess/grimoire';
import {
  CURATED_PUZZLES,
  getPuzzleDifficulty,
  getPuzzlePlayerColor,
  type PuzzleDifficulty,
} from '../chess/puzzles';
import type {
  DojoProgress,
  EndgameDrill,
  GrimoireProgress,
  GrimoireSection,
  GrimoireStage,
  TacticalPuzzle,
  TrapSpell,
} from '../chess/types';
import { BottomSheet } from './BottomSheet';

export type TrainingLibraryTab = 'puzzles' | 'dojo' | 'grimoire';

const TRAINING_TAB_ORDER: TrainingLibraryTab[] = ['puzzles', 'dojo', 'grimoire'];

interface PuzzleLibraryModalProps {
  open: boolean;
  initialTab?: TrainingLibraryTab;
  onClose: () => void;
  dailyPuzzle: TacticalPuzzle;
  dailySolvedToday: boolean;
  activeStreak: number;
  solvedIds: string[];
  activePuzzleId: string | null;
  dojoProgress: DojoProgress;
  activeDojoId: string | null;
  grimoireProgress: GrimoireProgress;
  activeTrapId: string | null;
  onSelectPuzzle: (puzzle: TacticalPuzzle, isDaily: boolean) => void;
  onSelectDojoDrill: (drill: EndgameDrill) => void;
  onSelectTrapSpell: (trap: TrapSpell, stage?: GrimoireStage) => void;
}

const DRILLS_BY_CATEGORY = [...new Set(ENDGAME_DOJO_DRILLS.map((d) => d.category))].map((category) => ({
  category,
  drills: ENDGAME_DOJO_DRILLS.filter((d) => d.category === category),
}));

const GRIMOIRE_SECTIONS: { id: GrimoireSection; name: string }[] = [
  { id: 'opening', name: 'Openings' },
  { id: 'attack', name: 'Middlegame attacks' },
];

type DifficultyFilter = 'all' | PuzzleDifficulty;
const FILTER_ORDER: DifficultyFilter[] = ['all', 'easy', 'medium', 'hard'];

const DOJO_DIFFICULTY_STYLES: Record<
  EndgameDrill['difficulty'],
  { bg: string; border: string; text: string }
> = {
  Fundamentals: {
    bg: 'bg-[#96BC4B]/15',
    border: 'border-[#96BC4B]/35',
    text: 'text-[#BBE272]',
  },
  Intermediate: {
    bg: 'bg-[#F0C15C]/15',
    border: 'border-[#F0C15C]/35',
    text: 'text-[#F5D384]',
  },
  Master: {
    bg: 'bg-[#1BADA6]/15',
    border: 'border-[#7CEAE4]/35',
    text: 'text-[#7CEAE4]',
  },
};

export const PuzzleLibraryModal: React.FC<PuzzleLibraryModalProps> = ({
  open,
  initialTab = 'puzzles',
  onClose,
  dailyPuzzle,
  dailySolvedToday,
  activeStreak,
  solvedIds,
  activePuzzleId,
  dojoProgress,
  activeDojoId,
  grimoireProgress,
  activeTrapId,
  onSelectPuzzle,
  onSelectDojoDrill,
  onSelectTrapSpell,
}) => {
  const [activeTab, setActiveTab] = useState<TrainingLibraryTab>(initialTab);
  const [filter, setFilter] = useState<DifficultyFilter>('all');

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  const filteredPuzzles = useMemo(() => {
    return CURATED_PUZZLES.map((puzzle, index) => ({
      puzzle,
      index,
      difficulty: getPuzzleDifficulty(puzzle.rating),
    })).filter((entry) => filter === 'all' || entry.difficulty.level === filter);
  }, [filter]);

  const [grimoireSection, setGrimoireSection] = useState<GrimoireSection>('opening');
  const dailyDifficulty = getPuzzleDifficulty(dailyPuzzle.rating);
  const activeFilterIdx = Math.max(0, FILTER_ORDER.indexOf(filter));
  const activeTabIdx = Math.max(0, TRAINING_TAB_ORDER.indexOf(activeTab));
  const totalDojoStars = useMemo(() => getTotalDojoStars(dojoProgress), [dojoProgress]);
  const completedDojoCount = useMemo(
    () => ENDGAME_DOJO_DRILLS.filter((d) => Boolean(dojoProgress[d.id])).length,
    [dojoProgress],
  );
  const masteredTrapCount = useMemo(
    () => getMasteredTrapCount(grimoireProgress),
    [grimoireProgress],
  );

  const pinnedSubHeader = (
    <div className="px-4 sm:px-5 pt-3 pb-2.5 space-y-2.5 border-b border-white/[0.08] bg-[#10141F]/90">
      {/* Primary 3-Tab Switcher: Puzzles | Dojo | Grimoire */}
      <div
        className="p-1 rounded-xl bg-[#0B0D14] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"
        role="tablist"
        aria-label="Training Section"
      >
        <div className="relative grid grid-cols-3">
          <span
            aria-hidden="true"
            className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/3 rounded-lg bg-[#1D2438] shadow-[0_0_0_1px_rgba(212,175,55,0.42)]"
            style={{ transform: `translate3d(${activeTabIdx * 100}%, 0, 0)` }}
          />
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'puzzles'}
            data-testid="training-tab-puzzles"
            onClick={() => setActiveTab('puzzles')}
            className={`ui-press relative z-10 min-h-[44px] px-1.5 rounded-lg text-[12px] font-semibold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'puzzles' ? 'text-[#E8C967]' : 'text-[#9AA3B5] hover:text-[#F4EFE6]'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <Swords className="w-3.5 h-3.5 shrink-0" />
              <span>Puzzles</span>
            </span>
            <span className="tabular-nums text-[12px] opacity-80">
              {solvedIds.length}/{CURATED_PUZZLES.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'dojo'}
            data-testid="training-tab-dojo"
            onClick={() => setActiveTab('dojo')}
            className={`ui-press relative z-10 min-h-[44px] px-1.5 rounded-lg text-[12px] font-semibold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'dojo' ? 'text-[#E8C967]' : 'text-[#9AA3B5] hover:text-[#F4EFE6]'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span>Dojo</span>
            </span>
            <span className="tabular-nums text-[12px] text-[#E8C967]">
              {totalDojoStars}/{MAX_DOJO_STARS}★
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'grimoire'}
            data-testid="training-tab-grimoire"
            onClick={() => setActiveTab('grimoire')}
            className={`ui-press relative z-10 min-h-[44px] px-1.5 rounded-lg text-[12px] font-semibold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'grimoire' ? 'text-[#E8C967]' : 'text-[#9AA3B5] hover:text-[#F4EFE6]'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <ScrollText className="w-3.5 h-3.5 shrink-0" />
              <span>Grimoire</span>
            </span>
            <span className="tabular-nums text-[12px] text-[#E8C967]">
              {masteredTrapCount}/{TOTAL_GRIMOIRE_SPELLS}
            </span>
          </button>
        </div>
      </div>

      {activeTab === 'puzzles' ? (
        <>
          {/* Pinned Today's Daily Puzzle */}
          <button
            type="button"
            onClick={() => {
              onSelectPuzzle(dailyPuzzle, true);
              onClose();
            }}
            className="ui-press w-full p-3 rounded-xl bg-[#1B2133] shadow-[0_0_0_1px_rgba(212,175,55,0.48)] hover:bg-[#222940] text-left flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#E8C967]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>TODAY&apos;S DAILY PUZZLE</span>
                {activeStreak > 0 && (
                  <span className="inline-flex items-center gap-0.5 font-mono-chess tabular-nums text-[#D4AF37] ml-1">
                    <Flame className="w-3 h-3" />
                    {activeStreak}d
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-sm font-semibold text-[#F3EFE6] truncate">
                {dailyPuzzle.title}
              </div>
              <div className="text-xs text-[#A9B1C2] truncate">
                {dailyPuzzle.motif} · {getPuzzlePlayerColor(dailyPuzzle) === 'w' ? 'White' : 'Black'} to move
              </div>
            </div>
            <div className="shrink-0 flex flex-col items-end gap-1">
              <div className="flex items-center gap-1.5">
                <span
                  data-testid="daily-library-difficulty"
                  className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold tracking-wide whitespace-nowrap ${dailyDifficulty.bgClass} ${dailyDifficulty.borderClass} ${dailyDifficulty.textClass}`}
                >
                  {dailyDifficulty.label}
                </span>
                <span className="font-mono-chess tabular-nums text-xs text-[#D4AF37] font-semibold">
                  {dailyPuzzle.rating}
                </span>
              </div>
              {dailySolvedToday && (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#96BC4B] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Solved
                </span>
              )}
            </div>
          </button>

          {/* Difficulty Filter Segmented Control with GPU Sliding Pill */}
          <div
            className="p-1 rounded-xl bg-[#0B0D14] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"
            role="tablist"
            aria-label="Filter puzzles by difficulty"
          >
            <div className="relative grid grid-cols-4">
              <span
                aria-hidden="true"
                className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/4 rounded-lg bg-[#1D2335] shadow-[0_0_0_1px_rgba(212,175,55,0.35)]"
                style={{ transform: `translate3d(${activeFilterIdx * 100}%, 0, 0)` }}
              />
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'easy', label: 'Easy' },
                  { id: 'medium', label: 'Medium' },
                  { id: 'hard', label: 'Hard' },
                ] as const
              ).map(({ id, label }) => {
                const active = filter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(id)}
                    className={`ui-press relative z-10 min-h-[38px] px-2 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                      active ? 'text-[#E8C967]' : 'text-[#A9B1C2] hover:text-[#F3EFE6]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : activeTab === 'dojo' ? (
        /* Endgame Dojo Mastery Summary Banner */
        <div className="p-3 rounded-xl bg-[#151C2E] border border-[#D4AF37]/30 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold tracking-wider text-[#E8C967] uppercase">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Grandmaster Endgame Dojo</span>
            </div>
            <p className="text-[12px] text-[#9AA3B5] mt-0.5 leading-snug">
              Play each ending out against Stockfish. You get told the moment a move lets the result slip.
            </p>
          </div>
          <div className="shrink-0 text-right">
            <div className="tabular-nums text-[14px] font-bold text-[#E8C967]">
              {totalDojoStars}/{MAX_DOJO_STARS} ★
            </div>
            <div className="text-[12px] text-[#9AA3B5] tabular-nums">
              {completedDojoCount}/{ENDGAME_DOJO_DRILLS.length} cleared
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Lesson progress and section switch */}
        <div className="p-3 rounded-xl bg-gradient-to-r from-[#1A1610] via-[#171A26] to-[#141824] border border-[#D4AF37]/40 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold tracking-wider text-[#E8C967] uppercase">
              <ScrollText className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Openings &amp; Attacks</span>
            </div>
            <p className="text-[12px] text-[#9AA3B5] mt-0.5 leading-snug">
              Learn each line move by move, then Cast It Live from memory with hints off.
            </p>
          </div>
          <div className="shrink-0 text-right">
            <div className="tabular-nums text-[14px] font-bold text-[#D4AF37]">
              {masteredTrapCount}/{TOTAL_GRIMOIRE_SPELLS}
            </div>
            <div className="text-[12px] text-[#9AA3B5]">mastered</div>
          </div>
        </div>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Lesson section">
            {GRIMOIRE_SECTIONS.map(({ id, name }) => {
              const lessons = TRAP_GRIMOIRE_SPELLS.filter((s) => s.section === id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={grimoireSection === id}
                  data-testid={`grimoire-section-${id}`}
                  onClick={() => setGrimoireSection(id)}
                  className={`ui-press min-h-[44px] px-2 rounded-xl border text-[13px] font-semibold cursor-pointer ${
                    grimoireSection === id
                      ? 'bg-[#D4AF37]/16 border-[#D4AF37]/55 text-[#F5DC87]'
                      : 'bg-[#0F131E] border-white/[0.08] text-[#9AA3B5]'
                  }`}
                >
                  {name} <span className="tabular-nums opacity-80">{lessons.length}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      ariaLabel="Offline Training & Puzzles"
      title={
        activeTab === 'dojo'
          ? 'Endgame Dojo'
          : activeTab === 'grimoire'
            ? 'Trap Grimoire'
            : 'Tactical Practice Pack'
      }
      subtitle={
        activeTab === 'dojo' ? (
          <span className="tabular-nums">
            {totalDojoStars}/{MAX_DOJO_STARS} Gold Stars · Live Grandmaster Engine
          </span>
        ) : activeTab === 'grimoire' ? (
          <span className="tabular-nums">
            {masteredTrapCount}/{TOTAL_GRIMOIRE_SPELLS} Mastered · Openings &amp; Attacks
          </span>
        ) : (
          <span className="tabular-nums">
            {solvedIds.length}/{CURATED_PUZZLES.length} solved · 100% Offline
          </span>
        )
      }
      subHeader={pinnedSubHeader}
    >
      {activeTab === 'puzzles' ? (
        <div className="space-y-1.5">
          {filteredPuzzles.map(({ puzzle: p, index, difficulty }) => {
            const solved = solvedIds.includes(p.id);
            const isCurrent = p.id === activePuzzleId;
            const side = getPuzzlePlayerColor(p) === 'w' ? 'White' : 'Black';
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectPuzzle(p, p.id === dailyPuzzle.id);
                  onClose();
                }}
                className={`ui-press w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 min-h-[54px] cursor-pointer ${
                  isCurrent
                    ? 'bg-[#1D2438] shadow-[0_0_0_1px_rgba(212,175,55,0.6)]'
                    : 'bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:bg-[#171D2E]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="tabular-nums text-xs text-[#768096] w-7 shrink-0">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#F3EFE6] truncate">
                      {p.title}
                    </div>
                    <div className="text-xs text-[#A9B1C2] truncate">
                      {p.motif} · {side}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    data-testid={`puzzle-difficulty-${p.id}`}
                    className={`px-2 py-0.5 rounded-md border text-[12px] font-semibold tracking-wide whitespace-nowrap ${difficulty.bgClass} ${difficulty.borderClass} ${difficulty.textClass}`}
                  >
                    {difficulty.label}
                  </span>
                  <span className="tabular-nums text-xs text-[#D4AF37] w-10 text-right">
                    {p.rating}
                  </span>
                  {solved && (
                    <CheckCircle2
                      className="w-4 h-4 text-[#96BC4B]"
                      aria-label="Solved"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ) : activeTab === 'dojo' ? (
        <div className="space-y-2" data-testid="dojo-drill-list">
          {DRILLS_BY_CATEGORY.map(({ category, drills }) => (
            <section key={category} className="space-y-2">
              <h3 className="pt-2 text-[12px] font-semibold text-[#E8C967]">{category}</h3>
              {drills.map((drill) => {
            const record = dojoProgress[drill.id];
            const stars = record?.stars ?? 0;
            const isCurrent = drill.id === activeDojoId;
            const diffStyle = DOJO_DIFFICULTY_STYLES[drill.difficulty];
            return (
              <button
                key={drill.id}
                type="button"
                data-testid={`dojo-drill-${drill.id}`}
                onClick={() => {
                  onSelectDojoDrill(drill);
                  onClose();
                }}
                className={`ui-press w-full p-3 rounded-xl text-left flex items-center justify-between gap-3 cursor-pointer ${
                  isCurrent
                    ? 'bg-[#1D2438] shadow-[0_0_0_1px_rgba(212,175,55,0.6)]'
                    : 'bg-[#0F131E] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:bg-[#171D2E]'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span className="tabular-nums text-xs text-[#768096] w-5 pt-0.5 shrink-0">
                    {String(drill.order).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-semibold text-[#F3EFE6] truncate">
                        {drill.title}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[12px] font-semibold whitespace-nowrap ${diffStyle.bg} ${diffStyle.border} ${diffStyle.text}`}
                      >
                        {drill.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-[#A9B1C2] mt-0.5 line-clamp-2 leading-snug">
                      {drill.subtitle}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[12px] text-[#9AA3B5]">
                      <span className="text-[#7CEAE4]">{drill.objectiveLabel}</span>
                      <span>·</span>
                      <span>Play {drill.playerColor === 'w' ? 'White' : 'Black'}</span>
                      {record && (
                        <>
                          <span>·</span>
                          <span className="text-[#E8C967] tabular-nums">Best {record.bestMoves}m</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* 1-to-3 Gold Star Mastery Rating */}
                <div
                  className="shrink-0 flex flex-col items-end gap-1"
                  aria-label={`${stars} of 3 stars earned`}
                >
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= stars
                            ? 'text-[#E8C967] fill-[#E8C967]'
                            : 'text-white/15'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[12px] text-[#9AA3B5]">
                    {stars > 0 ? 'Mastered' : 'Start'}
                  </span>
                </div>
              </button>
            );
              })}
            </section>
          ))}
        </div>
      ) : (
        /* Lesson cards for the chosen section */
        <div className="space-y-3" data-testid="grimoire-spell-list">
          {TRAP_GRIMOIRE_SPELLS.filter((trap) => trap.section === grimoireSection).map((trap) => {
            const record = grimoireProgress[trap.id];
            const isMastered = Boolean(record?.mastered);
            const isLearned = Boolean(record?.learned);
            const isCurrent = trap.id === activeTrapId;
            return (
              <div
                key={trap.id}
                data-testid={`grimoire-card-${trap.id}`}
                className={`rounded-2xl p-3.5 transition-colors ${
                  isCurrent
                    ? 'bg-gradient-to-br from-[#1F1C14] via-[#181D2D] to-[#141824] border border-[#D4AF37]/70 shadow-[0_0_24px_rgba(212,175,55,0.18)]'
                    : isMastered
                      ? 'bg-gradient-to-br from-[#1C1810] via-[#161B2A] to-[#141824] border border-[#D4AF37]/50'
                      : 'bg-gradient-to-br from-[#161925] to-[#111520] border border-[#D4AF37]/25 hover:border-[#D4AF37]/45'
                }`}
              >
                {/* Card Header: Trap Name + Plays As + Move Count + Mastered Stamp */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="tabular-nums text-[12px] font-semibold text-[#D4AF37]">
                        #{String(trap.order).padStart(2, '0')}
                      </span>
                      <h3 className="font-display text-[15px] font-bold text-[#F4EFE6] leading-snug">
                        {trap.title}
                      </h3>
                    </div>

                    {/* Metadata Row: Plays As + Move Count + Opening Family */}
                    <div className="mt-1.5 flex items-center gap-2 flex-wrap text-[12px]">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-medium ${
                          trap.playsAs === 'w'
                            ? 'bg-[#F4EFE6]/10 border-[#F4EFE6]/25 text-[#F4EFE6]'
                            : 'bg-[#0B0D14] border-white/[0.14] text-[#D7DCE8]'
                        }`}
                      >
                        <span aria-hidden="true">{trap.playsAs === 'w' ? '♔' : '♚'}</span>
                        <span>Plays {trap.playsAs === 'w' ? 'White' : 'Black'}</span>
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#D4AF37]/12 border border-[#D4AF37]/30 text-[#E8C967] font-semibold tabular-nums">
                        {trap.moveCount} moves
                      </span>
                      {isMastered ? (
                        <span
                          data-testid={`grimoire-card-mastered-${trap.id}`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#D4AF37]/20 border border-[#D4AF37]/70 text-[#F5DC87] font-display text-[12px] font-bold tracking-wider uppercase"
                        >
                          <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>GRIMOIRE MASTERED</span>
                        </span>
                      ) : isLearned ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#34D399]/12 border border-[#34D399]/35 text-[#34D399] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Learned</span>
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* Punchy 1-Line Hook */}
                <p className="mt-2.5 text-[13px] text-[#D7DCE8] leading-snug">{trap.hook}</p>

                {/* 2-Stage Action Buttons: Learn the Spell | Cast It Live */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid={`grimoire-learn-btn-${trap.id}`}
                    onClick={() => {
                      onSelectTrapSpell(trap, 'learn');
                      onClose();
                    }}
                    className="ui-press min-h-[44px] px-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89027] text-[#0B0D14] text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Learn Spell</span>
                  </button>
                  <button
                    type="button"
                    data-testid={`grimoire-cast-btn-${trap.id}`}
                    onClick={() => {
                      onSelectTrapSpell(trap, 'cast');
                      onClose();
                    }}
                    className={`ui-press min-h-[44px] px-3 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      isLearned || isMastered
                        ? 'bg-[#D4AF37]/16 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/55 text-[#F5DC87]'
                        : 'bg-[#1B2133] hover:bg-[#232B42] border border-white/[0.1] text-[#F4EFE6]'
                    }`}
                  >
                    <Flame className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Cast It Live</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </BottomSheet>
  );
};
