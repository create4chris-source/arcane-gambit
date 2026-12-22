import { useLayoutEffect, useRef, type RefObject } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import { CLASSIFICATION_META, type LastMoveVisual, type MoveClassification } from '../chess/types';

/**
 * Movement and impact effects for the 2D board. Pieces are already rendered on their final square,
 * so each one is animated from where it came from using the Web Animations API (transform and
 * opacity only). Each piece type travels the way it does on the 3D board.
 */

const MATE_SLIDE_MS = 1700;
const DURATION: Record<PieceSymbol, number> = { p: 230, n: 430, b: 420, r: 400, q: 520, k: 460 };
const TRAIL: Partial<Record<PieceSymbol, string>> = {
  b: 'rgba(76, 234, 217, 0.85)',
  r: 'rgba(224, 138, 60, 0.8)',
  q: 'rgba(240, 192, 74, 0.95)',
};

const square = (sq: Square, orientation: Color) => {
  const file = sq.charCodeAt(0) - 97;
  const rank = Number(sq[1]) - 1;
  return orientation === 'w' ? { col: file, row: 7 - rank } : { col: 7 - file, row: rank };
};

/** Adds a short-lived decoration to the board and removes it when its animation ends. */
function spawn(
  layer: HTMLElement,
  css: Partial<CSSStyleDeclaration>,
  frames: Keyframe[],
  options: KeyframeAnimationOptions,
) {
  const el = document.createElement('span');
  Object.assign(el.style, { position: 'absolute', pointerEvents: 'none' }, css);
  layer.appendChild(el);
  const animation = el.animate(frames, { fill: 'both', ...options });
  animation.onfinish = () => el.remove();
  animation.oncancel = () => el.remove();
}

const centre = (sq: Square, orientation: Color) => {
  const { col, row } = square(sq, orientation);
  return { left: `${col * 12.5 + 6.25}%`, top: `${row * 12.5 + 6.25}%` };
};

function ring(layer: HTMLElement, sq: Square, o: Color, color: string, scale: number, ms: number, delay = 0) {
  spawn(
    layer,
    {
      ...centre(sq, o),
      width: '12.5%',
      height: '12.5%',
      borderRadius: '50%',
      border: `3px solid ${color}`,
      boxShadow: `0 0 14px ${color}`,
    },
    [
      { transform: 'translate(-50%,-50%) scale(0.4)', opacity: 1 },
      { transform: `translate(-50%,-50%) scale(${scale})`, opacity: 0 },
    ],
    { duration: ms, delay, easing: 'cubic-bezier(0.16,1,0.3,1)' },
  );
}

function shards(
  layer: HTMLElement,
  sq: Square,
  o: Color,
  colors: string[],
  count: number,
  spread: number,
  ms: number,
  delay = 0,
) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const reach = spread * (0.55 + Math.random() * 0.6);
    const size = 4 + Math.random() * 5;
    spawn(
      layer,
      {
        ...centre(sq, o),
        width: `${size}px`,
        height: `${size}px`,
        background: colors[i % colors.length],
        borderRadius: '1px',
      },
      [
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(angle) * reach}px), calc(-50% + ${
            Math.sin(angle) * reach + 14
          }px)) rotate(${Math.random() * 540 - 270}deg) scale(0.2)`,
          opacity: 0,
        },
      ],
      { duration: ms, delay, easing: 'cubic-bezier(0.12,0.8,0.3,1)' },
    );
  }
}

/** Keyframes for a piece arriving from (dx, dy), measured in squares. */
function travelFrames(piece: PieceSymbol, dx: number, dy: number): Keyframe[] {
  const at = (u: number, lift = 0, extra = '') =>
    `translate(${dx * (1 - u) * 100}%, ${(dy * (1 - u) - lift) * 100}%) ${extra}`;
  const lean = Math.sign(dx || dy) * -1;
  switch (piece) {
    case 'n': // crouch, leap, land heavily
      return [
        { transform: at(0, 0, 'scale(1.06, 0.88)'), offset: 0 },
        { transform: at(0.1, 0.12, 'scale(0.98, 1.08)'), offset: 0.15 },
        { transform: at(0.55, 0.62, `scale(1.32) rotate(${lean * -10}deg)`), offset: 0.55 },
        { transform: at(1, 0, 'scale(1.12, 0.82)'), offset: 0.86 },
        { transform: at(1), offset: 1 },
      ];
    case 'b': // smooth leaning glide
      return [
        { transform: at(0), easing: 'cubic-bezier(0.65,0,0.35,1)' },
        { transform: at(0.5, 0.06, `scale(1.1) rotate(${lean * 14}deg)`), easing: 'cubic-bezier(0.33,1,0.68,1)' },
        { transform: at(1) },
      ];
    case 'r': // slow start, dead stop
      return [
        { transform: at(0), offset: 0, easing: 'cubic-bezier(0.7,0,0.9,0.5)' },
        { transform: at(1, 0, 'scale(1.08, 0.9)'), offset: 0.84 },
        { transform: at(1, 0, 'scale(0.97, 1.05)'), offset: 0.92 },
        { transform: at(1), offset: 1 },
      ];
    case 'q': // rises, sweeps, settles
      return [
        { transform: at(0), offset: 0, easing: 'cubic-bezier(0.45,0,0.55,1)' },
        { transform: at(0.5, 0.2, 'scale(1.34)'), offset: 0.5, easing: 'cubic-bezier(0.45,0,0.55,1)' },
        { transform: at(1), offset: 1 },
      ];
    case 'k': // two measured steps
      return [
        { transform: at(0), offset: 0 },
        { transform: at(0.25, 0.08, 'rotate(-7deg)'), offset: 0.25 },
        { transform: at(0.5), offset: 0.5 },
        { transform: at(0.75, 0.08, 'rotate(7deg)'), offset: 0.75 },
        { transform: at(1), offset: 1 },
      ];
    default: // pawn: brisk step
      return [
        { transform: at(0), easing: 'cubic-bezier(0.3,0.9,0.4,1)' },
        { transform: at(1) },
      ];
  }
}

function landing(layer: HTMLElement, piece: PieceSymbol, to: Square, o: Color, delay: number) {
  if (piece === 'n') {
    ring(layer, to, o, 'rgba(201,178,122,0.9)', 1.5, 340, delay);
    shards(layer, to, o, ['#C9B99A', '#A08D6B'], 8, 34, 380, delay);
  } else if (piece === 'b') {
    ring(layer, to, o, 'rgba(76,234,217,0.9)', 1.35, 420, delay);
  } else if (piece === 'r') {
    ring(layer, to, o, 'rgba(224,138,60,0.85)', 1.4, 300, delay);
    shards(layer, to, o, ['#A58F74', '#E08A3C'], 10, 38, 400, delay);
  } else if (piece === 'q') {
    ring(layer, to, o, 'rgba(246,211,101,0.95)', 2, 520, delay);
    shards(layer, to, o, ['#F6D365', '#B58CFF'], 14, 52, 620, delay);
  } else if (piece === 'k') {
    ring(layer, to, o, 'rgba(212,175,55,0.85)', 1.3, 420, delay);
  }
}

function gradeEffect(layer: HTMLElement, board: HTMLElement, grade: MoveClassification, sq: Square, o: Color) {
  const color = CLASSIFICATION_META[grade].color;
  switch (grade) {
    case 'brilliant':
      ring(layer, sq, o, '#38E8DA', 4.4, 900);
      ring(layer, sq, o, '#F6D365', 3, 800, 130);
      shards(layer, sq, o, ['#38E8DA', '#F6D365', '#E6FFFC'], 26, 110, 1000);
      break;
    case 'great':
      ring(layer, sq, o, '#8CC4F2', 3, 700);
      shards(layer, sq, o, ['#8CC4F2', '#FFFFFF'], 14, 70, 780);
      break;
    case 'best':
      ring(layer, sq, o, color, 2.2, 560);
      shards(layer, sq, o, ['#B6DC6A', '#E4F7B8'], 9, 48, 620);
      break;
    case 'excellent':
      ring(layer, sq, o, color, 1.8, 480);
      break;
    case 'good':
      ring(layer, sq, o, color, 1.4, 420);
      break;
    case 'inaccuracy':
      ring(layer, sq, o, '#F0C15C', 1.5, 480);
      break;
    case 'mistake':
      ring(layer, sq, o, '#E58F2A', 2, 500);
      shake(board, 3);
      break;
    case 'blunder':
      ring(layer, sq, o, '#E0322E', 3.2, 640);
      shards(layer, sq, o, ['#CA3431', '#5A0F0E'], 18, 84, 720);
      shake(board, 7);
      break;
  }
}

function shake(board: HTMLElement, px: number) {
  board.animate(
    [0, 1, -1, 0.7, -0.5, 0].map((n) => ({ transform: `translateX(${n * px}px)` })),
    { duration: 340, easing: 'ease-out' },
  );
}

export function useBoardMotion2D(
  boardRef: RefObject<HTMLDivElement | null>,
  layerRef: RefObject<HTMLDivElement | null>,
  fen: string,
  lastMove: LastMoveVisual | null,
  orientation: Color,
  hiddenSquares: (sq: Square) => boolean,
) {
  const previousFen = useRef(fen);
  const landsAt = useRef(0);
  const running = useRef<Animation[]>([]);
  const gradeTimer = useRef(0);

  useLayoutEffect(() => {
    const board = boardRef.current;
    const layer = layerRef.current;
    const before = previousFen.current;
    previousFen.current = fen;
    if (!board || !layer || before === fen) return;

    // Whatever was still playing belongs to the previous position
    running.current.forEach((a) => a.cancel());
    running.current = [];
    window.clearTimeout(gradeTimer.current);
    landsAt.current = 0;

    if (!lastMove?.piece || hiddenSquares(lastMove.from) || hiddenSquares(lastMove.to)) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    // Only animate real forward moves, not undo, resume or position setup
    const mover = new Chess(before).get(lastMove.from);
    if (!mover || mover.type !== lastMove.piece || mover.color !== lastMove.color) return;

    const { from, to, piece } = lastMove;
    const pieceEl = (sq: Square) => board.querySelector<HTMLElement>(`[data-piece-on="${sq}"]`);
    const run = (el: HTMLElement | null, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      if (el) running.current.push(el.animate(frames, options));
    };
    const offset = (a: Square, b: Square) => {
      const p = square(a, orientation);
      const q = square(b, orientation);
      return { dx: p.col - q.col, dy: p.row - q.row };
    };

    const { dx, dy } = offset(from, to);
    const distance = Math.hypot(dx, dy);
    const mate = Boolean(lastMove.isCheckmate);
    const duration = mate
      ? MATE_SLIDE_MS
      : DURATION[piece] * (piece === 'n' ? 1 : 0.84 + Math.min(7, distance) * 0.05);
    const impact = duration * (piece === 'n' ? 0.84 : piece === 'r' ? 0.84 : 0.88);
    landsAt.current = performance.now() + duration;

    run(pieceEl(to), travelFrames(piece, dx, dy), { duration, easing: 'linear' });

    const trail = TRAIL[piece];
    if (trail) {
      const start = square(from, orientation);
      const length = distance * 12.5;
      spawn(
        layer,
        {
          left: `${start.col * 12.5 + 6.25}%`,
          top: `${start.row * 12.5 + 6.25}%`,
          width: `${length}%`,
          height: piece === 'r' ? '5%' : piece === 'q' ? '3.6%' : '2.4%',
          borderRadius: '99px',
          transformOrigin: '0 50%',
          background: `linear-gradient(90deg, transparent, ${trail})`,
          boxShadow: piece === 'q' ? '0 0 16px rgba(181,140,255,0.8)' : 'none',
        },
        ['0', '1', '1'].map((scale, i) => ({
          transform: `translateY(-50%) rotate(${Math.atan2(-dy, -dx)}rad) scaleX(${scale})`,
          opacity: i === 2 ? 0 : 0.95,
          offset: [0, 0.62, 1][i],
        })),
        { duration: duration / 0.62, easing: piece === 'r' ? 'ease-in' : 'ease-in-out' },
      );
    }

    if (lastMove.isCastle && lastMove.castleRookFrom && lastMove.castleRookTo) {
      const r = offset(lastMove.castleRookFrom, lastMove.castleRookTo);
      run(pieceEl(lastMove.castleRookTo), travelFrames('r', r.dx, r.dy), {
        duration: DURATION.r,
        delay: 140,
        fill: 'backwards',
      });
    }

    if (lastMove.captured) {
      const victimSq = lastMove.enPassantCapturedSquare ?? to;
      const push = 60 / (distance || 1);
      run(
        board.querySelector<HTMLElement>('[data-captured-ghost]'),
        [
          { transform: 'none', opacity: 1, offset: 0 },
          { transform: 'none', opacity: 1, offset: 0.5 },
          {
            transform: `translate(${-dx * push}%, ${-dy * push}%) rotate(${dx > 0 ? -80 : 80}deg) scale(0.6)`,
            opacity: 0,
            offset: 1,
          },
        ],
        { duration: impact * 2, easing: 'linear' },
      );
      shards(layer, victimSq, orientation, ['#F4EFE6', '#D4AF37', '#5A5F6E'], 14, 60, 560, impact);
      ring(layer, victimSq, orientation, 'rgba(255,255,255,0.85)', 1.9, 380, impact);
    } else {
      landing(layer, piece, to, orientation, impact);
    }

    if (mate && lastMove.defeatedKingSquare) {
      const kingSq = lastMove.defeatedKingSquare;
      const k = square(kingSq, orientation);
      // Push in on the king during the slow approach and hold there
      board.style.transformOrigin = `${k.col * 12.5 + 6.25}% ${k.row * 12.5 + 6.25}%`;
      run(
        board,
        [
          { transform: 'scale(1)', offset: 0, easing: 'cubic-bezier(0.4,0,0.2,1)' },
          { transform: 'scale(1.32)', offset: 0.4 },
          { transform: 'scale(1.38)', offset: 0.85, easing: 'ease-in-out' },
          { transform: 'scale(1)', offset: 1 },
        ],
        { duration: 5000 },
      );
      run(
        pieceEl(kingSq),
        [
          { transform: 'none', offset: 0 },
          { transform: 'rotate(-9deg)', offset: 0.22, easing: 'ease-in' },
          { transform: 'translate(10%, 14%) rotate(94deg)', offset: 0.8 },
          { transform: 'translate(10%, 14%) rotate(86deg)', offset: 0.9 },
          { transform: 'translate(10%, 14%) rotate(90deg)', offset: 1 },
        ],
        { duration: 1300, delay: duration + 120, fill: 'forwards' },
      );
      ring(layer, kingSq, orientation, '#F6D365', 5, 1500, duration);
      ring(layer, kingSq, orientation, '#CA3431', 3.4, 1300, duration + 180);
      shards(layer, kingSq, orientation, ['#F6D365', '#D4AF37', '#FFF3C4'], 30, 150, 2100, duration + 80);
    }
    // Runs once per position; everything else is read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen]);

  // The grade arrives slightly after the move. Wait for the piece to land, then show the verdict.
  const grade = lastMove?.classification;
  const gradeSquare = lastMove?.to;
  const moveKey = lastMove ? `${fen}|${lastMove.from}${lastMove.to}` : '';
  const isMate = Boolean(lastMove?.isCheckmate);
  useLayoutEffect(() => {
    if (!grade || !gradeSquare || isMate || hiddenSquares(gradeSquare)) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    gradeTimer.current = window.setTimeout(
      () => {
        if (boardRef.current && layerRef.current) {
          gradeEffect(layerRef.current, boardRef.current, grade, gradeSquare, orientation);
        }
      },
      Math.max(0, landsAt.current - performance.now()),
    );
    return () => window.clearTimeout(gradeTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moveKey, grade]);
}
