import React, { useState } from 'react';
import type { Color } from 'chess.js';
import { Check, Copy, RotateCcw, Send } from './icons';
import { GOLD_BUTTON, QUIET_BUTTON } from './home/ui';
import {
  buildWhatsAppDeepLink,
  buildWhatsAppShareText,
  formatRelativeMoveTime,
} from '../chess/rivalry';
import type { EvaluatedMove } from '../chess/types';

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

/** A game by message: whose turn it is, and the button that sends the move. */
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
        title: `Arcane Gambit: ${whiteName} vs ${blackName}`,
        text: shareText.replace(`\n${shareUrl}`, ''),
        url: shareUrl,
      });
      setShareFeedback('Sent');
      setTimeout(() => setShareFeedback(null), 2000);
    } catch {
      // User dismissed native share sheet — keep link & wa.me fallback ready
    }
  };

  const status =
    isMyTurn && totalPlies === 0
      ? `Make the first move, then send it to ${friendName}`
      : isMyTurn && latestMove
        ? `${friendName} played ${latestMove.san}. Your move`
        : totalPlies === 0
          ? `Send the invite to ${friendName}. They play White and start`
          : isGameOver
            ? `Game over. Send the last move to ${friendName}`
            : `You played ${latestMove?.san}. Now send it to ${friendName}`;
  const send = (
    <>
      <Send className="w-6 h-6 shrink-0" />
      <span>{shareFeedback ?? 'Send on WhatsApp'}</span>
    </>
  );
  return (
    <div data-testid="whatsapp-turn-banner" className="slab game-row message-bar shrink-0 p-1.5">
      <div className="px-2 py-1 flex items-baseline justify-between gap-2">
        <p className="text-[15px] font-bold leading-tight text-ivory text-pretty">{status}</p>
        {isMyTurn && latestMove && <p className="shrink-0 text-[13px] text-mute">{formatRelativeMoveTime(lastMoveTimestamp)}</p>}
      </div>
      {readyToSend && (
        <div className="flex short:flex-wrap items-stretch gap-1.5">
          {canUndoBeforeSend && !isGameOver && (
            <button type="button" onClick={onUndoBeforeSend} aria-label="Undo move before sending" data-testid="whatsapp-undo-turn" className={QUIET_BUTTON}>
              <RotateCcw className="w-6 h-6" />
            </button>
          )}
          <button type="button" onClick={handleCopyLink} data-testid="whatsapp-copy-link" aria-label="Copy match link" className={QUIET_BUTTON}>
            {copied ? <Check className="w-6 h-6 text-win" /> : <Copy className="w-6 h-6" />}
            <span className="max-sm:sr-only">{copied ? 'Copied' : 'Copy link'}</span>
          </button>
          {canUseWebShare ? (
            <button type="button" onClick={handleWebShare} data-testid="send-whatsapp-turn-btn" className={`${GOLD_BUTTON} flex-1`}>
              {send}
            </button>
          ) : (
            <a href={waHref} target="_blank" rel="noopener noreferrer" data-testid="send-whatsapp-turn-btn" className={`${GOLD_BUTTON} flex-1`}>
              {send}
            </a>
          )}
        </div>
      )}
    </div>
  );
};
