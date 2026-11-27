import React from 'react';
import type { Color } from 'chess.js';
import { Flag, MessageCircle, Microscope, Users, Volume2, VolumeX } from 'lucide-react';
import type { CapturablePiece, MaterialState } from '../chess/material';
import type { BotTier, GameMode } from '../chess/types';
import { WizardAvatar } from './WizardAvatar';

/**
 * Crisp miniature Staunton SVG piece silhouettes for captured material display.
 * Renders cleanly across iOS, Android, and desktop without emoji font drift.
 */
const CapturedSilhouette: React.FC<{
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
  onToggleMute,
  onFinishAndReview,
}) => {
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
      ? bot.title
      : mode === 'whatsapp_rivalry' || mode === 'pass_and_play'
        ? topColor === 'b'
          ? blackName || 'Black Player'
          : whiteName || 'White Player'
        : 'Free Analysis';

  const isTopTurn = currentTurn === topColor;

  return (
    <div
      data-testid="opponent-strip"
      className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2 min-h-[44px]"
    >
      {/* Left: Avatar + Name + Opponent Captured Silhouettes & Live Material Advantage */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {isVsBot ? (
          <div className="relative shrink-0">
            <WizardAvatar botId={bot.id} size={34} />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-[#1A1F2E] shadow-[0_0_0_1px_rgba(212,175,55,0.3)] flex items-center justify-center shrink-0">
            {mode === 'whatsapp_rivalry' ? (
              <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
            ) : mode === 'pass_and_play' ? (
              <Users className="w-4 h-4 text-[#D4AF37]" />
            ) : (
              <Microscope className="w-4 h-4 text-[#D4AF37]" />
            )}
          </div>
        )}

        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center gap-1.5 min-w-0">
            {mode === 'tower' && towerFloor && (
              <span className="font-mono-chess tabular-nums text-[10px] font-bold text-[#E8C967] shrink-0">
                F{towerFloor}
              </span>
            )}
            <span className="font-semibold text-xs sm:text-sm text-[#F3EFE6] truncate">
              {displayName}
            </span>
            {isVsBot && (
              <span className="font-mono-chess tabular-nums text-[10px] sm:text-[11px] text-[#768096] shrink-0">
                {bot.elo}
              </span>
            )}
            {topAdvantage > 0 && (
              <span
                data-testid="opponent-material-advantage"
                className="font-mono-chess tabular-nums text-[11px] font-bold text-[#E8C967] shrink-0"
              >
                +{topAdvantage}
              </span>
            )}
          </div>

          {/* Captured Piece Silhouettes or Subtle Turn / Thinking Readout */}
          <div className="mt-0.5 flex items-center gap-1.5 min-h-[15px] min-w-0">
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
              <span className="text-[11px] text-[#8D96AA] truncate">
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
                className="hidden xs:inline-flex sm:inline-flex items-center gap-1 pl-1.5 ml-0.5 border-l border-white/10 min-w-0"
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
                  <span className="font-mono-chess tabular-nums text-[11px] font-semibold text-[#96BC4B] shrink-0">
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
            className="sm:hidden font-mono-chess tabular-nums text-[11px] font-bold text-[#96BC4B] px-1.5"
            aria-label={`Your material advantage plus ${bottomAdvantage}`}
          >
            +{bottomAdvantage}
          </span>
        )}

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
          className="ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#141824]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-[#A9B1C2] hover:text-[#F3EFE6] cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#CA3431]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#D4AF37]" />
          )}
        </button>

        {canReview && (
          <button
            type="button"
            onClick={onFinishAndReview}
            aria-label="Finish and Review Match"
            className="ui-press min-h-[44px] px-3 rounded-xl bg-[#141824]/85 shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-[#A9B1C2] hover:text-[#E8C967] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Review</span>
          </button>
        )}
      </div>
    </div>
  );
};
