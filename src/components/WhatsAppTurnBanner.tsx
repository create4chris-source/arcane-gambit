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
 * "Send on WhatsApp" button (Web Share API with wa.me & Copy Link fallback)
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
      className="w-full max-w-2xl mx-auto rounded-xl bg-[#141824] ring-1 ring-[#D4AF37]/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2"
    >
      {/* Left Status Readout */}
      <div className="min-w-0 basis-full sm:basis-0 grow flex items-center gap-2">
        <MessageCircle className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          {isMyTurn && totalPlies === 0 ? (
            <div className="text-[13px] text-[#F4EFE6] font-medium truncate">
              Play Move 1 as White to challenge{' '}
              <span className="text-[#D4AF37] font-semibold">{friendName}</span>
            </div>
          ) : isMyTurn && latestMove ? (
            <div className="flex items-center gap-1.5 text-[13px] min-w-0">
              <span className="text-[#F4EFE6] font-medium truncate">
                {friendName} played{' '}
                <span className="tabular-nums font-semibold text-[#D4AF37]">
                  {moveNumber}.{latestMove.color === 'b' ? '..' : ''} {latestMove.san}
                </span>
              </span>
              {classMeta && (
                <span
                  data-testid="incoming-move-classification"
                  className="tabular-nums font-bold text-[12px] shrink-0"
                  style={{ color: classMeta.color }}
                >
                  {classMeta.symbol}
                </span>
              )}
              <span className="text-[#9AA3B5] hidden sm:inline shrink-0" aria-hidden="true">
                ·
              </span>
              <span className="text-[12px] text-[#9AA3B5] hidden sm:inline whitespace-nowrap shrink-0">
                Your reply ({formatRelativeMoveTime(lastMoveTimestamp)})
              </span>
            </div>
          ) : (
            <div className="text-[13px] text-[#F4EFE6] font-medium truncate">
              {totalPlies === 0 ? (
                <>
                  Invite ready for <span className="text-[#D4AF37]">{friendName}</span> (White to play)
                </>
              ) : isGameOver ? (
                <>
                  Match complete · Send final move to{' '}
                  <span className="text-[#D4AF37]">{friendName}</span>
                </>
              ) : (
                <>
                  Turn locked ({latestMove?.san}) · Send to{' '}
                  <span className="text-[#D4AF37]">{friendName}</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Action Buttons when Turn is Ready to Share */}
      {readyToSend && (
        <div className="w-full sm:w-auto flex items-center justify-end gap-1.5 shrink-0">
          {canUndoBeforeSend && !isGameOver && (
            <button
              type="button"
              onClick={onUndoBeforeSend}
              aria-label="Undo move before sending"
              data-testid="whatsapp-undo-turn"
              className="ui-press min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-[#1B2133] hover:bg-[#232B42] text-[#9AA3B5] hover:text-[#F4EFE6] text-[13px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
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
            className="ui-press min-h-[44px] px-3 rounded-xl bg-[#1B2133] hover:bg-[#232B42] ring-1 ring-white/[0.08] text-[#F4EFE6] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                <span className="text-[#34D399]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#9AA3B5] shrink-0" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          {canUseWebShare ? (
            <button
              type="button"
              onClick={handleWebShare}
              data-testid="send-whatsapp-turn-btn"
              className="ui-press min-h-[44px] px-3.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B0D14] text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(212,175,55,0.28)] cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>{shareFeedback ?? 'Send on WhatsApp'}</span>
            </button>
          ) : (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="send-whatsapp-turn-btn"
              className="ui-press min-h-[44px] px-3.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B0D14] text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(212,175,55,0.28)] cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>Send on WhatsApp</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
};
