import React, { useState } from 'react';
import type { Color } from 'chess.js';
import { Check, Copy, MessageCircle, RotateCcw, Send } from 'lucide-react';
import {
  buildWhatsAppDeepLink,
  buildWhatsAppShareText,
  formatRelativeMoveTime,
} from '../chess/rivalry';
import { CLASSIFICATION_META, type EvaluatedMove } from '../chess/types';

interface WhatsAppTurnBannerProps {
  whiteName: string;
  blackName: string;
  playerColor: Color;
  currentTurn: Color;
  latestMove: EvaluatedMove | null;
  totalPlies: number;
  lastMoveTimestamp: number;
  shareUrl: string;
  isGameOver: boolean;
  resultReason?: string;
  canUndoBeforeSend: boolean;
  onUndoBeforeSend: () => void;
}

/**
 * Compact serverless WhatsApp Rivalry Turn Banner.
 * Prompts Move 1 / Reply Move when it's your turn, and displays the burnished gold
 * "Send Turn on WhatsApp" button (Web Share API with wa.me & Copy Link fallback)
 * right after you commit your move.
 */
export const WhatsAppTurnBanner: React.FC<WhatsAppTurnBannerProps> = ({
  whiteName,
  blackName,
  playerColor,
  currentTurn,
  latestMove,
  totalPlies,
  lastMoveTimestamp,
  shareUrl,
  isGameOver,
  resultReason,
  canUndoBeforeSend,
  onUndoBeforeSend,
}) => {
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const localName = playerColor === 'w' ? whiteName : blackName;
  const friendName = playerColor === 'w' ? blackName : whiteName;
  const isMyTurn = !isGameOver && currentTurn === playerColor;
  const readyToSend = isGameOver || currentTurn !== playerColor;

  const moveNumber = latestMove ? Math.ceil(latestMove.ply / 2) : undefined;
  const shareText = buildWhatsAppShareText({
    senderName: localName,
    receiverName: friendName,
    lastMoveSan: latestMove?.san ?? null,
    moveNumber,
    classification: latestMove?.classification,
    isGameOver,
    resultReason,
    url: shareUrl,
  });
  const waHref = buildWhatsAppDeepLink(shareText);

  const canUseWebShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleWebShare = async () => {
    if (!canUseWebShare) return;
    try {
      await navigator.share({
        title: `Arcane Gambit · ${whiteName} vs ${blackName}`,
        text: shareText.replace(`\n${shareUrl}`, ''),
        url: shareUrl,
      });
      setShareFeedback('Turn shared');
      setTimeout(() => setShareFeedback(null), 2000);
    } catch {
      // User dismissed native share sheet — keep link & wa.me fallback ready
    }
  };

  const classMeta = latestMove ? CLASSIFICATION_META[latestMove.classification] : null;

  return (
    <div
      data-testid="whatsapp-turn-banner"
      className="w-full max-w-2xl mx-auto rounded-xl bg-[#131826]/92 shadow-[0_0_0_1px_rgba(212,175,55,0.28)] px-3 py-2 flex flex-wrap items-center justify-between gap-2"
    >
      {/* Left Status Readout */}
      <div className="min-w-0 flex-1 flex items-center gap-2">
        <MessageCircle className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          {isMyTurn && totalPlies === 0 ? (
            <div className="text-xs text-[#F3EFE6] font-medium truncate">
              Play Move 1 as White to challenge{' '}
              <span className="text-[#E8C967] font-semibold">{friendName}</span>
            </div>
          ) : isMyTurn && latestMove ? (
            <div className="flex items-center gap-1.5 text-xs min-w-0">
              <span className="text-[#F3EFE6] font-medium truncate">
                {friendName} played{' '}
                <span className="font-mono-chess font-bold text-[#E8C967]">
                  {moveNumber}.{latestMove.color === 'b' ? '..' : ''} {latestMove.san}
                </span>
              </span>
              {classMeta && (
                <span
                  data-testid="incoming-move-classification"
                  className="font-mono-chess font-bold text-[11px] shrink-0"
                  style={{ color: classMeta.color }}
                >
                  {classMeta.symbol}
                </span>
              )}
              <span className="text-[#768096] hidden sm:inline shrink-0" aria-hidden="true">
                ·
              </span>
              <span className="text-[11px] text-[#A9B1C2] hidden sm:inline whitespace-nowrap shrink-0">
                Your reply ({formatRelativeMoveTime(lastMoveTimestamp)})
              </span>
            </div>
          ) : (
            <div className="text-xs text-[#F3EFE6] font-medium truncate">
              {totalPlies === 0 ? (
                <>
                  Invite ready for <span className="text-[#E8C967]">{friendName}</span> (White to play)
                </>
              ) : isGameOver ? (
                <>
                  Match complete · Send final move to{' '}
                  <span className="text-[#E8C967]">{friendName}</span>
                </>
              ) : (
                <>
                  Turn locked ({latestMove?.san}) · Send to{' '}
                  <span className="text-[#E8C967]">{friendName}</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Action Buttons when Turn is Ready to Share */}
      {readyToSend && (
        <div className="flex items-center gap-1.5 shrink-0">
          {canUndoBeforeSend && !isGameOver && (
            <button
              type="button"
              onClick={onUndoBeforeSend}
              aria-label="Undo move before sending"
              data-testid="whatsapp-undo-turn"
              className="ui-press min-h-[40px] min-w-[40px] px-2.5 rounded-lg bg-[#1A2033] hover:bg-[#232B42] text-[#A9B1C2] hover:text-[#F3EFE6] text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Undo</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyLink}
            data-testid="whatsapp-copy-link"
            aria-label="Copy match link"
            className="ui-press min-h-[40px] px-2.5 rounded-lg bg-[#1A2033] hover:bg-[#232B42] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-[#F3EFE6] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#96BC4B] shrink-0" />
                <span className="text-[#96BC4B]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#A9B1C2] shrink-0" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          {canUseWebShare ? (
            <button
              type="button"
              onClick={handleWebShare}
              data-testid="send-whatsapp-turn-btn"
              className="ui-press min-h-[40px] px-3 rounded-lg bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(212,175,55,0.28)] cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>{shareFeedback ?? 'Send Turn on WhatsApp'}</span>
            </button>
          ) : (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="send-whatsapp-turn-btn"
              className="ui-press min-h-[40px] px-3 rounded-lg bg-[#D4AF37] hover:bg-[#E8C967] text-[#0B0D14] text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(212,175,55,0.28)] cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>Send Turn on WhatsApp</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
};
