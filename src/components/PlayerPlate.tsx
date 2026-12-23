import React, { useEffect, useState } from 'react';
import type { Color } from 'chess.js';
import { isTranslating } from '../i18n/language';
import type { CapturablePiece, MaterialState } from '../chess/material';
import { PieceArt } from './Art';
import { Clock } from './GameClocks';
import { IconButton } from './GameParts';
import { Flag, Mic, MicOff } from './icons';
import { WizardAvatar } from './WizardAvatar';

/**
 * Small figures of the pieces a player has taken.
 */
export const CapturedSilhouette: React.FC<{
  piece: CapturablePiece;
  fill: string;
}> = ({ piece, fill }) => (
  <svg
    viewBox="0 0 24 24"
    className="w-[18px] h-[18px] shrink-0 -ml-1.5 first:ml-0"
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

export interface PlateClock {
  running: Color | null;
  version: number;
  getMs: (color: Color) => number;
}

interface PlayerPlateProps {
  color: Color;
  name: string;
  /** The person holding this phone. */
  own?: boolean;
  /** A bot's picture. Everyone else gets a king of their colour. */
  botId?: string;
  rating?: number;
  status: string;
  isTurn: boolean;
  material: MaterialState;
  clock: PlateClock | null;
  /** The last seconds can be heard, for a player holding this phone. */
  ticks?: boolean;
  testId: string;
  children?: React.ReactNode;
}

/** One player: who they are, what they have taken, and their clock. One stands above the board, one below. */
export const PlayerPlate: React.FC<PlayerPlateProps> = ({ color, name, own, botId, rating, status, isTurn, material, clock, ticks, testId, children }) => {
  const captured = color === 'w' ? material.capturedByWhite : material.capturedByBlack;
  const lead = color === 'w' ? material.advantage : -material.advantage;
  return (
    <div data-testid={testId} data-turn={isTurn || undefined} className="player-plate game-row shrink-0 h-14 flex items-center">
      {botId ? (
        <span className="plate-face">
          <WizardAvatar botId={botId} size={46} />
        </span>
      ) : (
        <span aria-hidden="true" className={`plate-face grid place-items-center ${color === 'w' ? 'mark-blue' : 'mark-pale'}`}>
          <PieceArt type="k" color={color} className="w-[42px] h-[42px]" />
        </span>
      )}
      <div className="min-w-0 flex-1 px-3 short:px-2 flex flex-col justify-center">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="truncate text-[17px] font-bold leading-tight text-ivory">{own ? 'You' : <span translate="no">{name}</span>}</span>
          {rating !== undefined && !clock && <span className={`shrink-0 text-[15px] leading-tight tabular-nums text-mute`}>{rating}</span>}
        </div>
        <div className="h-[18px] flex items-center gap-1.5 min-w-0">
          {captured.length > 0 ? (
            <>
              <span className="flex items-center overflow-hidden pl-0.5" role="img" aria-label={`Captured ${captured.length}`} data-testid={`${testId}-captured`}>
                {captured.map((piece, i) => (
                  <CapturedSilhouette key={`${piece}-${i}`} piece={piece} fill={color === 'w' ? '#8FA3D6' : '#EEF3FF'} />
                ))}
              </span>
              {lead > 0 && <span className="shrink-0 text-[15px] font-bold leading-none tabular-nums text-ivory">+{lead}</span>}
            </>
          ) : (
            <span className={`truncate text-[14px] leading-[18px] ${isTurn ? 'text-soft' : 'text-mute'}`}>{clock && !isTurn && rating !== undefined ? <span className="tabular-nums">{rating}</span> : status}</span>
          )}
        </div>
      </div>
      {children}
      {clock && <Clock color={color} name={name} running={clock.running === color} version={clock.version} getMs={clock.getMs} ticks={ticks} />}
    </div>
  );
};

interface GameActionsProps {
  /** null when there is nothing to end yet. */
  endLabel: 'Resign' | 'Review' | 'End' | null;
  onEnd: () => void;
  /** With a clock beside it there is only room for the flag. */
  compact: boolean;
  voiceSupported: boolean;
  voiceListening: boolean;
  onToggleVoice: () => void;
}

/** What a player can do from their own plate: say a move aloud, or give up. */
export const GameActions: React.FC<GameActionsProps> = ({ endLabel, onEnd, compact, voiceSupported, voiceListening, onToggleVoice }) => {
  // Resigning takes a second tap, so a slip of the thumb never loses a game
  const [sure, setSure] = useState(false);
  useEffect(() => {
    if (!sure) return;
    const timer = window.setTimeout(() => setSure(false), 3000);
    return () => window.clearTimeout(timer);
  }, [sure]);
  return (
    <>
      {/* Spoken moves are understood in English only */}
      {voiceSupported && !isTranslating() && (
        <span className={`flex ${compact ? 'short:hidden max-[359px]:hidden' : ''}`}>
        <IconButton
          icon={voiceListening ? Mic : MicOff}
          label={voiceListening ? 'Stop listening' : 'Say your moves aloud'}
          pressed={voiceListening}
          testId="voice-command-toggle"
          onClick={onToggleVoice}
        />
        </span>
      )}
      {endLabel && (
        <button
          type="button"
          onClick={() => (endLabel === 'Resign' && !sure ? setSure(true) : onEnd())}
          onBlur={() => setSure(false)}
          aria-label={compact && !sure ? endLabel : undefined}
          data-testid="end-game"
          className={`shrink-0 min-w-[52px] short:min-w-[44px] px-3 short:px-2 flex items-center justify-center gap-1.5 text-[15px] font-semibold whitespace-nowrap cursor-pointer -outline-offset-2 transition-colors duration-150 ${
            sure ? 'bg-danger text-ivory' : 'text-soft hover:text-ivory'
          }`}
        >
          {!sure && <Flag className="w-5 h-5 shrink-0" />}
          {sure ? <span>Really resign?</span> : !compact && <span>{endLabel}</span>}
        </button>
      )}
    </>
  );
};
