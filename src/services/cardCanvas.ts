import type { Color, PieceSymbol } from 'chess.js';
import { PIECE_LINE, PIECE_SHAPES } from '../chess/pieceShapes';

/** The parts the shared pictures have in common: the colours, the letters and the squares of the app itself. */
export const INK = {
  void: '#0B0D14',
  edge: '#10131E',
  tile: '#141824',
  tile2: '#1B2033',
  slate: '#363C4E',
  sand: '#C9BEA7',
  ivory: '#F4EFE6',
  soft: '#C8CFDC',
  mute: '#9AA3B5',
  gold: '#D4AF37',
  win: '#6EE7B7',
  danger: '#FCA5A5',
};
export const title = (size: number) => `700 ${size}px Eczar, Georgia, serif`;
export const text = (size: number, weight = 600) => `${weight} ${size}px Anek, system-ui, sans-serif`;

/** A canvas draws with whatever letters are there, so they have to be there first. */
export const loadCardFonts = () =>
  Promise.all([title(40), text(40, 700), text(40), text(40, 500)].map((font) => document.fonts?.load(font))).catch(() => []);

export function newCard(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d')!;
  square(ctx, 0, 0, 1080, 1350, INK.void);
  return { canvas, ctx };
}

export function square(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function write(ctx: CanvasRenderingContext2D, words: string, x: number, y: number, font: string, fill: string, align: CanvasTextAlign = 'left') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.fillText(words, x, y);
}

/** One figure, filling a square of `size`. */
export function drawPiece(ctx: CanvasRenderingContext2D, type: PieceSymbol, color: Color, x: number, y: number, size: number, fill?: string, line?: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 45, size / 45);
  ctx.lineWidth = PIECE_LINE;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = line ?? (color === 'w' ? '#0B0D14' : '#D4AF37');
  for (const [d, kind] of PIECE_SHAPES[type]) {
    const path = new Path2D(d);
    ctx.fillStyle = kind === 'dot' ? ctx.strokeStyle : (fill ?? (color === 'w' ? '#F4EFE4' : '#1B1F2D'));
    if (kind !== 'line') ctx.fill(path);
    ctx.stroke(path);
  }
  ctx.restore();
}

/** A whole position, seen from `side`. The squares in `marks` are tinted. */
export function drawBoard(ctx: CanvasRenderingContext2D, fen: string, side: Color, x: number, y: number, size: number, marks: string[] = []) {
  const s = size / 8;
  const rows = fen.split(' ')[0].split('/').map((row) => row.replace(/\d/g, (n) => ' '.repeat(Number(n))));
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const [row, file] = side === 'w' ? [r, f] : [7 - r, 7 - f];
      const light = (r + f) % 2 === 0;
      square(ctx, x + f * s, y + r * s, s, s, light ? INK.sand : INK.slate);
      if (marks.includes(`${'abcdefgh'[file]}${8 - row}`)) square(ctx, x + f * s, y + r * s, s, s, 'rgba(212, 175, 55, 0.5)');
      const piece = rows[row]?.[file] ?? ' ';
      if (piece !== ' ') {
        const inset = s * 0.05;
        drawPiece(ctx, piece.toLowerCase() as PieceSymbol, piece === piece.toLowerCase() ? 'b' : 'w', x + f * s + inset, y + r * s + inset, s - 2 * inset);
      }
    }
  }
}
