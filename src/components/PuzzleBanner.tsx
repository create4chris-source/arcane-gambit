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
    <header className="relative z-20 shrink-0 px-2.5 sm:px-4 pt-2 pb-1 flex flex-col gap-1.5">
      {/* Compact Top Meta Row */}
      <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackToTitle}
            aria-label="Return to Title Screen"
            data-testid="puzzle-back-title"
            className="ui-press min-w-[44px] min-h-[44px] px-2.5 flex items-center justify-center gap-1 rounded-lg bg-[#141824] border border-white/10 text-[#A9B1C2] hover:text-[#F3EFE6] hover:border-[#D4AF37]/40 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline font-medium">Title</span>
          </button>

          <div className="min-w-0 leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-display text-xs sm:text-sm font-semibold text-[#F3EFE6] truncate">
                {puzzle.title}
              </span>
              <span className="font-mono-chess text-[11px] text-[#D4AF37] shrink-0">
                {puzzle.rating}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#A9B1C2] truncate">
              <span className={isDaily ? 'text-[#E8C967] font-medium' : 'text-[#7CEAE4] font-medium'}>
                {isDaily ? 'Daily Puzzle' : 'Practice'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{puzzle.motif}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {activeStreak > 0 && (
            <div
              className="hidden sm:flex items-center gap-1 px-2 min-h-[40px] rounded-lg bg-[#141824] border border-[#D4AF37]/30 font-mono-chess text-[11px] text-[#E8C967]"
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
            className={`ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border cursor-pointer ${
              threatRadar
                ? 'bg-[#CA3431]/20 border-[#CA3431]/40 text-[#FCA5A5]'
                : 'bg-[#141824] border-white/10 text-[#A9B1C2] hover:text-[#F3EFE6]'
            }`}
          >
            <Radar className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className="ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-[#141824] border border-white/10 text-[#A9B1C2] hover:text-[#F3EFE6] cursor-pointer"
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
        className={`w-full max-w-2xl mx-auto rounded-2xl bg-[#141824] border px-3 py-2 shadow-xl ${
          feedbackStatus === 'wrong'
            ? 'border-[#CA3431]/75'
            : feedbackStatus === 'solved'
              ? 'border-[#1BADA6]/70'
              : feedbackStatus === 'correct'
                ? 'border-[#96BC4B]/65'
                : 'border-white/10'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          {/* Status Indicator & Prompt */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {feedbackStatus === 'wrong' ? (
              <span className="w-7 h-7 rounded-lg bg-[#CA3431]/20 text-[#FCA5A5] flex items-center justify-center shrink-0">
                <XCircle className="w-4 h-4" />
              </span>
            ) : feedbackStatus === 'solved' ? (
              <span className="w-7 h-7 rounded-lg bg-[#1BADA6]/20 text-[#7CEAE4] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
            ) : feedbackStatus === 'correct' ? (
              <span className="w-7 h-7 rounded-lg bg-[#96BC4B]/20 text-[#96BC4B] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            ) : (
              <span
                className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${
                  playerColor === 'w'
                    ? 'bg-[#F3EFE6] border-white/40 text-[#0B0D14]'
                    : 'bg-[#1D2335] border-[#D4AF37]/40 text-[#F3EFE6]'
                }`}
                aria-hidden="true"
              >
                <span className="text-xs font-bold">{playerColor === 'w' ? '♔' : '♚'}</span>
              </span>
            )}

            <div className="min-w-0 flex-1 leading-snug">
              <div className="flex items-center gap-2">
                <span
                  data-testid="puzzle-feedback-title"
                  className={`text-xs sm:text-sm font-semibold truncate ${
                    feedbackStatus === 'wrong'
                      ? 'text-[#FCA5A5]'
                      : feedbackStatus === 'solved'
                        ? 'text-[#7CEAE4]'
                        : feedbackStatus === 'correct'
                          ? 'text-[#B9DC74]'
                          : 'text-[#F3EFE6]'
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
                        : `${sideLabel} to move · Find the winning line`}
                </span>
              </div>

              <p className="text-[11px] text-[#A9B1C2] truncate">
                {feedbackStatus === 'wrong' && feedbackNote
                  ? feedbackNote
                  : feedbackStatus === 'solved'
                    ? puzzle.motif
                    : hintLevel === 2
                      ? 'Follow the green arrow to play the winning move.'
                      : hintLevel === 1
                        ? 'Hint active: move the highlighted piece.'
                        : totalPlayerMoves > 1
                          ? `Step ${currentPlayerMoveNum} of ${totalPlayerMoves}`
                          : '1-move tactical strike'}
              </p>
            </div>
          </div>

          {/* Right: Step Progress + Quick Hint / Reveal */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden sm:inline font-mono-chess text-[11px] text-[#768096] pr-1">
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
                className={`ui-press min-h-[40px] px-2.5 rounded-lg text-xs font-medium border flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  hintLevel >= 2 || isReplying
                    ? 'bg-[#0F131E] border-white/8 text-[#5A6378] cursor-not-allowed'
                    : hintLevel === 1
                      ? 'bg-[#96BC4B]/20 border-[#96BC4B]/50 text-[#C7E78B] hover:bg-[#96BC4B]/30'
                      : 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-[#E8C967] hover:bg-[#D4AF37]/25'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{hintLevel === 0 ? 'Hint' : hintLevel === 1 ? 'Arrow' : 'Shown'}</span>
              </button>
            )}

            {canReveal && (
              <button
                type="button"
                onClick={onRevealStep}
                data-testid="puzzle-reveal-step"
                className="ui-press min-h-[40px] px-2.5 rounded-lg text-xs font-medium bg-[#1D2335] border border-white/15 text-[#F3EFE6] hover:border-[#D4AF37]/45 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                title="Play the solution move for this step"
              >
                <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Reveal</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
