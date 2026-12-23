import React, { useState } from 'react';
import type { Color, PieceSymbol, Square } from 'chess.js';
import { Eraser, Hand } from 'lucide-react';
import { describePiece } from '../../chess/describe';
import { EMPTY_BOARD_FEN, readPosition, START_FEN, writePosition } from '../../chess/startPositions';
import type { BoardColorId, ThemeId } from '../../chess/types';
import { getBoardTheme } from '../../services/themes';
import { ChessPieceSvg } from '../ChessPieceSvg';
import { Choice, FIELD_CLASS, QUIET_BUTTON } from './ui';

type Tool = 'move' | 'erase' | string;
const FILES = 'abcdefgh';
const SQUARES = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((rank) => [...FILES].map((file) => `${file}${rank}` as Square));
const ROWS: Tool[][] = [
  ['K', 'Q', 'R', 'B', 'N', 'P', 'move'],
  ['k', 'q', 'r', 'b', 'n', 'p', 'erase'],
];
const toPiece = (char: string): { type: PieceSymbol; color: Color } => ({
  type: char.toLowerCase() as PieceSymbol,
  color: char === char.toLowerCase() ? 'b' : 'w',
});

const TurnLabel: React.FC<{ color: Color }> = ({ color }) => <>{color === 'w' ? 'White to move' : 'Black to move'}</>;
const TURNS = [
  { id: 'w', label: <TurnLabel color="w" /> },
  { id: 'b', label: <TurnLabel color="b" /> },
] as const;

/** The button that finds the problem is far below the board. */
const showProblem = (note: HTMLElement | null) => note?.scrollIntoView({ block: 'center' });

/** Sets up any position by tapping, or from a pasted FEN code. */
export const PositionEditor: React.FC<{
  fen: string;
  onChange: (fen: string) => void;
  problem: string | null;
  theme: ThemeId;
  boardColor: BoardColorId;
}> = ({ fen, onChange, problem, theme, boardColor }) => {
  const [tool, setTool] = useState<Tool>('move');
  const [held, setHeld] = useState<Square | null>(null);
  const look = getBoardTheme(theme, boardColor);
  // Half a pasted code cannot be drawn yet, so the last whole position stays on the board
  const [drawn, setDrawn] = useState(() => readPosition(fen) ?? readPosition(START_FEN)!);
  const read = readPosition(fen);
  if (read && writePosition(read.pieces, read.turn) !== writePosition(drawn.pieces, drawn.turn)) setDrawn(read);
  const { pieces, turn } = read ?? drawn;

  const put = (next: Record<string, string>, nextTurn = turn) => onChange(writePosition(next, nextTurn));
  const tap = (square: Square) => {
    const next = { ...pieces };
    if (tool === 'move') {
      if (held && held !== square && next[held]) {
        next[square] = next[held];
        delete next[held];
        put(next);
        setHeld(null);
      } else {
        setHeld(held === square || !next[square] ? null : square);
      }
      return;
    }
    if (tool === 'erase' || next[square] === tool) delete next[square];
    else {
      if (tool.toLowerCase() === 'k') for (const key of Object.keys(next)) if (next[key] === tool) delete next[key];
      next[square] = tool;
    }
    put(next);
  };
  const drawing = (char: string, className: string) => {
    const { type, color } = toPiece(char);
    return (
      <ChessPieceSvg
        type={type}
        color={color}
        fill={color === 'w' ? look.piece2dWhiteFill : look.piece2dBlackFill}
        stroke={color === 'w' ? look.piece2dWhiteStroke : look.piece2dBlackStroke}
        className={className}
      />
    );
  };
  const name = (char: string) => describePiece(toPiece(char));

  return (
    <div className="mt-3 mx-auto w-full max-w-[440px] short:max-w-none short:flex short:items-start short:gap-4" data-testid="position-editor">
      <div
        role="group"
        aria-label="Your position"
        className="grid grid-cols-8 aspect-square w-full short:w-[236px] short:shrink-0 short:sticky short:top-1 rounded-xl overflow-hidden"
        style={{ background: `repeating-conic-gradient(${look.board2dDark} 0 25%, ${look.board2dLight} 0 50%) 0 0 / 25% 25%` }}
      >
        {SQUARES.map((square) => (
          <button
            key={square}
            type="button"
            onClick={() => tap(square)}
            aria-label={`${square}, ${pieces[square] ? name(pieces[square]) : 'empty'}`}
            aria-pressed={held === square}
            data-testid={`edit-${square}`}
            className={`min-w-0 min-h-0 flex items-center justify-center cursor-pointer touch-manipulation ${held === square ? 'bg-[#D4AF37]/60' : ''}`}
          >
            {pieces[square] && drawing(pieces[square], 'w-full h-full pointer-events-none')}
          </button>
        ))}
      </div>

      <div className="mt-3 short:mt-0 short:flex-1 min-w-0 space-y-3">
        <div role="group" aria-label="Pieces" className="space-y-1">
          {ROWS.map((row) => (
            <div key={row[0]} className="grid grid-cols-7 gap-1">
              {row.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-label={item === 'move' ? 'Move pieces' : item === 'erase' ? 'Remove pieces' : name(item)}
                  aria-pressed={tool === item}
                  data-testid={`tool-${item}`}
                  onClick={() => {
                    setTool(item);
                    setHeld(null);
                  }}
                  className={`ui-press h-[46px] rounded-lg flex items-center justify-center cursor-pointer ${
                    tool === item ? 'ring-2 ring-[#D4AF37] bg-[#5E6A85]' : 'bg-[#3B455E] hover:bg-[#4A5571]'
                  }`}
                >
                  {item === 'move' ? (
                    <Hand className="w-5 h-5 text-[#F4EFE6]" aria-hidden="true" />
                  ) : item === 'erase' ? (
                    <Eraser className="w-5 h-5 text-[#F4EFE6]" aria-hidden="true" />
                  ) : (
                    drawing(item, 'w-9 h-9 pointer-events-none')
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>
        <p className="text-[13px] leading-snug text-[#9AA3B5]">
          {tool === 'move'
            ? 'Tap a piece, then its new square. To add one, pick it here first.'
            : tool === 'erase'
              ? 'Tap a piece on the board to remove it.'
              : 'Tap the squares where it should stand. Tap again to remove it.'}
        </p>

        {problem && (
          <p role="alert" ref={showProblem} data-testid="position-problem" className="text-[14px] text-[#FCA5A5]">
            {problem}
          </p>
        )}

        <Choice label="Who moves first" value={turn} options={TURNS} onChange={(next) => put(pieces, next)} testId="edit-turn" />
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => onChange(START_FEN)} className={QUIET_BUTTON} data-testid="edit-reset">
            Starting position
          </button>
          <button type="button" onClick={() => onChange(EMPTY_BOARD_FEN)} className={QUIET_BUTTON} data-testid="edit-clear">
            Empty board
          </button>
        </div>
        <label className="block">
          <span className="block mb-1.5 text-[13px] font-medium text-[#C8CFDC]">Or paste a FEN code</span>
          <input
            type="text"
            value={fen}
            onChange={(e) => onChange(e.target.value)}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            data-testid="fen-input"
            className={FIELD_CLASS}
          />
        </label>
      </div>
    </div>
  );
};
