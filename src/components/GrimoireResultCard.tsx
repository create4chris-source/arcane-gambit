import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Flame,
  RotateCcw,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import type { TrapSpell } from '../chess/types';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import type { GrimoireSessionStatus } from '../hooks/useGrimoireSession';

interface GrimoireResultCardProps {
  open: boolean;
  trap: TrapSpell | null;
  status: GrimoireSessionStatus;
  wrongAttemptCount: number;
  masteredCount: number;
  totalTraps: number;
  hasNextTrap: boolean;
  /** For a line of the opening trainer: days until it comes back, and how the opening stands. */
  line: { comesBack: number | null; learned: number; total: number; next: 'due' | 'new' | null } | null;
  onStartCastLive: () => void;
  onNextTrap: () => void;
  onReplay: () => void;
  onOpenGrimoireMenu: () => void;
}

export const GrimoireResultCard: React.FC<GrimoireResultCardProps> = ({
  open,
  trap,
  status,
  wrongAttemptCount,
  masteredCount,
  totalTraps,
  hasNextTrap,
  line,
  onStartCastLive,
  onNextTrap,
  onReplay,
  onOpenGrimoireMenu,
}) => {
  const { mounted, shown } = useAnimatedPresence(open && Boolean(trap) && status !== 'playing', 240);
  if (!mounted || !trap) return null;

  const isMastered = status === 'mastered';
  const isFlawless = isMastered && wrongAttemptCount === 0;

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070910]/76 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none ${
        shown ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={isMastered ? 'Lesson mastered' : 'Lesson learned'}
      data-testid="grimoire-result-card"
    >
      <div
        className={`w-full max-w-sm rounded-2xl bg-[#141824] border border-[#D4AF37]/45 shadow-2xl p-5 text-center transition-[transform,opacity] duration-200 motion-reduce:transition-none [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
          shown ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2'
        }`}
      >
        {/* Header Icon */}
        <div
          className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center mb-3 border ${
            isMastered
              ? 'bg-[#D4AF37]/20 border-[#D4AF37]/55 text-[#F5DC87]'
              : 'bg-[#D4AF37]/12 border-[#D4AF37]/35 text-[#D4AF37]'
          }`}
        >
          {isMastered ? <Award className="w-6 h-6" /> : <BookOpen className="w-6 h-6" />}
        </div>

        {/* Mastered Gold Seal Stamp */}
        {isMastered && !trap.line && (
          <div
            data-testid="grimoire-mastered-stamp"
            className="inline-flex items-center gap-1.5 px-3 py-1 mb-2.5 rounded-lg bg-[#D4AF37]/18 border border-[#D4AF37]/70 text-[#F5DC87] text-[13px] font-bold shadow-[0_0_18px_rgba(212,175,55,0.28)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Mastered</span>
          </div>
        )}

        <h2 className="font-display text-[18px] font-bold text-[#F4EFE6]">
          {!isMastered ? 'You know the moves' : line ? (isFlawless ? 'Line learned' : 'You got there') : trap.finisherLabel}
        </h2>
        <p className="text-[13px] text-[#9AA3B5] mt-1">
          {trap.title}
          {trap.line && `, line ${trap.line.index + 1} of ${trap.line.total}`}
        </p>

        <p className="text-[13px] text-[#D7DCE8] leading-relaxed mt-3 mb-4">
          {isMastered
            ? trap.line
              ? trap.line.verdict
              : isFlawless
                ? 'From memory, without one wrong move.'
                : 'You played the whole line with no hints.'
            : 'Now play it again from memory with every hint turned off.'}
        </p>
        {isMastered && line && line.comesBack !== null && (
          <p data-testid="line-comes-back" className="-mt-2 mb-4 text-[13px] font-medium text-[#9AA3B5]">
            {line.comesBack === 0
              ? 'You know this line now. It will not come back.'
              : line.comesBack === 1
                ? 'It comes back tomorrow, to see if it stuck.'
                : `It comes back in ${line.comesBack} days, to see if it stuck.`}
          </p>
        )}

        {trap.caution && (
          <p
            data-testid="grimoire-caution"
            className="my-3 rounded-xl bg-[#0B0D14] border border-white/[0.08] px-3 py-2.5 text-left text-[13px] leading-snug text-[#D7DCE8]"
          >
            <strong className="text-[#E8C967]">{trap.line ? 'After this:' : 'Good to know:'}</strong>{' '}
            {trap.caution}
          </p>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-2 mb-4 text-left">
          <div className="rounded-xl bg-[#0B0D14] border border-white/[0.08] px-3 py-2">
            <div className="text-[12px] text-[#9AA3B5]">
              {isMastered ? 'Accuracy' : 'Length'}
            </div>
            <div className="text-[15px] font-semibold text-[#F4EFE6] tabular-nums">
              {isMastered
                ? isFlawless
                  ? 'No mistakes'
                  : `${wrongAttemptCount} wrong ${wrongAttemptCount === 1 ? 'try' : 'tries'}`
                : `${trap.moveCount} moves`}
            </div>
          </div>
          <div className="rounded-xl bg-[#0B0D14] border border-white/[0.08] px-3 py-2">
            <div className="text-[12px] text-[#9AA3B5]">{line ? 'Lines learned' : 'Lessons mastered'}</div>
            <div className="text-[15px] font-semibold text-[#D4AF37] tabular-nums">
              {line ? `${line.learned} / ${line.total}` : `${masteredCount} / ${totalTraps}`}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          {!isMastered ? (
            <button
              type="button"
              onClick={onStartCastLive}
              data-testid="grimoire-start-cast-btn"
              className="ui-press w-full min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89027] text-[#0B0D14] font-semibold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Flame className="w-4 h-4" />
              <span>Play it from memory</span>
            </button>
          ) : (
            hasNextTrap && (
              <button
                type="button"
                onClick={onNextTrap}
                data-testid="grimoire-next-trap-btn"
                className="ui-press w-full min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89027] text-[#0B0D14] font-semibold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{!line ? 'Next lesson' : line.next === 'due' ? 'Next line to repeat' : 'Learn the next line'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )
          )}

          <button
            type="button"
            onClick={onReplay}
            className="ui-press w-full min-h-[44px] px-4 rounded-xl bg-[#1B2133] hover:bg-[#242C44] border border-white/[0.08] text-[#F4EFE6] text-[14px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isMastered ? 'Play it again' : 'Show me again'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenGrimoireMenu}
            data-testid="grimoire-all-traps-btn"
            className="ui-press w-full min-h-[44px] px-4 rounded-xl bg-transparent hover:bg-white/[0.05] border border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6] text-[13px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ScrollText className="w-4 h-4 text-[#D4AF37]" />
            <span>{line ? 'Back to openings' : `All ${totalTraps} lessons`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
