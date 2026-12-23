import { useLayoutEffect, useRef, type RefObject } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import { CLASSIFICATION_META, type LastMoveVisual, type MoveClassification } from '../chess/types';

/**
 * Movement and impact effects for the 2D board. Pieces are already rendered on their final square,
 * so each one is animated from where it came from using the Web Animations API (transform and
 * opacity only). Each piece type travels the way it does on the 3D board.
 */

const MATE_SLIDE_MS = 1700;
/** Time for the first square, and what every further square adds. A rook is heavy, so it takes its time. */
const PACE: Record<PieceSymbol, [number, number]> = {
  p: [220, 30],
  n: [430, 0],
  b: [360, 24],
  r: [560, 68],
  q: [500, 40],
  k: [440, 0],
};
/** The part of the way after which a piece touches what stands on its square. */
const TOUCH: Record<PieceSymbol, number> = { p: 0.88, n: 0.84, b: 0.88, r: 0.72, q: 0.74, k: 0.88 };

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
    case 'r': // one long, level slide that never leaves the board
      return [{ transform: at(0), easing: 'cubic-bezier(0.5,0,0.2,1)' }, { transform: at(1) }];
    case 'q': // rises and sweeps in, with her train behind her (see train)
      return [
        { transform: at(0), offset: 0, easing: 'ease-out' },
        { transform: at(0.04, 0.1, 'scale(1.14)'), offset: 0.2, easing: 'cubic-bezier(0.45,0,0.15,1)' },
        { transform: at(1, 0.1, 'scale(1.14)'), offset: 0.8, easing: 'cubic-bezier(0.5,0,0.3,1)' },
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
    shards(layer, to, o, ['#C4D1F0', '#96A6D1'], 8, 34, 380, delay);
  } else if (piece === 'q') {
    ring(layer, to, o, 'rgba(227,179,65,0.9)', 1.7, 520, delay);
  }
}

/** The queen's train: two fading copies that follow her across the board. */
function train(layer: HTMLElement, el: HTMLElement | null, to: Square, o: Color, dx: number, dy: number, duration: number) {
  const figure = el?.firstElementChild;
  if (!figure) return;
  const { left, top } = centre(to, o);
  for (const [lag, opacity] of [[70, 0.4], [140, 0.2]]) {
    const copy = document.createElement('span');
    Object.assign(copy.style, { position: 'absolute', display: 'grid', left, top, width: '12.5%', height: '12.5%', margin: '-6.25% 0 0 -6.25%' });
    copy.appendChild(figure.cloneNode(true));
    layer.prepend(copy);
    const path = travelFrames('q', dx, dy).map((frame, i) => ({ ...frame, opacity: [0, opacity, opacity, 0][i] }));
    const animation = copy.animate(path, { duration, delay: lag, fill: 'both' });
    animation.onfinish = () => copy.remove();
    animation.oncancel = () => copy.remove();
  }
}

function gradeEffect(layer: HTMLElement, board: HTMLElement, grade: MoveClassification, sq: Square, o: Color) {
  const color = CLASSIFICATION_META[grade].color;
  switch (grade) {
    case 'brilliant':
      hoist(board, sq, 1.4, 360, 1150);
      ring(layer, sq, o, color, 3.4, 900, 420);
      ring(layer, sq, o, '#F6D365', 2.2, 800, 540);
      stars(layer, sq, o, [color, '#F6D365'], 12, 90, 1100, 420);
      break;
    case 'great':
      hoist(board, sq, 1.24, 0, 760);
      ring(layer, sq, o, color, 2.4, 700, 260);
      break;
    case 'best':
    case 'excellent':
      ring(layer, sq, o, color, 1.7, 520);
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
      shards(layer, sq, o, ['#CA3431', '#5A0F0E'], 12, 64, 640);
      shake(board, 7);
      break;
  }
}

/** The piece that earned the grade jumps, turns and lands again. */
function hoist(board: HTMLElement, sq: Square, scale: number, turn: number, ms: number) {
  const el = board.querySelector<HTMLElement>(`[data-piece-on="${sq}"]`);
  el?.animate(
    [
      { transform: 'none', offset: 0 },
      { transform: 'scale(1.08, 0.86)', offset: 0.12 },
      { transform: `translateY(-34%) scale(${scale}) rotateY(${turn / 2}deg)`, offset: 0.45 },
      { transform: `translateY(-30%) scale(${scale}) rotateY(${turn}deg)`, offset: 0.68 },
      { transform: `rotateY(${turn}deg) scale(1.1, 0.88)`, offset: 0.88 },
      { transform: `rotateY(${turn}deg)`, offset: 1 },
    ],
    { duration: ms, easing: 'cubic-bezier(0.33,1,0.68,1)' },
  );
}

const STAR = 'polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%)';

/** Four-pointed sparkles thrown out from a square. */
function stars(
  layer: HTMLElement, sq: Square, o: Color, colors: string[], count: number, spread: number, ms: number, delay = 0,
) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const reach = spread * (0.5 + Math.random() * 0.6);
    const size = 7 + Math.random() * 11;
    const x = Math.cos(angle) * reach;
    const y = Math.sin(angle) * reach;
    spawn(
      layer,
      {
        ...centre(sq, o),
        width: `${size}px`,
        height: `${size}px`,
        background: colors[i % colors.length],
        clipPath: STAR,
      },
      [
        { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 },
        { transform: `translate(calc(-50% + ${x * 0.8}px), calc(-50% + ${y * 0.8}px)) rotate(90deg) scale(1.2)`, opacity: 1, offset: 0.45 },
        { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y + 16}px)) rotate(200deg) scale(0)`, opacity: 0 },
      ],
      { duration: ms, delay, easing: 'cubic-bezier(0.12,0.8,0.3,1)' },
    );
  }
}

/** Fracture lines running out from the king, as if the board were glass. */
function crack(layer: HTMLElement, sq: Square, o: Color, delay: number) {
  const { col, row } = square(sq, o);
  const cx = col * 12.5 + 6.25;
  const cy = row * 12.5 + 6.25;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  Object.assign(svg.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
  const arms = 11;
  for (let i = 0; i < arms; i++) {
    const angle = (i / arms) * Math.PI * 2 + Math.random() * 0.35;
    const length = 34 + Math.random() * 60;
    let d = `M${cx} ${cy}`;
    for (let step = 1; step <= 5; step++) {
      const reach = (length * step) / 5;
      const bend = angle + (Math.random() - 0.5) * 0.34;
      d += `L${(cx + Math.cos(bend) * reach).toFixed(1)} ${(cy + Math.sin(bend) * reach).toFixed(1)}`;
    }
    for (const [stroke, width] of [['rgba(12,8,6,0.75)', 0.9], ['rgba(255,244,214,0.95)', 0.35]] as const) {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', d);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', stroke);
      path.setAttribute('stroke-width', String(width));
      path.setAttribute('pathLength', '1');
      path.setAttribute('stroke-dasharray', '1');
      svg.appendChild(path);
      path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: 420,
        delay: delay + Math.random() * 90,
        easing: 'cubic-bezier(0.1,0.9,0.3,1)',
        fill: 'both',
      });
    }
  }
  layer.appendChild(svg);
  const fade = svg.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], {
    duration: delay + 3400,
    fill: 'both',
  });
  fade.onfinish = () => svg.remove();
  fade.oncancel = () => svg.remove();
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
  /** "e2e4" right after a piece was dropped there by hand */
  lastDrop?: RefObject<string>,
  /** Ends the finale and stands the beaten pieces up again, to look at the final position. */
  still = false,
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
    const dropped = lastDrop?.current === `${from}${to}` && !mate;
    const duration = dropped
      ? 1
      : mate
      ? MATE_SLIDE_MS
      : PACE[piece][0] + PACE[piece][1] * (Math.max(Math.abs(dx), Math.abs(dy)) - 1);
    const impact = duration * TOUCH[piece];
    landsAt.current = performance.now() + duration;

    run(pieceEl(to), travelFrames(piece, dx, dy), { duration, easing: 'linear' });

    if (piece === 'q' && !dropped) train(layer, pieceEl(to), to, orientation, dx, dy, duration);

    if (lastMove.isCastle && lastMove.castleRookFrom && lastMove.castleRookTo) {
      const r = offset(lastMove.castleRookFrom, lastMove.castleRookTo);
      run(pieceEl(lastMove.castleRookTo), travelFrames('r', r.dx, r.dy), {
        duration: PACE.r[0] + PACE.r[1],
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
      shards(layer, victimSq, orientation, lastMove.color === 'w' ? ['#2D4A90', '#1B2442'] : ['#EEF3FF', '#C4D1F0'], 9, 48, 480, impact);
    } else {
      landing(layer, piece, to, orientation, impact);
    }

    if (mate && lastMove.defeatedKingSquare) {
      const kingSq = lastMove.defeatedKingSquare;
      const k = square(kingSq, orientation);
      // Lean in on the king a little. Every square stays in view.
      board.style.transformOrigin = `${k.col * 12.5 + 6.25}% ${k.row * 12.5 + 6.25}%`;
      run(
        board,
        [
          { transform: 'scale(1)', offset: 0, easing: 'cubic-bezier(0.4,0,0.2,1)' },
          { transform: 'scale(1.04)', offset: 0.32 },
          { transform: 'scale(1.04)', offset: 0.6, easing: 'ease-in-out' },
          { transform: 'scale(1)', offset: 1 },
        ],
        { duration: 5400 },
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
      crack(layer, kingSq, orientation, duration);
      // The beaten army falls after its king, nearest first
      const loser = lastMove.color === 'w' ? 'b' : 'w';
      for (const row of new Chess(fen).board()) {
        for (const other of row) {
          if (!other || other.color !== loser || other.type === 'k') continue;
          const away = offset(other.square, kingSq);
          const reach = Math.hypot(away.dx, away.dy) || 1;
          const side = away.dx < 0 ? -1 : 1;
          run(
            pieceEl(other.square),
            [
              { transform: 'none', offset: 0 },
              { transform: `rotate(${side * -8}deg)`, offset: 0.25, easing: 'ease-in' },
              { transform: `translate(${side * 12}%, 16%) rotate(${side * 96}deg)`, offset: 0.82, opacity: 1 },
              { transform: `translate(${side * 12}%, 16%) rotate(${side * 86}deg)`, offset: 0.92 },
              { transform: `translate(${side * 12}%, 16%) rotate(${side * 90}deg)`, offset: 1, opacity: 0.62 },
            ],
            { duration: 620, delay: duration + 900 + reach * 170, fill: 'forwards' },
          );
        }
      }
      ring(layer, to, orientation, '#F6D365', 7, 1300, duration + 1500);
      stars(layer, to, orientation, ['#F6D365', '#FFF3C4'], 20, 150, 1700, duration + 1500);
      ring(layer, kingSq, orientation, '#F6D365', 5, 1500, duration);
      ring(layer, kingSq, orientation, '#CA3431', 3.4, 1300, duration + 180);
      shards(layer, kingSq, orientation, ['#F6D365', '#D4AF37', '#FFF3C4'], 30, 150, 2100, duration + 80);
    }
    // Runs once per position; everything else is read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen]);

  useLayoutEffect(() => {
    if (!still) return;
    running.current.forEach((a) => a.cancel());
    running.current = [];
  }, [still]);

  // The grade arrives slightly after the move. Wait for the piece to land, then show the verdict.
  const grade = lastMove?.classification;
  const gradeSquare = lastMove?.to;
  const moveKey = lastMove ? `${fen}|${lastMove.from}${lastMove.to}` : '';
  const isMate = Boolean(lastMove?.isCheckmate);
  useLayoutEffect(() => {
    // The sign on the piece and the coach's sign wait for the piece too
    document.documentElement.style.setProperty('--verdict-delay', `${Math.max(120, Math.round(landsAt.current - performance.now()))}ms`);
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
