import React, { useRef } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import { describePiece, stepSquare } from '../chess/describe';
import {
  CLASSIFICATION_META,
  type DojoCoachGuide,
  type DojoOverlaySquare,
  type TacticalMotif,
  type ThemeId,
  type ThreatInfo,
} from '../chess/types';
import { THEMES } from '../services/themes';
import type { LastMoveVisual } from '../chess/types';
import { useBoardMotion2D } from '../hooks/useBoardMotion2D';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

/**
 * Crisp Staunton SVG Chess Pieces (zero external images, ultra-sharp on any DPI)
 */
const PieceSvg: React.FC<{
  type: PieceSymbol;
  color: Color;
  fill: string;
  stroke: string;
}> = ({ type, color, fill, stroke }) => {
  const detailStroke = color === 'w' ? stroke : stroke;
  return (
    <svg
      viewBox="0 0 45 45"
      className="w-[84%] h-[84%] drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)] pointer-events-none select-none"
      aria-hidden="true"
    >
      {type === 'p' && (
        <path
          d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
          fill={fill}
          stroke={detailStroke}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      )}
      {type === 'r' && (
        <g fill={fill} stroke={detailStroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
          <path d="M34 14l-3 3H14l-3-3" />
          <path d="M31 17v12.5H14V17" />
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
        </g>
      )}
      {type === 'n' && (
        <g fill={fill} stroke={detailStroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
          <circle cx="15" cy="15.5" r="1.2" fill={detailStroke} />
        </g>
      )}
      {type === 'b' && (
        <g fill={fill} stroke={detailStroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z" />
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
          <circle cx="22.5" cy="8" r="2.5" />
          <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" />
        </g>
      )}
      {type === 'q' && (
        <g fill={fill} stroke={detailStroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="12" r="2.2" />
          <circle cx="14" cy="9" r="2.2" />
          <circle cx="22.5" cy="8" r="2.2" />
          <circle cx="31" cy="9" r="2.2" />
          <circle cx="39" cy="12" r="2.2" />
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
        </g>
      )}
      {type === 'k' && (
        <g fill={fill} stroke={detailStroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.5 11.63V6M20 8h5" fill="none" strokeWidth="2.1" />
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
          <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0" fill="none" />
        </g>
      )}
    </svg>
  );
};

interface ChessBoard2DProps {
  fen: string;
  orientation: Color;
  themeId: ThemeId;
  fogOfWarEnabled?: boolean;
  fogViewerColor?: Color;
  visibleSquares?: Set<Square> | null;
  selectedSquare: Square | null;
  legalTargetSquares: Square[];
  captureTargetSquares: Square[];
  lastMove: LastMoveVisual | null;
  threatRadarEnabled: boolean;
  threats: ThreatInfo;
  bestMoveArrow: { from: Square; to: Square } | null;
  premoveOrigin?: Square | null;
  queuedPremove?: { from: Square; to: Square } | null;
  touchMoveLockedSquare?: Square | null;
  dojoGuide?: DojoCoachGuide | null;
  tacticalMotif?: TacticalMotif | null;
  voiceAmbiguousSquares?: Square[];
  voiceConfirmSquare?: { square: Square; nonce: number } | null;
  guidedAuraSquare?: Square | null;
  onSquareClick: (sq: Square) => void;
}

const DOJO_TONE_STYLES: Record<
  DojoOverlaySquare['tone'],
  { bg: string; border: string; text: string }
> = {
  gold: {
    bg: 'rgba(232, 201, 103, 0.28)',
    border: 'rgba(244, 217, 124, 0.85)',
    text: '#F7E396',
  },
  cyan: {
    bg: 'rgba(76, 234, 217, 0.25)',
    border: 'rgba(124, 234, 228, 0.82)',
    text: '#9CF5EE',
  },
  emerald: {
    bg: 'rgba(82, 214, 138, 0.25)',
    border: 'rgba(126, 238, 168, 0.82)',
    text: '#A5F5C3',
  },
  amber: {
    bg: 'rgba(229, 143, 42, 0.28)',
    border: 'rgba(245, 169, 76, 0.88)',
    text: '#FFD19A',
  },
};

function squareToGridPercent(sq: Square, orientation: Color): { x: number; y: number } {
  const fileIdx = sq.charCodeAt(0) - 97; // 0..7
  const rankIdx = 8 - parseInt(sq[1], 10); // 0..7 (top = 8)
  const col = orientation === 'w' ? fileIdx : 7 - fileIdx;
  const row = orientation === 'w' ? rankIdx : 7 - rankIdx;
  return {
    x: col * 12.5 + 6.25,
    y: row * 12.5 + 6.25,
  };
}

export const ChessBoard2D: React.FC<ChessBoard2DProps> = ({
  fen,
  orientation,
  themeId,
  fogOfWarEnabled = false,
  fogViewerColor = 'w',
  visibleSquares = null,
  selectedSquare,
  legalTargetSquares,
  captureTargetSquares,
  lastMove,
  threatRadarEnabled,
  threats,
  bestMoveArrow,
  premoveOrigin = null,
  queuedPremove = null,
  touchMoveLockedSquare = null,
  dojoGuide = null,
  tacticalMotif = null,
  voiceAmbiguousSquares = [],
  voiceConfirmSquare = null,
  guidedAuraSquare = null,
  onSquareClick,
}) => {
  const theme = THEMES[themeId];
  const chess = new Chess(fen);
  const board = chess.board();
  const boardRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  useBoardMotion2D(boardRef, layerRef, fen, lastMove, orientation, (sq) =>
    Boolean(fogOfWarEnabled && visibleSquares && !visibleSquares.has(sq)),
  );
  const ghostSquare = lastMove?.capturedPiece
    ? (lastMove.enPassantCapturedSquare ?? lastMove.to)
    : null;

  const displayRanks = orientation === 'w' ? RANKS : [...RANKS].reverse();
  const displayFiles = orientation === 'w' ? FILES : [...FILES].reverse();

  const threatenedSet = new Set<Square>(
    threatRadarEnabled
      ? [...threats.hangingSquares, ...threats.attackedValuableSquares]
      : [],
  );

  const dojoSquareMap = new Map<Square, DojoOverlaySquare>();
  if (dojoGuide?.squares) {
    for (const item of dojoGuide.squares) {
      dojoSquareMap.set(item.square, item);
    }
  }

  const ruleRect = (() => {
    const ros = dojoGuide?.ruleOfSquare;
    if (!ros) return null;
    const colMin = orientation === 'w' ? ros.minFile : 7 - ros.maxFile;
    const colMax = orientation === 'w' ? ros.maxFile : 7 - ros.minFile;
    const rowMin = orientation === 'w' ? 7 - ros.maxRank : ros.minRank;
    const rowMax = orientation === 'w' ? 7 - ros.minRank : ros.maxRank;
    return {
      x: colMin * 12.5,
      y: rowMin * 12.5,
      width: (colMax - colMin + 1) * 12.5,
      height: (rowMax - rowMin + 1) * 12.5,
      kingInside: ros.kingInside,
    };
  })();

  const arrowCoords = bestMoveArrow
    ? {
        from: squareToGridPercent(bestMoveArrow.from, orientation),
        to: squareToGridPercent(bestMoveArrow.to, orientation),
      }
    : null;

  return (
    <div className="w-full h-full flex items-center justify-center p-1 sm:p-3 select-none [container-type:size]">
      <div
        className="relative aspect-square w-[min(100cqw,100cqh)] shrink-0 rounded-xl p-1.5 sm:p-2 shadow-2xl border border-white/10"
        style={{ backgroundColor: theme.board2dFrame }}
        data-testid="chess-2d-board"
      >
        <div
          ref={boardRef}
          className="relative w-full h-full grid grid-cols-8 grid-rows-8 rounded-lg overflow-hidden"
        >
          {displayRanks.map((rank, rIdx) =>
            displayFiles.map((file, fIdx) => {
              const sq = (file + rank) as Square;
              const boardRow = 8 - parseInt(rank, 10);
              const boardCol = file.charCodeAt(0) - 97;
              const piece = board[boardRow][boardCol];

              const isLight = (boardRow + boardCol) % 2 === 0;
              const isShrouded = Boolean(fogOfWarEnabled && visibleSquares && !visibleSquares.has(sq));
              const pieceHiddenByFog = Boolean(
                isShrouded && piece && piece.color !== fogViewerColor,
              );
              const visiblePiece = pieceHiddenByFog ? null : piece;
              const isSelected = selectedSquare === sq;
              const isTouchLocked = touchMoveLockedSquare === sq;
              const isVoiceAmbiguous = voiceAmbiguousSquares.includes(sq);
              const isVoiceConfirmed = voiceConfirmSquare?.square === sq;
              const isGuidedAura = !isShrouded && guidedAuraSquare === sq;
              const premoveRole =
                queuedPremove?.to === sq
                  ? 'target'
                  : queuedPremove?.from === sq || (!queuedPremove && premoveOrigin === sq)
                    ? 'origin'
                    : undefined;
              const isLastMove = !isShrouded && (lastMove?.from === sq || lastMove?.to === sq);
              const isLegal = legalTargetSquares.includes(sq);
              const isCapture = captureTargetSquares.includes(sq);
              const isThreatened = !isShrouded && threatenedSet.has(sq);
              const isCheckedKing = !isShrouded && threats.checkedKingSquare === sq;

              const badgeMeta =
                !isShrouded && lastMove?.to === sq && lastMove.classification
                  ? CLASSIFICATION_META[lastMove.classification]
                  : null;

              return (
                <button
                  key={sq}
                  type="button"
                  onClick={() => onSquareClick(sq)}
                  aria-label={`Square ${sq}${visiblePiece ? `, ${describePiece(visiblePiece)}` : isShrouded ? ', shrouded in mist' : ''}${isLegal ? ', legal move' : ''}${isTouchLocked ? ', touch-move locked' : ''}${isGuidedAura ? ', critical key piece' : ''}${isVoiceAmbiguous ? ', ambiguous voice candidate' : ''}${premoveRole ? `, premove ${premoveRole}` : ''}`}
                  data-square={sq}
                  onKeyDown={(e) => {
                    const next = stepSquare(sq, e.key, orientation);
                    if (!next) return;
                    e.preventDefault();
                    document.querySelector<HTMLElement>(`[data-square="${next}"]`)?.focus();
                  }}
                  data-shrouded={isShrouded ? 'true' : undefined}
                  data-touch-locked={isTouchLocked ? 'true' : undefined}
                  data-guided-aura={isGuidedAura ? 'true' : undefined}
                  data-voice-ambiguous={isVoiceAmbiguous ? 'true' : undefined}
                  data-voice-confirm={isVoiceConfirmed ? 'true' : undefined}
                  data-premove={premoveRole}
                  className="relative flex items-center justify-center w-full h-full p-0 border-0 focus-visible:outline-2 focus-visible:outline-[#D4AF37] focus-visible:z-20 cursor-pointer"
                  style={{
                    backgroundColor: isLight ? theme.board2dLight : theme.board2dDark,
                  }}
                >
                  {/* Last move tint */}
                  {isLastMove && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor: lastMove?.classification
                          ? `${CLASSIFICATION_META[lastMove.classification].color}8C`
                          : theme.board2dLastMove,
                      }}
                    />
                  )}

                  {/* Selected square tint */}
                  {isSelected && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundColor: theme.board2dSelected }}
                    />
                  )}

                  {/* Instant Premove crimson-rose translucent tint */}
                  {premoveRole && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor:
                          premoveRole === 'target'
                            ? 'rgba(244, 63, 94, 0.46)'
                            : 'rgba(225, 29, 72, 0.34)',
                        boxShadow:
                          premoveRole === 'target'
                            ? 'inset 0 0 0 2px rgba(253, 164, 175, 0.85)'
                            : 'inset 0 0 0 1.5px rgba(251, 113, 133, 0.68)',
                      }}
                    />
                  )}

                  {/* Touch-Move Ironman golden-iron rune lock ring */}
                  {isTouchLocked && (
                    <svg
                      viewBox="0 0 64 64"
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full pointer-events-none z-10"
                    >
                      <polygon
                        points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20"
                        fill="rgba(212, 175, 55, 0.14)"
                        stroke="#8F7A49"
                        strokeWidth="3.5"
                      />
                      <polygon
                        points="23,9 41,9 55,23 55,41 41,55 23,55 9,41 9,23"
                        fill="none"
                        stroke="#F4D36E"
                        strokeWidth="1.8"
                        strokeDasharray="6 3"
                      />
                    </svg>
                  )}

                  {/* Guided Play Sixth-Sense golden aura on key piece square only */}
                  {isGuidedAura && (
                    <span
                      aria-hidden="true"
                      className="guided-aura-pulse absolute inset-[3px] rounded-full pointer-events-none z-10 border-2 border-[#F7DF84]"
                      style={{
                        backgroundColor: 'rgba(232, 201, 103, 0.24)',
                        boxShadow: 'inset 0 0 12px rgba(247, 223, 132, 0.52), 0 0 10px rgba(212, 175, 55, 0.4)',
                      }}
                    />
                  )}

                  {/* Wizard Voice Command amber candidate highlight ring */}
                  {isVoiceAmbiguous && (
                    <span
                      className="absolute inset-0.5 rounded-lg pointer-events-none z-10 border-2 border-[#F59E0B]"
                      style={{
                        backgroundColor: 'rgba(245, 158, 11, 0.30)',
                        boxShadow: 'inset 0 0 12px rgba(251, 191, 36, 0.55)',
                      }}
                    />
                  )}

                  {/* Wizard Voice Command arcane gold confirmation ring flash */}
                  {isVoiceConfirmed && voiceConfirmSquare && (
                    <svg
                      key={voiceConfirmSquare.nonce}
                      viewBox="0 0 64 64"
                      aria-hidden="true"
                      className="voice-ring-flash absolute inset-0 w-full h-full pointer-events-none z-20"
                    >
                      <polygon
                        points="32,4 56,18 56,46 32,60 8,46 8,18"
                        fill="rgba(245, 215, 110, 0.18)"
                        stroke="#F5D76E"
                        strokeWidth="3"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="22"
                        fill="none"
                        stroke="#FFF3C4"
                        strokeWidth="1.6"
                      />
                    </svg>
                  )}

                  {/* King in Check radial glow */}
                  {isCheckedKing && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(202,52,49,0.85) 0%, rgba(202,52,49,0.22) 72%, transparent 100%)',
                      }}
                    />
                  )}

                  {/* Threat Radar subtle red aura */}
                  {isThreatened && (
                    <span
                      className="absolute inset-1 rounded-md border-2 border-[#CA3431]/85 pointer-events-none"
                      style={{
                        boxShadow: 'inset 0 0 12px rgba(202, 52, 49, 0.45)',
                      }}
                    />
                  )}

                  {/* Endgame Dojo Coach Overlay key square highlight */}
                  {dojoSquareMap.has(sq) && (() => {
                    const guideSq = dojoSquareMap.get(sq)!;
                    const tone = DOJO_TONE_STYLES[guideSq.tone];
                    return (
                      <span
                        data-dojo-highlight={guideSq.tone}
                        className="absolute inset-[3px] rounded-md pointer-events-none z-10 flex items-end justify-start p-0.5"
                        style={{
                          backgroundColor: tone.bg,
                          border: `2px solid ${tone.border}`,
                          boxShadow: `inset 0 0 10px ${tone.bg}`,
                        }}
                      >
                        {guideSq.label && (
                          <span
                            className="text-[8px] sm:text-[9px] font-mono-chess font-bold uppercase tracking-tight leading-none px-1 py-0.5 rounded bg-[#0B0D14]/75"
                            style={{ color: tone.text }}
                          >
                            {guideSq.label}
                          </span>
                        )}
                      </span>
                    );
                  })()}

                  {/* Coordinates on left file & bottom rank */}
                  {fIdx === 0 && (
                    <span
                      className="absolute top-0.5 left-1 text-[10px] font-mono-chess font-semibold leading-none pointer-events-none opacity-80"
                      style={{ color: isLight ? theme.board2dCoordLight : theme.board2dCoordDark }}
                    >
                      {rank}
                    </span>
                  )}
                  {rIdx === 7 && (
                    <span
                      className="absolute bottom-0.5 right-1 text-[10px] font-mono-chess font-semibold leading-none pointer-events-none opacity-80"
                      style={{ color: isLight ? theme.board2dCoordLight : theme.board2dCoordDark }}
                    >
                      {file}
                    </span>
                  )}

                  {/* Captured piece, only visible while the capture animation runs */}
                  {ghostSquare === sq && lastMove?.capturedPiece && !isShrouded && (
                    <span
                      data-captured-ghost
                      aria-hidden="true"
                      className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none opacity-0"
                    >
                      <PieceSvg
                        type={lastMove.capturedPiece}
                        color={lastMove.color === 'w' ? 'b' : 'w'}
                        fill={lastMove.color === 'w' ? theme.piece2dBlackFill : theme.piece2dWhiteFill}
                        stroke={lastMove.color === 'w' ? theme.piece2dBlackStroke : theme.piece2dWhiteStroke}
                      />
                    </span>
                  )}

                  {/* Piece SVG */}
                  {visiblePiece && (
                    <span
                      key={`${visiblePiece.color}${visiblePiece.type}`}
                      data-piece-on={sq}
                      className={`absolute inset-0 flex items-center justify-center pointer-events-none ${
                        lastMove?.to === sq || lastMove?.castleRookTo === sq ? 'z-20' : ''
                      }`}
                    >
                      <PieceSvg
                        type={visiblePiece.type}
                        color={visiblePiece.color}
                        fill={visiblePiece.color === 'w' ? theme.piece2dWhiteFill : theme.piece2dBlackFill}
                        stroke={visiblePiece.color === 'w' ? theme.piece2dWhiteStroke : theme.piece2dBlackStroke}
                      />
                    </span>
                  )}

                  {/* Floor 5 Fog of War Mist Shroud */}
                  {isShrouded && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none z-10"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 45%, rgba(26, 22, 48, 0.88) 0%, rgba(11, 13, 20, 0.92) 72%, rgba(7, 9, 16, 0.95) 100%)',
                      }}
                    />
                  )}

                  {/* Legal Move Indicator */}
                  {isLegal && !isCapture && (
                    <span className="w-[30%] h-[30%] rounded-full bg-[#0B0D14]/35 border border-white/25 pointer-events-none z-15" />
                  )}
                  {isLegal && isCapture && (
                    <span className="absolute inset-1 rounded-full border-[4px] border-[#E58F2A]/85 pointer-events-none z-15" />
                  )}

                  {/* Floating Classification Badge on Destination Square */}
                  {badgeMeta && (
                    <span
                      key={lastMove?.nonce}
                      className="badge-spring-pop absolute -top-1.5 -right-1.5 z-20 flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full font-mono-chess font-bold text-[10px] sm:text-xs shadow-md border-2 border-[#0B0D14] pointer-events-none"
                      style={{
                        animationDelay: lastMove?.isCheckmate ? '1800ms' : undefined,
                        backgroundColor: badgeMeta.bgColor,
                        color: badgeMeta.textColor,
                      }}
                    >
                      {badgeMeta.symbol}
                    </span>
                  )}
                </button>
              );
            }),
          )}

          {/* Trails, dust and impact rings from useBoardMotion2D. React never touches its children. */}
          <div ref={layerRef} aria-hidden="true" className="absolute inset-0 z-10 pointer-events-none" />

          {/* Endgame Dojo "Rule of the Square" Glowing Perimeter Border */}
          {ruleRect && (
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full pointer-events-none z-15"
              data-testid="rule-of-square-2d"
              aria-hidden="true"
            >
              <rect
                x={ruleRect.x + 0.6}
                y={ruleRect.y + 0.6}
                width={Math.max(0, ruleRect.width - 1.2)}
                height={Math.max(0, ruleRect.height - 1.2)}
                rx="1.2"
                fill={
                  ruleRect.kingInside
                    ? 'rgba(229, 143, 42, 0.14)'
                    : 'rgba(27, 173, 166, 0.13)'
                }
                stroke={ruleRect.kingInside ? '#FFA94D' : '#7CEAE4'}
                strokeWidth="1.35"
                strokeDasharray="3.2 1.8"
              />
            </svg>
          )}

          {/* Tactical Motif 2D SVG Spell Overlays (Fork Lightning / Pin-Skewer Laser / Discovered Check Ray) */}
          {tacticalMotif && (() => {
            const origin = squareToGridPercent(tacticalMotif.attackerSquare, orientation);
            const buildLightningPath = (
              from: { x: number; y: number },
              to: { x: number; y: number },
            ) => {
              const dx = to.x - from.x;
              const dy = to.y - from.y;
              const len = Math.hypot(dx, dy) || 1;
              const px = -dy / len;
              const py = dx / len;
              const pts: string[] = [];
              const offsets = [0, 2.2, -2.5, 1.8, -1.6, 0];
              for (let i = 0; i < offsets.length; i++) {
                const u = i / (offsets.length - 1);
                const x = from.x + dx * u + px * offsets[i];
                const y = from.y + dy * u + py * offsets[i];
                pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
              }
              return pts.join(' ');
            };

            if (
              (tacticalMotif.type === 'royal_fork' || tacticalMotif.type === 'fork') &&
              tacticalMotif.targetSquares.length >= 2
            ) {
              const tA = squareToGridPercent(tacticalMotif.targetSquares[0], orientation);
              const tB = squareToGridPercent(tacticalMotif.targetSquares[1], orientation);
              const pathA = buildLightningPath(origin, tA);
              const pathB = buildLightningPath(origin, tB);
              return (
                <svg
                  viewBox="0 0 100 100"
                  className="absolute inset-0 w-full h-full pointer-events-none z-20"
                  data-testid="tactical-motif-2d-svg"
                  aria-hidden="true"
                >
                  <polyline points={pathA} fill="none" stroke="rgba(255, 217, 102, 0.55)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={pathA} fill="none" stroke="#6CF7F0" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={pathB} fill="none" stroke="rgba(255, 217, 102, 0.55)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={pathB} fill="none" stroke="#6CF7F0" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx={tA.x} cy={tA.y} r="5.2" fill="none" stroke="#FFD966" strokeWidth="1.2" opacity="0.9" />
                  <circle cx={tB.x} cy={tB.y} r="5.2" fill="none" stroke="#6CF7F0" strokeWidth="1.2" opacity="0.9" />
                </svg>
              );
            }

            if (
              (tacticalMotif.type === 'absolute_pin' || tacticalMotif.type === 'skewer') &&
              tacticalMotif.targetSquares.length >= 2
            ) {
              const mid = squareToGridPercent(tacticalMotif.targetSquares[0], orientation);
              const rear = squareToGridPercent(tacticalMotif.targetSquares[1], orientation);
              return (
                <svg
                  viewBox="0 0 100 100"
                  className="absolute inset-0 w-full h-full pointer-events-none z-20"
                  data-testid="tactical-motif-2d-svg"
                  aria-hidden="true"
                >
                  <line x1={origin.x} y1={origin.y} x2={rear.x} y2={rear.y} stroke="rgba(230, 41, 56, 0.42)" strokeWidth="3.2" strokeLinecap="round" />
                  <line x1={origin.x} y1={origin.y} x2={rear.x} y2={rear.y} stroke="#FF8A93" strokeWidth="1.1" strokeLinecap="round" />
                  <circle cx={mid.x} cy={mid.y} r="5.1" fill="none" stroke="#FF4757" strokeWidth="1.25" />
                  <circle cx={rear.x} cy={rear.y} r="5.4" fill="none" stroke="#FF4757" strokeWidth="1.25" strokeDasharray="2.4 1.6" />
                </svg>
              );
            }

            if (tacticalMotif.type === 'discovered_check' && tacticalMotif.targetSquares.length >= 1) {
              const king = squareToGridPercent(tacticalMotif.targetSquares[0], orientation);
              const uncovered = tacticalMotif.movedFromSquare
                ? squareToGridPercent(tacticalMotif.movedFromSquare, orientation)
                : null;
              return (
                <svg
                  viewBox="0 0 100 100"
                  className="absolute inset-0 w-full h-full pointer-events-none z-20"
                  data-testid="tactical-motif-2d-svg"
                  aria-hidden="true"
                >
                  <line x1={origin.x} y1={origin.y} x2={king.x} y2={king.y} stroke="rgba(244, 200, 77, 0.48)" strokeWidth="3.6" strokeLinecap="round" />
                  <line x1={origin.x} y1={origin.y} x2={king.x} y2={king.y} stroke="#FFF5D6" strokeWidth="1.2" strokeLinecap="round" />
                  {uncovered && (
                    <circle cx={uncovered.x} cy={uncovered.y} r="4.8" fill="none" stroke="#7CEAE4" strokeWidth="1.2" />
                  )}
                  <circle cx={king.x} cy={king.y} r="5.5" fill="none" stroke="#F4C84D" strokeWidth="1.35" />
                </svg>
              );
            }

            return null;
          })()}

          {/* Engine Best Move Translucent Green Arrow */}
          {arrowCoords && (
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full pointer-events-none z-15"
              aria-hidden="true"
            >
              <defs>
                <marker
                  id="best-move-arrowhead"
                  markerWidth="4.2"
                  markerHeight="4.2"
                  refX="2.4"
                  refY="2.1"
                  orient="auto"
                >
                  <polygon points="0 0, 4.2 2.1, 0 4.2" fill="rgba(150, 188, 75, 0.88)" />
                </marker>
              </defs>
              <line
                x1={arrowCoords.from.x}
                y1={arrowCoords.from.y}
                x2={arrowCoords.to.x}
                y2={arrowCoords.to.y}
                stroke="rgba(150, 188, 75, 0.82)"
                strokeWidth="2.5"
                strokeLinecap="round"
                markerEnd="url(#best-move-arrowhead)"
              />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};
