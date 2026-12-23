import React, { useRef } from 'react';
import { Chess, type Color, type Square } from 'chess.js';
import { describePiece, stepSquare } from '../chess/describe';
import {
  CLASSIFICATION_META,
  type BoardColorId,
  type DojoCoachGuide,
  type DojoOverlaySquare,
  type TacticalMotif,
  type ThemeId,
  type ThreatInfo,
} from '../chess/types';
import { placeSquareLabels, type LabelSide } from '../chess/squareLabels';
import { getBoardTheme } from '../services/themes';
import { boardBackground, classicColor } from '../services/boardArt';
import { BoardPiece, useClassicBoard } from './Art';
import { GradeMark } from './GradeMark';
import type { LastMoveVisual } from '../chess/types';
import { useBoardDrag2D } from '../hooks/useBoardDrag2D';
import { useBoardMotion2D } from '../hooks/useBoardMotion2D';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

interface ChessBoard2DProps {
  fen: string;
  orientation: Color;
  themeId: ThemeId;
  boardColor?: BoardColorId;
  /** The side whose pieces can be dragged, or null for tapping only. */
  dragColor?: Color | null;
  fogOfWarEnabled?: boolean;
  fogViewerColor?: Color;
  visibleSquares?: Set<Square> | null;
  /** Turns the far side's pieces towards the player sitting there. */
  facePlayers?: boolean;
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
  /** Ends the checkmate finale and shows the plain final position. */
  still?: boolean;
  /** A new game: the pieces are set down one after another. */
  dealt?: boolean;
  onSquareClick: (sq: Square) => void;
}

const DOJO_TONE_STYLES: Record<
  DojoOverlaySquare['tone'],
  { bg: string; border: string; text: string }
> = {
  gold: {
    bg: 'rgba(232, 201, 103, 0.28)',
    border: 'rgba(244, 217, 124, 0.85)',
    text: '#FEE277',
  },
  cyan: {
    bg: 'rgba(76, 234, 217, 0.25)',
    border: 'rgba(124, 234, 228, 0.82)',
    text: '#7CFBF2',
  },
  emerald: {
    bg: 'rgba(82, 214, 138, 0.25)',
    border: 'rgba(126, 238, 168, 0.82)',
    text: '#8CFBB9',
  },
  amber: {
    bg: 'rgba(229, 143, 42, 0.28)',
    border: 'rgba(245, 169, 76, 0.88)',
    text: '#FFD19A',
  },
};

/**
 * The outline of an arrow between two square centres. It starts beside the piece that moves, and stops at the near side
 * of a square that has a piece to take, so its head is never hidden under that piece.
 */
function arrowOutline(from: { x: number; y: number }, to: { x: number; y: number }, isTaken: boolean): string {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  const tip = length + (isTaken ? -3.6 : 1.8);
  const start = Math.min(4, tip - 6.5);
  const neck = tip - 4.6;
  const at = (along: number, side: number) =>
    `${(from.x + ux * along - uy * side).toFixed(2)},${(from.y + uy * along + ux * side).toFixed(2)}`;
  return [at(start, 1.15), at(neck, 1.15), at(neck, 3), at(tip, 0), at(neck, -3), at(neck, -1.15), at(start, -1.15)].join(' ');
}

/** The word leans on the square it belongs to. */
const LABEL_PLACE: Record<LabelSide, string> = {
  inside: 'items-center justify-center',
  below: 'items-start justify-center',
  above: 'items-end justify-center',
  right: 'items-center justify-start',
  left: 'items-center justify-end',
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
  boardColor = 'theme',
  dragColor = null,
  fogOfWarEnabled = false,
  fogViewerColor = 'w',
  visibleSquares = null,
  facePlayers = false,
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
  still = false,
  dealt = false,
  onSquareClick,
}) => {
  const classic = useClassicBoard();
  const theme = getBoardTheme(themeId, classic ? classicColor(boardColor) : boardColor);
  const chess = new Chess(fen);
  const board = chess.board();
  const boardRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const drag = useBoardDrag2D(boardRef, orientation, selectedSquare, onSquareClick);
  useBoardMotion2D(
    boardRef,
    layerRef,
    fen,
    lastMove,
    orientation,
    (sq) => Boolean(fogOfWarEnabled && visibleSquares && !visibleSquares.has(sq)),
    drag.lastDrop,
    still,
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

  const arrow = bestMoveArrow
    ? arrowOutline(
        squareToGridPercent(bestMoveArrow.from, orientation),
        squareToGridPercent(bestMoveArrow.to, orientation),
        Boolean(board[8 - Number(bestMoveArrow.to[1])][bestMoveArrow.to.charCodeAt(0) - 97]),
      )
    : null;

  return (
    <div className="w-full h-full flex items-center justify-center select-none [container-type:size]">
      <div
        className={`relative aspect-square w-[calc(min(100cqw,100cqh)-var(--board-rim,16px))] shrink-0 board-frame ${classic ? 'is-classic' : ''}`}
        data-testid="chess-2d-board"
      >
        <div
          ref={boardRef}
          className="relative w-full h-full grid grid-cols-8 grid-rows-8 rounded-[3px] [overflow:clip] [overflow-clip-margin:9px]"
          style={{ touchAction: dragColor ? 'none' : undefined, ...boardBackground(themeId, boardColor, classic) }}
        >
          {/* The arrow and the fork, pin and check lines are painted on the board, so every piece stands on top of them */}
          {arrow && (
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none z-[1]" data-testid="move-arrow" aria-hidden="true">
              <polygon points={arrow} fill="#A6E22E" stroke="#0A1A06" strokeWidth="0.55" strokeLinejoin="round" opacity="0.92" />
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
                  className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
                  data-testid="tactical-motif-2d-svg"
                  aria-hidden="true"
                >
                  <polyline points={pathA} fill="none" stroke="rgba(255, 217, 102, 0.55)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={pathA} fill="none" stroke="#19FDF5" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={pathB} fill="none" stroke="rgba(255, 217, 102, 0.55)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points={pathB} fill="none" stroke="#19FDF5" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx={tA.x} cy={tA.y} r="5.2" fill="none" stroke="#FFD966" strokeWidth="1.2" opacity="0.9" />
                  <circle cx={tB.x} cy={tB.y} r="5.2" fill="none" stroke="#19FDF5" strokeWidth="1.2" opacity="0.9" />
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
                  className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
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
                  className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
                  data-testid="tactical-motif-2d-svg"
                  aria-hidden="true"
                >
                  <line x1={origin.x} y1={origin.y} x2={king.x} y2={king.y} stroke="rgba(244, 200, 77, 0.48)" strokeWidth="3.6" strokeLinecap="round" />
                  <line x1={origin.x} y1={origin.y} x2={king.x} y2={king.y} stroke="#FFF5D6" strokeWidth="1.2" strokeLinecap="round" />
                  {uncovered && (
                    <circle cx={uncovered.x} cy={uncovered.y} r="4.8" fill="none" stroke="#47F0E9" strokeWidth="1.2" />
                  )}
                  <circle cx={king.x} cy={king.y} r="5.5" fill="none" stroke="#FBC60F" strokeWidth="1.35" />
                </svg>
              );
            }

            return null;
          })()}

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
                  onClick={() => {
                    if (!drag.swallowClick()) onSquareClick(sq);
                  }}
                  onPointerDown={
                    visiblePiece && visiblePiece.color === dragColor ? (e) => drag.start(e, sq) : undefined
                  }
                  aria-label={`${sq}, ${visiblePiece ? describePiece(visiblePiece) : isShrouded ? 'hidden in the fog' : 'empty'}${isLegal ? ', can move here' : ''}${isTouchLocked ? ', touch-move locked' : ''}${isGuidedAura ? ', critical key piece' : ''}${isVoiceAmbiguous ? ', ambiguous voice candidate' : ''}${premoveRole ? `, premove ${premoveRole}` : ''}`}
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
                  className="relative flex items-center justify-center w-full h-full p-0 border-0 focus-visible:outline-2 focus-visible:outline-gold focus-visible:z-20 cursor-pointer"
                >
                  {/* Last move tint */}
                  {isLastMove && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor: lastMove?.classification
                          ? `${CLASSIFICATION_META[lastMove.classification].color}8C`
                          : classic ? 'rgba(255, 238, 60, 0.5)' : theme.board2dLastMove,
                      }}
                    />
                  )}

                  {/* Selected square tint */}
                  {isSelected && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundColor: classic ? 'rgba(255, 238, 60, 0.5)' : theme.board2dSelected }}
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
                        stroke="#957933"
                        strokeWidth="3.5"
                      />
                      <polygon
                        points="23,9 41,9 55,23 55,41 41,55 23,55 9,41 9,23"
                        fill="none"
                        stroke="#FED134"
                        strokeWidth="1.8"
                        strokeDasharray="6 3"
                      />
                    </svg>
                  )}

                  {/* Guided Play Sixth-Sense golden aura on key piece square only */}
                  {isGuidedAura && (
                    <span
                      aria-hidden="true"
                      className="guided-aura-pulse absolute inset-0 pointer-events-none z-10 border-4 border-gold-hi"
                    />
                  )}

                  {/* Wizard Voice Command amber candidate highlight ring */}
                  {isVoiceAmbiguous && (
                    <span
                      className="absolute inset-0 pointer-events-none z-10 border-4 border-[#F59E0B]"
                      style={{
                        backgroundColor: 'rgba(245, 158, 11, 0.30)',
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
                        stroke="#FED530"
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

                  {/* King in check */}
                  {isCheckedKing && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundColor: 'rgba(202, 52, 49, 0.82)' }}
                    />
                  )}

                  {/* Threat Radar subtle red aura */}
                  {isThreatened && (
                    <span
                      className="absolute inset-[3px] rounded-lg border-[3px] border-[#ff5b5b] shadow-[0_0_0_1px_rgba(6,12,34,0.5)] pointer-events-none"
                    />
                  )}

                  {/* A square the lesson marks. It lies under the piece; its word is placed further down. */}
                  {dojoSquareMap.has(sq) && (() => {
                    const mark = dojoSquareMap.get(sq)!;
                    const tone = DOJO_TONE_STYLES[mark.tone];
                    return (
                      <span
                        data-dojo-highlight={mark.tone}
                        className="absolute inset-0 pointer-events-none"
                        style={{ backgroundColor: tone.bg, border: `3px solid ${tone.border}` }}
                      />
                    );
                  })()}

                  {/* Coordinates on left file & bottom rank */}
                  {fIdx === 0 && (
                    <span
                      className="absolute top-0.5 left-1 text-[12px] sm:text-[14px] font-bold leading-none pointer-events-none"
                      style={{ color: isLight ? theme.board2dCoordLight : theme.board2dCoordDark }}
                    >
                      {rank}
                    </span>
                  )}
                  {rIdx === 7 && (
                    <span
                      className="absolute bottom-0.5 right-1 text-[12px] sm:text-[14px] font-bold leading-none pointer-events-none"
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
                      {/* The far player's pieces are turned when the phone lies between two people */}
                      <span className={`on-board ${facePlayers && lastMove.color === orientation ? 'is-turned' : ''}`}>
                        <BoardPiece type={lastMove.capturedPiece} color={lastMove.color === 'w' ? 'b' : 'w'} />
                      </span>
                    </span>
                  )}

                  {/* Piece SVG */}
                  {visiblePiece && (
                    <span
                      key={`${visiblePiece.color}${visiblePiece.type}`}
                      data-piece-on={sq}
                      className={`absolute inset-0 flex items-center justify-center pointer-events-none ${
                        isSelected || lastMove?.to === sq || lastMove?.castleRookTo === sq ? 'z-20' : 'z-[2]'
                      }`}
                    >
                      <span
                        style={dealt ? ({ '--deal': `${Math.round(Math.abs(sq.charCodeAt(0) - 100.5) * 38 + (visiblePiece.type === 'p' ? 0 : 130))}ms` } as React.CSSProperties) : undefined}
                        className={`on-board ${dealt ? 'is-dealt' : ''} ${isSelected ? 'is-up' : ''} ${facePlayers && visiblePiece.color !== orientation ? 'is-turned' : ''}`}
                      >
                        <BoardPiece type={visiblePiece.type} color={visiblePiece.color} />
                      </span>
                    </span>
                  )}

                  {/* Floor 5 Fog of War Mist Shroud */}
                  {isShrouded && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none z-10"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 45%, rgba(24, 38, 84, 0.9) 0%, rgba(9, 16, 40, 0.94) 72%, rgba(5, 9, 24, 0.96) 100%)',
                      }}
                    />
                  )}

                  {/* Legal Move Indicator */}
                  {isLegal && !isCapture && (
                    <span className="legal-dot pointer-events-none z-15" />
                  )}
                  {isLegal && isCapture && (
                    <span className="legal-ring absolute inset-[3px] pointer-events-none z-15" />
                  )}

                  {/* The grade, on the shoulder of the piece that moved */}
                  {badgeMeta && (
                    <GradeMark
                      key={`${lastMove?.nonce}${badgeMeta.id}`}
                      of={badgeMeta.id}
                      className={`badge-spring-pop grade-on-piece z-20 pointer-events-none ${fIdx === 7 ? 'is-edge' : ''} ${rIdx === 0 ? 'is-top' : ''}`}
                      style={{ animationDelay: lastMove?.isCheckmate ? '1800ms' : undefined }}
                    />
                  )}
                </button>
              );
            }),
          )}

          {/* The lesson's words for the squares it marks, always clear of the pieces */}
          {placeSquareLabels([...dojoSquareMap.values()], (sq) => Boolean(board[8 - Number(sq[1])][sq.charCodeAt(0) - 97]), orientation).map(
            ({ square, label, side, tone, col, row }) => (
              <span
                key={square}
                data-square-label={square}
                className={`absolute z-10 w-[12.5%] h-[12.5%] flex pointer-events-none ${LABEL_PLACE[side]}`}
                style={{ left: `${col * 12.5}%`, top: `${row * 12.5}%` }}
              >
                <span
                  className="px-[3px] py-0.5 rounded-[3px] bg-void text-[12px] sm:text-[13px] font-bold leading-none whitespace-nowrap"
                  style={{ color: DOJO_TONE_STYLES[tone].text }}
                >
                  {label}
                </span>
              </span>
            ),
          )}

          {/* Trails, dust and impact rings from useBoardMotion2D. React never touches its children. */}
          <div ref={layerRef} aria-hidden="true" className="absolute inset-0 z-10 pointer-events-none" />

          {/* The "rule of the square" outline */}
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
                stroke={ruleRect.kingInside ? '#FFA94D' : '#47F0E9'}
                strokeWidth="1.35"
                strokeDasharray="3.2 1.8"
              />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};
