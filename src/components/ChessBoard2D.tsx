import React from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import {
  CLASSIFICATION_META,
  type MoveClassification,
  type ThemeId,
  type ThreatInfo,
} from '../chess/types';
import { THEMES } from '../services/themes';
import type { LastMoveVisual } from './ChessScene3D';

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
  selectedSquare: Square | null;
  legalTargetSquares: Square[];
  captureTargetSquares: Square[];
  lastMove: LastMoveVisual | null;
  threatRadarEnabled: boolean;
  threats: ThreatInfo;
  bestMoveArrow: { from: Square; to: Square } | null;
  onSquareClick: (sq: Square) => void;
}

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
  selectedSquare,
  legalTargetSquares,
  captureTargetSquares,
  lastMove,
  threatRadarEnabled,
  threats,
  bestMoveArrow,
  onSquareClick,
}) => {
  const theme = THEMES[themeId];
  const chess = new Chess(fen);
  const board = chess.board();

  const displayRanks = orientation === 'w' ? RANKS : [...RANKS].reverse();
  const displayFiles = orientation === 'w' ? FILES : [...FILES].reverse();

  const threatenedSet = new Set<Square>(
    threatRadarEnabled
      ? [...threats.hangingSquares, ...threats.attackedValuableSquares]
      : [],
  );

  const arrowCoords = bestMoveArrow
    ? {
        from: squareToGridPercent(bestMoveArrow.from, orientation),
        to: squareToGridPercent(bestMoveArrow.to, orientation),
      }
    : null;

  return (
    <div className="w-full h-full flex items-center justify-center p-1 sm:p-3 select-none">
      <div
        className="relative aspect-square w-full max-w-[min(100%,calc(100vh-205px))] rounded-xl p-1.5 sm:p-2 shadow-2xl border border-white/10"
        style={{ backgroundColor: theme.board2dFrame }}
        data-testid="chess-2d-board"
      >
        <div className="relative w-full h-full grid grid-cols-8 grid-rows-8 rounded-lg overflow-hidden">
          {displayRanks.map((rank, rIdx) =>
            displayFiles.map((file, fIdx) => {
              const sq = (file + rank) as Square;
              const boardRow = 8 - parseInt(rank, 10);
              const boardCol = file.charCodeAt(0) - 97;
              const piece = board[boardRow][boardCol];

              const isLight = (boardRow + boardCol) % 2 === 0;
              const isSelected = selectedSquare === sq;
              const isLastMove = lastMove?.from === sq || lastMove?.to === sq;
              const isLegal = legalTargetSquares.includes(sq);
              const isCapture = captureTargetSquares.includes(sq);
              const isThreatened = threatenedSet.has(sq);
              const isCheckedKing = threats.checkedKingSquare === sq;

              const badgeMeta =
                lastMove?.to === sq && lastMove.classification
                  ? CLASSIFICATION_META[lastMove.classification]
                  : null;

              return (
                <button
                  key={sq}
                  type="button"
                  onClick={() => onSquareClick(sq)}
                  aria-label={`Square ${sq}${piece ? `, ${piece.color === 'w' ? 'White' : 'Black'} ${piece.type}` : ''}${isLegal ? ', legal move' : ''}`}
                  data-square={sq}
                  className="relative flex items-center justify-center w-full h-full p-0 border-0 focus-visible:outline-2 focus-visible:outline-[#D4AF37] focus-visible:z-20 cursor-pointer"
                  style={{
                    backgroundColor: isLight ? theme.board2dLight : theme.board2dDark,
                  }}
                >
                  {/* Last move tint */}
                  {isLastMove && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundColor: theme.board2dLastMove }}
                    />
                  )}

                  {/* Selected square tint */}
                  {isSelected && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundColor: theme.board2dSelected }}
                    />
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

                  {/* Piece SVG */}
                  {piece && (
                    <PieceSvg
                      type={piece.type}
                      color={piece.color}
                      fill={piece.color === 'w' ? theme.piece2dWhiteFill : theme.piece2dBlackFill}
                      stroke={piece.color === 'w' ? theme.piece2dWhiteStroke : theme.piece2dBlackStroke}
                    />
                  )}

                  {/* Legal Move Indicator */}
                  {isLegal && !isCapture && (
                    <span className="w-[30%] h-[30%] rounded-full bg-[#0B0D14]/35 border border-white/25 pointer-events-none z-10" />
                  )}
                  {isLegal && isCapture && (
                    <span className="absolute inset-1 rounded-full border-[4px] border-[#E58F2A]/85 pointer-events-none z-10" />
                  )}

                  {/* Floating Classification Badge on Destination Square */}
                  {badgeMeta && (
                    <span
                      key={lastMove?.nonce}
                      className="absolute top-0 right-0 translate-x-1/4 -translate-y-1/4 z-20 flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full font-mono-chess font-bold text-[10px] sm:text-xs shadow-md border-2 border-[#0B0D14] pointer-events-none"
                      style={{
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
