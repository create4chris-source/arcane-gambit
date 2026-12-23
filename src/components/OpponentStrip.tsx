import { isTranslating } from '../i18n/language';
import React, { useEffect, useState } from 'react';
import type { Color } from 'chess.js';
import { Flag, MessageCircle, Mic, MicOff, Microscope, Users, Volume2, VolumeX } from 'lucide-react';
import type { CapturablePiece, MaterialState } from '../chess/material';
import type { BotTier, GameMode } from '../chess/types';
import { WizardAvatar } from './WizardAvatar';

/**
 * Crisp miniature Staunton SVG piece silhouettes for captured material display.
 * Renders cleanly across iOS, Android, and desktop without emoji font drift.
 */
export const CapturedSilhouette: React.FC<{
  piece: CapturablePiece;
  fill: string;
}> = ({ piece, fill }) => (
  <svg
    viewBox="0 0 24 24"
    className="w-3.5 h-3.5 shrink-0 -ml-1 first:ml-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.7)]"
    aria-hidden="true"
  >
    {piece === 'p' && (
      <path
        fill={fill}
        d="M12 5.2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm-2.8 6.5c-.6.9-.9 1.9-.9 2.9 0 1.4-2 2.8-2.3 5.4h12c-.3-2.6-2.3-4-2.3-5.4 0-1-.3-2-.9-2.9H9.2Z"
      />
    )}
    {piece === 'n' && (
      <path
        fill={fill}
        d="M15.6 5.4c-.7-.8-2-1.1-3.1-.8l-1-.9-.7 1.3c-1.8.8-3.4 2.8-4.1 4.9l1.9.8 1.8-1.4-.4 2.1c-1.9 1.7-3.4 4.1-3.6 8.6h12c.2-7.8-1-12.5-2.8-14.6Z"
      />
    )}
    {piece === 'b' && (
      <path
        fill={fill}
        d="M12 3.4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm0 3.6c-2.6 1.5-4.3 4.3-4.1 7.2.1 1.1.8 2 1.7 2.5L8.3 20h7.4l-1.3-3.3c.9-.5 1.6-1.4 1.7-2.5.2-2.9-1.5-5.7-4.1-7.2Z"
      />
    )}
    {piece === 'r' && (
      <path
        fill={fill}
        d="M6.5 5v3.5l1.8 1.5v6.2L6.8 18v2h10.4v-2l-1.5-1.8V10l1.8-1.5V5h-2.3v1.6h-1.8V5h-2.8v1.6H8.8V5H6.5Z"
      />
    )}
    {piece === 'q' && (
      <path
        fill={fill}
        d="M5 7.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm4.4-2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm5.2 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm4.4 2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM5.4 10.6 7.4 18h9.2l2-7.4-3.7 3.3-1-4.9-1.9 4.7L10.1 9l-1 4.9-3.7-3.3ZM7.2 18.8h9.6V20H7.2v-1.2Z"
      />
    )}
  </svg>
);

interface OpponentStripProps {
  mode: GameMode;
  bot: BotTier;
  towerFloor?: number;
  whiteName?: string;
  blackName?: string;
  orientation: Color;
  currentTurn: Color;
  isBotThinking: boolean;
  material: MaterialState;
  muted: boolean;
  canReview: boolean;
  voiceSupported?: boolean;
  voiceListening?: boolean;
  onToggleVoice?: () => void;
  onToggleMute: () => void;
  onFinishAndReview: () => void;
}

/**
 * Slim Top Opponent Strip:
 * Shows Bot Avatar, Name, live material advantage (e.g. +3), and captured piece silhouettes
 * in a compact single row that never crowds the chess board.
 */
export const OpponentStrip: React.FC<OpponentStripProps> = ({
  mode,
  bot,
  towerFloor,
  whiteName,
  blackName,
  orientation,
  currentTurn,
  isBotThinking,
  material,
  muted,
  canReview,
  voiceSupported = false,
  voiceListening = false,
  onToggleVoice,
  onToggleMute,
  onFinishAndReview,
}) => {
  // Resigning takes a second tap, so a slip of the thumb never loses a game
  const [sure, setSure] = useState(false);
  useEffect(() => {
    if (!sure) return;
    const timer = window.setTimeout(() => setSure(false), 3000);
    return () => window.clearTimeout(timer);
  }, [sure]);

  // Top side represents whichever color sits at the top of the current board orientation
  const topColor: Color = orientation === 'w' ? 'b' : 'w';
  const bottomColor: Color = orientation;

  const topCaptured = topColor === 'w' ? material.capturedByWhite : material.capturedByBlack;
  const bottomCaptured = bottomColor === 'w' ? material.capturedByWhite : material.capturedByBlack;

  const topAdvantage = topColor === 'w' ? material.advantage : -material.advantage;
  const bottomAdvantage = -topAdvantage;

  // Color of the silhouettes shown for the top player (the enemy pieces they captured)
  const topSilhouetteFill = topColor === 'w' ? '#8E99B2' : '#E8E0CE';
  const bottomSilhouetteFill = bottomColor === 'w' ? '#8E99B2' : '#E8E0CE';

  const isVsBot = mode === 'bot' || mode === 'tower';

  const displayName =
    isVsBot
      ? bot.name
      : mode === 'whatsapp_rivalry' || mode === 'pass_and_play' || mode === 'live'
        ? topColor === 'b'
          ? blackName || 'Black Player'
          : whiteName || 'White Player'
        : 'Practice board';

  const isTopTurn = currentTurn === topColor;

  return (
    <div
      data-testid="opponent-strip"
      className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2 min-h-[44px] short:flex-wrap"
    >
      {/* Left: Avatar + Name + Opponent Captured Silhouettes & Live Material Advantage */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1 short:basis-full">
        {isVsBot ? (
          <div className="relative shrink-0">
            <WizardAvatar botId={bot.id} size={36} />
          </div>
        ) : (
          <div className="w-9 h-9 rounded-full bg-[#141824] ring-1 ring-[#D4AF37]/30 flex items-center justify-center shrink-0">
            {mode === 'whatsapp_rivalry' ? (
              <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
            ) : mode === 'pass_and_play' || mode === 'live' ? (
              <Users className="w-4 h-4 text-[#D4AF37]" />
            ) : (
              <Microscope className="w-4 h-4 text-[#D4AF37]" />
            )}
          </div>
        )}

        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center gap-1.5 min-w-0">
            {mode === 'tower' && towerFloor && (
              <span className="tabular-nums text-[12px] font-semibold text-[#D4AF37] shrink-0">
                F{towerFloor}
              </span>
            )}
            <span className="font-semibold text-[15px] text-[#F4EFE6] truncate">
              {displayName}
            </span>
            {isVsBot && (
              <span className="tabular-nums text-[12px] text-[#9AA3B5] shrink-0">
                {bot.elo}
              </span>
            )}
            {topAdvantage > 0 && (
              <span
                data-testid="opponent-material-advantage"
                className="tabular-nums text-[12px] font-semibold text-[#D4AF37] shrink-0"
              >
                +{topAdvantage}
              </span>
            )}
          </div>

          {/* Captured Piece Silhouettes or Subtle Turn / Thinking Readout */}
          <div className="mt-0.5 flex items-center gap-1.5 min-h-[16px] min-w-0">
            {topCaptured.length > 0 ? (
              <div
                data-testid="opponent-captured-pieces"
                className="flex items-center overflow-hidden"
                aria-label={`${displayName} captured ${topCaptured.length} pieces`}
              >
                {topCaptured.map((piece, idx) => (
                  <CapturedSilhouette
                    key={`${piece}-${idx}`}
                    piece={piece}
                    fill={topSilhouetteFill}
                  />
                ))}
              </div>
            ) : (
              <span className="text-[12px] text-[#9AA3B5] truncate">
                {isBotThinking
                  ? 'Thinking…'
                  : isTopTurn
                    ? `${topColor === 'w' ? 'White' : 'Black'} to move`
                    : `${bottomColor === 'w' ? 'White' : 'Black'} to move`}
              </span>
            )}

            {/* Compact player lead indicator when the user is ahead or has captured pieces */}
            {(bottomAdvantage > 0 || (bottomCaptured.length > 0 && topCaptured.length === 0)) && (
              <div
                data-testid="player-material-summary"
                className="hidden sm:inline-flex items-center gap-1 pl-2 ml-0.5 border-l border-white/[0.08] min-w-0"
              >
                {bottomCaptured.length > 0 && (
                  <span className="flex items-center overflow-hidden">
                    {bottomCaptured.slice(0, 6).map((piece, idx) => (
                      <CapturedSilhouette
                        key={`p-${piece}-${idx}`}
                        piece={piece}
                        fill={bottomSilhouetteFill}
                      />
                    ))}
                  </span>
                )}
                {bottomAdvantage > 0 && (
                  <span className="tabular-nums text-[12px] font-semibold text-[#34D399] shrink-0">
                    You +{bottomAdvantage}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Mobile compact player lead readout (if ahead) + Mute + Review */}
      <div className="flex items-center gap-1.5 shrink-0">
        {bottomAdvantage > 0 && (
          <span
            data-testid="mobile-player-material-advantage"
            className="sm:hidden tabular-nums text-[12px] font-semibold text-[#34D399] px-1.5"
            aria-label={`Your material advantage plus ${bottomAdvantage}`}
          >
            +{bottomAdvantage}
          </span>
        )}

        {/* Spoken moves are understood in English only */}
        {voiceSupported && !isTranslating() && onToggleVoice && (
          <button
            type="button"
            onClick={onToggleVoice}
            aria-pressed={voiceListening}
            aria-label={
              voiceListening
                ? 'Stop listening'
                : 'Say your moves aloud'
            }
            title={
              voiceListening
                ? 'Stop listening'
                : 'Say your moves aloud'
            }
            data-testid="voice-command-toggle"
            className={`ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl cursor-pointer ${
              voiceListening
                ? 'bg-[#D4AF37]/20 ring-1 ring-[#D4AF37]/75 text-[#F4D36E] shadow-[0_0_16px_rgba(212,175,55,0.28)]'
                : 'bg-[#141824] hover:bg-[#1B2133] ring-1 ring-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6]'
            }`}
          >
            {voiceListening ? (
              <Mic className="w-4 h-4 text-[#F4D36E]" />
            ) : (
              <MicOff className="w-4 h-4" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
          className="ui-press min-w-[44px] min-h-[44px] hidden sm:flex short:flex items-center justify-center rounded-xl bg-[#141824] hover:bg-[#1B2133] ring-1 ring-white/[0.08] text-[#9AA3B5] hover:text-[#F4EFE6] cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#F87171]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#D4AF37]" />
          )}
        </button>

        {canReview && (
          <button
            type="button"
            onClick={() => (isVsBot && !sure ? setSure(true) : onFinishAndReview())}
            onBlur={() => setSure(false)}
            data-testid="end-game"
            className="ui-press min-h-[44px] px-3 rounded-xl bg-[#141824] hover:bg-[#1B2133] ring-1 ring-white/[0.08] text-[#F4EFE6] hover:text-[#D4AF37] text-[13px] font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5 shrink-0" />
            <span>{isVsBot ? (sure ? 'Really resign?' : 'Resign') : mode === 'analysis' ? 'Review' : 'End'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
