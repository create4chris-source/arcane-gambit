import React, { useMemo, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { describePiece } from '../chess/describe';
import { ChessPieceSvg } from './ChessPieceSvg';
import { BottomSheet } from './BottomSheet';
import { GOLD_BUTTON, QUIET_BUTTON } from './home/ui';

interface Lesson {
  title: string;
  text: string;
  task: string;
  fen: string;
  piece: Square;
}

/** Kings stand in the corners because the rules need both on the board. */
const LESSONS: Lesson[] = [
  {
    title: 'Pawn',
    text: 'Walks one square forward, or two from its starting square. It captures one square diagonally forward.',
    task: 'Move the pawn, or capture the knight.',
    fen: 'k7/8/8/8/8/3n4/4P3/7K w - - 0 1',
    piece: 'e2',
  },
  {
    title: 'Knight',
    text: 'Jumps in an L shape: two squares one way, then one to the side. It is the only piece that can jump over others.',
    task: 'Jump over the pawns.',
    fen: 'k7/8/8/8/2PPP3/2PNP3/2PPP3/7K w - - 0 1',
    piece: 'd3',
  },
  {
    title: 'Bishop',
    text: 'Slides any distance diagonally, so it always stays on squares of one colour.',
    task: 'Capture the rook.',
    fen: 'k7/8/6r1/8/8/3B4/8/K7 w - - 0 1',
    piece: 'd3',
  },
  {
    title: 'Rook',
    text: 'Slides any distance in a straight line: forward, back or sideways.',
    task: 'Capture the bishop.',
    fen: '7k/8/3b4/8/8/3R4/8/K7 w - - 0 1',
    piece: 'd3',
  },
  {
    title: 'Queen',
    text: 'Moves like a rook and a bishop together. She is your strongest piece, so keep her safe.',
    task: 'See how many squares she reaches.',
    fen: '7k/8/8/8/3Q4/8/8/K7 w - - 0 1',
    piece: 'd4',
  },
  {
    title: 'King',
    text: 'Moves one square in any direction, but never onto a square an enemy piece attacks. Lose him and the game is over.',
    task: 'The rook guards a whole column. Move the king away from it.',
    fen: 'k4r2/8/8/8/4K3/8/8/8 w - - 0 1',
    piece: 'e4',
  },
  {
    title: 'Castling',
    text: 'Once a game, the king moves two squares toward a rook and the rook hops over him. Neither may have moved before, and the king may not pass through an attack.',
    task: 'Move the king two squares, to g1 or c1.',
    fen: '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1',
    piece: 'e1',
  },
  {
    title: 'En passant',
    text: 'If an enemy pawn jumps two squares and lands beside yours, you may capture it as if it had moved one. Only on your very next move.',
    task: 'Black just played d7 to d5. Capture on d6.',
    fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',
    piece: 'e5',
  },
  {
    title: 'Promotion',
    text: 'A pawn that reaches the far side becomes a queen, rook, bishop or knight. Almost always choose the queen.',
    task: 'Move the pawn to the last row.',
    fen: '8/4P3/8/8/k7/8/8/4K3 w - - 0 1',
    piece: 'e7',
  },
  {
    title: 'Check and checkmate',
    text: 'Attacking the king is check, and it must be answered at once: move away, block, or capture the attacker. If nothing helps, it is checkmate and the game is won.',
    task: 'Give checkmate: slide the rook to e8.',
    fen: '6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1',
    piece: 'e1',
  },
];

const SQUARES = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((rank) =>
  ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((file) => `${file}${rank}` as Square),
);

/** The rules, one small board at a time, for someone who has never played. */
export const HowToPlaySheet: React.FC<{
  open: boolean;
  onClose: () => void;
  /** Called from the button on the last board. */
  onPlay: () => void;
  onRead?: () => void;
  playLabel?: string;
}> = ({ open, onClose, onPlay, onRead, playLabel = 'Start playing' }) => {
  const [index, setIndex] = useState(0);
  const [played, setPlayed] = useState<{ fen: string; to: Square; mate: boolean } | null>(null);
  const lesson = LESSONS[index];
  const { chess, targets } = useMemo(() => {
    const board = new Chess(lesson.fen);
    return { chess: board, targets: new Set(board.moves({ square: lesson.piece, verbose: true }).map((m) => m.to)) };
  }, [lesson]);
  const shown = played ? new Chess(played.fen) : chess;

  const go = (next: number) => {
    if (next === LESSONS.length - 1) onRead?.();
    setIndex(next);
    setPlayed(null);
  };
  const move = (to: Square) => {
    const board = new Chess(lesson.fen);
    board.move({ from: lesson.piece, to, promotion: 'q' });
    setPlayed({ fen: board.fen(), to, mate: board.isCheckmate() });
  };
  const isLast = index === LESSONS.length - 1;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      ariaLabel="How the pieces move"
      testId="how-to-play"
      title="How the pieces move"
      subtitle={`${index + 1} of ${LESSONS.length} · ${lesson.title}`}
      footer={
        <div className="grid grid-cols-2 gap-px">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => go(index - 1)}
            className={`${QUIET_BUTTON} min-h-[60px]`}
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => (isLast ? onPlay() : go(index + 1))}
            className={GOLD_BUTTON}
          >
            {isLast ? playLabel : 'Next'}
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        <p className="min-h-[4.2em] text-[18px] text-ivory leading-snug text-pretty">{lesson.text}</p>
        <div className="bleed grid grid-cols-8">
          {SQUARES.map((square, i) => {
            const piece = shown.get(square);
            const canMove = !played && targets.has(square);
            const isDark = (Math.floor(i / 8) + i) % 2 === 1;
            const isActive = square === (played ? played.to : lesson.piece);
            return (
              <button
                key={square}
                type="button"
                disabled={!canMove}
                onClick={() => move(square)}
                data-lesson-square={square}
                aria-label={`${square}, ${piece ? describePiece(piece) : 'empty'}${canMove ? ', can move here' : ''}`}
                className="relative aspect-square flex items-center justify-center text-[clamp(1.2rem,7.5vw,1.9rem)] leading-none"
                style={{ background: isActive ? '#B99A3A' : isDark ? '#363C4E' : '#C9BEA7' }}
              >
                {piece && (
                  <ChessPieceSvg
                    type={piece.type}
                    color={piece.color}
                    fill={piece.color === 'w' ? '#FFFDF6' : '#1B1F2C'}
                    stroke={piece.color === 'w' ? '#12141C' : '#E9DFC6'}
                  />
                )}
                {canMove && (
                  <span
                    aria-hidden="true"
                    className={`absolute rounded-full ${piece ? 'inset-[6%] ring-[3px] ring-[#0E9F6E]' : 'w-[30%] h-[30%] bg-[#0E9F6E]'}`}
                  />
                )}
              </button>
            );
          })}
        </div>
        <div className="min-h-[44px] flex items-center justify-between gap-3">
          <p role="status" className="text-[17px] font-semibold text-ivory leading-snug">
            {played ? (played.mate ? 'Checkmate. That wins the game.' : 'Legal move.') : lesson.task}
          </p>
          {played && (
            <button
              type="button"
              onClick={() => setPlayed(null)}
              className={`${QUIET_BUTTON} shrink-0`}
            >
              Try again
            </button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
};
