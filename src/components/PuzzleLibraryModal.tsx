import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Flame, GraduationCap, Sparkles, Star, Swords } from 'lucide-react';
import {
  ENDGAME_DOJO_DRILLS,
  getTotalDojoStars,
  MAX_DOJO_STARS,
} from '../chess/dojo';
import {
  CURATED_PUZZLES,
  getPuzzleDifficulty,
  getPuzzlePlayerColor,
  type PuzzleDifficulty,
} from '../chess/puzzles';
import type { DojoProgress, EndgameDrill, TacticalPuzzle } from '../chess/types';
import { BottomSheet } from './BottomSheet';

export type TrainingLibraryTab = 'puzzles' | 'dojo';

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
  onSelectPuzzle: (puzzle: TacticalPuzzle, isDaily: boolean) => void;
  onSelectDojoDrill: (drill: EndgameDrill) => void;
}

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
  onSelectPuzzle,
  onSelectDojoDrill,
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

  const dailyDifficulty = getPuzzleDifficulty(dailyPuzzle.rating);
  const activeFilterIdx = Math.max(0, FILTER_ORDER.indexOf(filter));
  const totalDojoStars = useMemo(() => getTotalDojoStars(dojoProgress), [dojoProgress]);
  const completedDojoCount = useMemo(
    () => ENDGAME_DOJO_DRILLS.filter((d) => Boolean(dojoProgress[d.id])).length,
    [dojoProgress],
  );

  const pinnedSubHeader = (
    <div className="px-4 sm:px-5 pt-3 pb-2.5 space-y-2.5 border-b border-white/8 bg-[#10141F]/90">
      {/* Primary 2-Tab Switcher: Tactical Puzzles | Endgame Dojo */}
      <div
        className="p-1 rounded-xl bg-[#0B0D14] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"
        role="tablist"
        aria-label="Training Section"
      >
        <div className="relative grid grid-cols-2">
          <span
            aria-hidden="true"
            className="ui-segmented-pill pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-lg bg-[#1D2438] shadow-[0_0_0_1px_rgba(212,175,55,0.42)]"
            style={{ transform: `translate3d(${activeTab === 'puzzles' ? 0 : 100}%, 0, 0)` }}
          />
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'puzzles'}
            data-testid="training-tab-puzzles"
            onClick={() => setActiveTab('puzzles')}
            className={`ui-press relative z-10 min-h-[42px] px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'puzzles' ? 'text-[#E8C967]' : 'text-[#A9B1C2] hover:text-[#F3EFE6]'
            }`}
          >
            <Swords className="w-3.5 h-3.5 shrink-0" />
            <span>Tactical Puzzles</span>
            <span className="font-mono-chess text-[10px] opacity-80">
              {solvedIds.length}/{CURATED_PUZZLES.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'dojo'}
            data-testid="training-tab-dojo"
            onClick={() => setActiveTab('dojo')}
            className={`ui-press relative z-10 min-h-[42px] px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'dojo' ? 'text-[#E8C967]' : 'text-[#A9B1C2] hover:text-[#F3EFE6]'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span>Endgame Dojo</span>
            <span className="font-mono-chess text-[10px] text-[#E8C967]">
              {totalDojoStars}/{MAX_DOJO_STARS}★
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
      ) : (
        /* Endgame Dojo Mastery Summary Banner */
        <div className="p-3 rounded-xl bg-[#151C2E] border border-[#D4AF37]/30 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#E8C967] uppercase">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Grandmaster Endgame Dojo</span>
            </div>
            <p className="text-xs text-[#A9B1C2] mt-0.5 leading-snug">
              8 interactive 3D drills vs offline Grandmaster AI with live Coach Overlay &amp; star mastery.
            </p>
          </div>
          <div className="shrink-0 text-right">
            <div className="font-mono-chess tabular-nums text-sm font-bold text-[#E8C967]">
              {totalDojoStars}/{MAX_DOJO_STARS} ★
            </div>
            <div className="text-[10px] text-[#768096] font-mono-chess">
              {completedDojoCount}/{ENDGAME_DOJO_DRILLS.length} cleared
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      ariaLabel="Offline Training & Puzzles"
      title={activeTab === 'dojo' ? 'Endgame Dojo' : 'Tactical Practice Pack'}
      subtitle={
        activeTab === 'dojo' ? (
          <span className="font-mono-chess tabular-nums">
            {totalDojoStars}/{MAX_DOJO_STARS} Gold Stars · Live Grandmaster Engine
          </span>
        ) : (
          <span className="font-mono-chess tabular-nums">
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
                  <span className="font-mono-chess tabular-nums text-xs text-[#768096] w-5 shrink-0">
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
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold tracking-wide whitespace-nowrap ${difficulty.bgClass} ${difficulty.borderClass} ${difficulty.textClass}`}
                  >
                    {difficulty.label}
                  </span>
                  <span className="font-mono-chess tabular-nums text-xs text-[#D4AF37] w-10 text-right">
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
      ) : (
        <div className="space-y-2" data-testid="dojo-drill-list">
          {ENDGAME_DOJO_DRILLS.map((drill) => {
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
                  <span className="font-mono-chess tabular-nums text-xs text-[#768096] w-5 pt-0.5 shrink-0">
                    {String(drill.order).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-semibold text-[#F3EFE6] truncate">
                        {drill.title}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold whitespace-nowrap ${diffStyle.bg} ${diffStyle.border} ${diffStyle.text}`}
                      >
                        {drill.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-[#A9B1C2] mt-0.5 line-clamp-2 leading-snug">
                      {drill.subtitle}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] font-mono-chess text-[#768096]">
                      <span className="text-[#7CEAE4]">{drill.objectiveLabel}</span>
                      <span>·</span>
                      <span>Play {drill.playerColor === 'w' ? 'White' : 'Black'}</span>
                      {record && (
                        <>
                          <span>·</span>
                          <span className="text-[#E8C967]">Best {record.bestMoves}m</span>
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
                  <span className="text-[10px] font-mono-chess text-[#768096]">
                    {stars > 0 ? 'Mastered' : 'Start'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </BottomSheet>
  );
};
