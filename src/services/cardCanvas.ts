import type { Color, PieceSymbol } from 'chess.js';
import { PIECE_LINE, PIECE_SHAPES } from '../chess/pieceShapes';

const pictures = import.meta.glob<string>('../art/{pieces/*,board/stone}.webp', { eager: true, import: 'default' });
const loaded = new Map<string, HTMLImageElement>();

/** The parts the shared pictures have in common: the colours, the letters and the set of the app itself. */
export const INK = {
  void: '#070D20',
  edge: '#0B132B',
  tile: '#121E42',
  slate: '#2D4A90',
  ivory: '#EEF3FF',
  soft: '#C4D1F0',
  mute: '#96A6D1',
  gold: '#E3B341',
  win: '#6EE7B7',
  danger: '#FFA8A8',
};
export const title = (size: number) => `700 ${size}px Eczar, Georgia, serif`;
export const text = (size: number, weight = 600) => `${weight} ${size}px Anek, system-ui, sans-serif`;

/** A canvas draws with whatever is there, so the letters and the pictures have to be there first. */
export const loadCardArt = () =>
  Promise.all([
    ...[title(40), text(40, 700), text(40), text(40, 500)].map((font) => document.fonts?.load(font)),
    ...Object.entries(pictures).map(async ([path, src]) => {
      if (loaded.has(path)) return;
      const image = new Image();
      image.src = src;
      await image.decode();
      loaded.set(path, image);
    }),
  ]).catch(() => []);

export function newCard(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d')!;
  const night = ctx.createLinearGradient(0, 0, 0, 1350);
  night.addColorStop(0, '#14224D');
  night.addColorStop(0.45, INK.edge);
  night.addColorStop(1, INK.void);
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, 1080, 1350);
  return { canvas, ctx };
}

const BLOCKS = {
  slab: ['#1A2B5C', '#111C40'],
  lit: ['#3A5FB8', '#223C80'],
  pearl: ['#F2F6FF', '#B7C6EA'],
  gold: ['#FFE08A', '#C98F1F'],
} as const;

/** A rounded block that catches the light on its top edge, like the ones in the app. */
export function block(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, kind: keyof typeof BLOCKS) {
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, BLOCKS[kind][0]);
  fill.addColorStop(1, BLOCKS[kind][1]);
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.clip();
  ctx.beginPath();
  ctx.roundRect(x, y + 1, w, h + 40, 28);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

export function write(ctx: CanvasRenderingContext2D, words: string, x: number, y: number, font: string, fill: string, align: CanvasTextAlign = 'left') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.fillText(words, x, y);
}

/** One figure, standing in a square of `size`. Without the pictures it is drawn as a flat shape. */
export function drawPiece(ctx: CanvasRenderingContext2D, type: PieceSymbol, color: Color, x: number, y: number, size: number) {
  const image = loaded.get(`../art/pieces/${color}${type}.webp`);
  if (image) {
    ctx.drawImage(image, x, y, size, size);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 45, size / 45);
  ctx.lineWidth = PIECE_LINE;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color === 'w' ? '#14204A' : INK.gold;
  for (const [d, kind] of PIECE_SHAPES[type]) {
    const path = new Path2D(d);
    ctx.fillStyle = kind === 'dot' ? ctx.strokeStyle : color === 'w' ? INK.ivory : '#101B40';
    if (kind !== 'line') ctx.fill(path);
    ctx.stroke(path);
  }
  ctx.restore();
}

/** A whole position in its gold frame, seen from `side`. The squares in `marks` are tinted. */
export function drawBoard(ctx: CanvasRenderingContext2D, fen: string, side: Color, x: number, y: number, size: number, marks: string[] = []) {
  const frame = ctx.createLinearGradient(x, y, x + size, y + size);
  frame.addColorStop(0, '#FFE9A8');
  frame.addColorStop(0.5, '#C98F1F');
  frame.addColorStop(1, '#F3CB62');
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = frame;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 10, size + 20, size + 20, 14);
  ctx.fill();
  ctx.restore();

  const s = size / 8;
  const stone = loaded.get('../art/board/stone.webp');
  if (stone) ctx.drawImage(stone, x, y, size, size);
  const rows = fen.split(' ')[0].split('/').map((row) => row.replace(/\d/g, (n) => ' '.repeat(Number(n))));
  const cells = Array.from({ length: 64 }, (_, i) => {
    const [r, f] = [Math.floor(i / 8), i % 8];
    const [row, file] = side === 'w' ? [r, f] : [7 - r, 7 - f];
    return { left: x + f * s, top: y + r * s, light: (r + f) % 2 === 0, name: `${'abcdefgh'[file]}${8 - row}`, piece: rows[row]?.[file] ?? ' ' };
  });
  for (const { left, top, light, name } of cells) {
    if (!stone) {
      ctx.fillStyle = light ? '#AFC2EA' : '#23469C';
      ctx.fillRect(left, top, s, s);
    }
    if (marks.includes(name)) {
      ctx.fillStyle = 'rgba(255, 205, 90, 0.5)';
      ctx.fillRect(left, top, s, s);
    }
  }
  // Figures are taller than their square, so all squares come first
  for (const { left, top, piece } of cells) {
    if (piece === ' ') continue;
    const tall = s * 1.15;
    drawPiece(ctx, piece.toLowerCase() as PieceSymbol, piece === piece.toLowerCase() ? 'b' : 'w', left - (tall - s) / 2, top + s * 0.98 - tall, tall);
  }
}
