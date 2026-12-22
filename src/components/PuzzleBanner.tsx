import React from 'react';
import type { Color } from 'chess.js';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  Flame,
  Lightbulb,
  Radar,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import type { TacticalPuzzle } from '../chess/types';

export type PuzzleFeedbackStatus = 'idle' | 'correct' | 'wrong' | 'solved';

interface PuzzleBannerProps {
  puzzle: TacticalPuzzle;
  isDaily: boolean;
  playerColor: Color;
  currentTurn: Color;
  stepIndex: number;
  feedbackStatus: PuzzleFeedbackStatus;
  feedbackNote: string;
  hintLevel: 0 | 1 | 2;
  wrongCount: number;
  activeStreak: number;
  isReplying: boolean;
  muted: boolean;
  threatRadar: boolean;
  onToggleMute: () => void;
  onToggleRadar: () => void;
  onHint: () => void;
  onRevealStep: () => void;
  onBackToTitle: () => void;
}

export const PuzzleBanner: React.FC<PuzzleBannerProps> = ({
  puzzle,
  isDaily,
  playerColor,
  stepIndex,
  feedbackStatus,
  feedbackNote,
  hintLevel,
  wrongCount,
  activeStreak,
  isReplying,
  muted,
  threatRadar,
  onToggleMute,
  onToggleRadar,
  onHint,
  onRevealStep,
  onBackToTitle,
}) => {
  const totalPlayerMoves = Math.ceil(puzzle.solutionUci.length / 2);
  const currentPlayerMoveNum = Math.min(totalPlayerMoves, Math.floor(stepIndex / 2) + 1);
  const sideLabel = playerColor === 'w' ? 'White' : 'Black';

  const canReveal = feedbackStatus !== 'solved' && !isReplying && (hintLevel >= 2 || wrongCount >= 1);

  return (
    <header className="relative z-20 shrink-0 px-3 sm:px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1 flex flex-col gap-2">
      {/* Compact Top Meta Row */}
      <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2 text-[13px] short:flex-wrap">
        <div className="flex items-center gap-2 min-w-0 short:basis-full">
          <button
            type="button"
            onClick={onBackToTitle}
            aria-label="Return to Title Screen"
            data-testid="puzzle-back-title"
            className="ui-press min-w-[44px] min-h-[44px] px-2.5 flex items-center justify-center gap-1.5 rounded-xl bg-[#141824] border border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline short:hidden text-[13px] font-medium">Lobby</span>
          </button>

          <div className="min-w-0 leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-display text-[14px] sm:text-[15px] font-bold text-[#F4EFE6] truncate">
                {puzzle.title}
              </span>
              {puzzle.rating > 0 && (
                <span className="tabular-nums text-[12px] font-semibold text-[#D4AF37] shrink-0">
                  {puzzle.rating}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-[#9AA3B5] truncate">
              <span className={isDaily ? 'text-[#E8C967] font-medium' : 'text-[#34D399] font-medium'}>
                {puzzle.mistake ? 'Your game' : isDaily ? 'Daily Puzzle' : 'Practice'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{puzzle.motif}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {activeStreak > 0 && (
            <div
              className="hidden sm:flex items-center gap-1 px-2.5 min-h-[44px] rounded-xl bg-[#141824] border border-[#D4AF37]/30 tabular-nums text-[13px] font-semibold text-[#E8C967]"
              title="Daily Puzzle Streak"
            >
              <Flame className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{activeStreak}d</span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleRadar}
            aria-pressed={threatRadar}
            aria-label={threatRadar ? 'Disable Tactical Threat Radar' : 'Enable Tactical Threat Radar'}
            className={`ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border cursor-pointer ${
              threatRadar
                ? 'bg-[#CA3431]/20 border-[#CA3431]/40 text-[#FCA5A5]'
                : 'bg-[#141824] border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6] hover:bg-[#1B2133]'
            }`}
          >
            <Radar className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className="ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#141824] border border-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6] hover:bg-[#1B2133] cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#CA3431]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#D4AF37]" />
            )}
          </button>
        </div>
      </div>

      {/* Sleek Puzzle Coach Status Bar */}
      <div
        data-testid="puzzle-status-bar"
        className={`w-full max-w-2xl mx-auto rounded-2xl bg-[#141824] border px-3 py-2.5 shadow-xl ${
          feedbackStatus === 'wrong'
            ? 'border-[#CA3431]/70'
            : feedbackStatus === 'solved'
              ? 'border-[#34D399]/60'
              : feedbackStatus === 'correct'
                ? 'border-[#34D399]/50'
                : 'border-white/[0.08]'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5 short:flex-wrap">
          {/* Status Indicator & Prompt */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1 short:basis-full">
            {feedbackStatus === 'wrong' ? (
              <span className="w-8 h-8 rounded-xl bg-[#CA3431]/20 text-[#FCA5A5] flex items-center justify-center shrink-0">
                <XCircle className="w-4 h-4" />
              </span>
            ) : feedbackStatus === 'solved' ? (
              <span className="w-8 h-8 rounded-xl bg-[#34D399]/18 text-[#34D399] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
            ) : feedbackStatus === 'correct' ? (
              <span className="w-8 h-8 rounded-xl bg-[#34D399]/18 text-[#34D399] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            ) : (
              <span
                className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
                  playerColor === 'w'
                    ? 'bg-[#F4EFE6] border-white/40 text-[#0B0D14]'
                    : 'bg-[#1B2133] border-[#D4AF37]/40 text-[#F4EFE6]'
                }`}
                aria-hidden="true"
              >
                <span className={`w-3.5 h-3.5 rounded-full ring-1 ${playerColor === 'w' ? 'bg-white ring-black/30' : 'bg-black ring-white/50'}`} />
              </span>
            )}

            <div className="min-w-0 flex-1 leading-snug">
              <div className="flex items-center gap-2">
                <span
                  data-testid="puzzle-feedback-title"
                  className={`text-[13px] sm:text-[14px] font-semibold truncate short:whitespace-normal ${
                    feedbackStatus === 'wrong'
                      ? 'text-[#FCA5A5]'
                      : feedbackStatus === 'solved'
                        ? 'text-[#34D399]'
                        : feedbackStatus === 'correct'
                          ? 'text-[#34D399]'
                          : 'text-[#F4EFE6]'
                  }`}
                >
                  {feedbackStatus === 'wrong'
                    ? 'Not quite — try again'
                    : feedbackStatus === 'solved'
                      ? 'Winning Line Complete'
                      : feedbackStatus === 'correct'
                        ? isReplying
                          ? 'Best move · Opponent replying…'
                          : 'Keep going!'
                        : puzzle.mistake
                          ? 'Find a better move'
                          : `${sideLabel} to move · Find the winning line`}
                </span>
              </div>

              <p className="text-[12px] text-[#9AA3B5] truncate">
                {feedbackStatus === 'wrong' && feedbackNote
                  ? feedbackNote
                  : feedbackStatus === 'solved'
                    ? puzzle.motif
                    : hintLevel === 2
                      ? 'Follow the highlighted arrow to play the winning move.'
                      : hintLevel === 1
                        ? 'Hint active: move the highlighted piece.'
                        : totalPlayerMoves > 1
                          ? `Step ${currentPlayerMoveNum} of ${totalPlayerMoves}`
                          : puzzle.mistake
                            ? `${sideLabel} to move · any good move counts`
                            : '1-move tactical strike'}
              </p>
            </div>
          </div>

          {/* Right: Step Progress + Quick Hint / Reveal */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden sm:inline tabular-nums text-[12px] font-medium text-[#9AA3B5] pr-1">
              {feedbackStatus === 'solved'
                ? `${totalPlayerMoves}/${totalPlayerMoves}`
                : `${currentPlayerMoveNum}/${totalPlayerMoves}`}
            </span>

            {feedbackStatus !== 'solved' && (
              <button
                type="button"
                onClick={onHint}
                disabled={isReplying || hintLevel >= 2}
                data-testid="puzzle-banner-hint"
                className={`ui-press min-h-[44px] px-3 rounded-xl text-[13px] font-semibold border flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  hintLevel >= 2 || isReplying
                    ? 'bg-[#0B0D14] border-white/[0.08] text-[#9AA3B5]/50 cursor-not-allowed'
                    : hintLevel === 1
                      ? 'bg-[#34D399]/15 border-[#34D399]/40 text-[#34D399] hover:bg-[#34D399]/22'
                      : 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37]/25'
                }`}
              >
                <Lightbulb className="w-4 h-4" />
                <span>{hintLevel === 0 ? 'Hint' : hintLevel === 1 ? 'Arrow' : 'Shown'}</span>
              </button>
            )}

            {canReveal && (
              <button
                type="button"
                onClick={onRevealStep}
                data-testid="puzzle-reveal-step"
                className="ui-press min-h-[44px] px-3 rounded-xl text-[13px] font-semibold bg-[#1B2133] border border-white/[0.08] text-[#F4EFE6] hover:border-[#D4AF37]/40 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                title="Play the solution move for this step"
              >
                <Eye className="w-4 h-4 text-[#D4AF37]" />
                <span>Reveal</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
