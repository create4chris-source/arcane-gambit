import type { Color, Square } from 'chess.js';
import type { DojoOverlaySquare } from './types';

export type LabelSide = 'inside' | 'below' | 'above' | 'right' | 'left';

export interface PlacedLabel extends DojoOverlaySquare {
  label: string;
  /** Where the word stands, as seen on the screen. Any side but 'inside' is the empty square next to the marked one. */
  side: LabelSide;
  /** Column and row on the screen of the square the word stands in, 0 to 7 from the top left. */
  col: number;
  row: number;
}

const SIDES: [LabelSide, number, number][] = [
  ['below', 0, 1],
  ['above', 0, -1],
  ['right', 1, 0],
  ['left', -1, 0],
];

/**
 * Finds a place for the words on marked squares where they hide no piece: in the square itself when it is empty, or
 * else in an empty square touching it. A word with no free place is left out; its square keeps the coloured frame.
 */
export function placeSquareLabels(
  marks: DojoOverlaySquare[],
  isOccupied: (square: Square) => boolean,
  orientation: Color,
): PlacedLabel[] {
  const taken = new Set(marks.map((mark) => mark.square));
  const placed: PlacedLabel[] = [];
  for (const mark of marks) {
    if (!mark.label) continue;
    const file = mark.square.charCodeAt(0) - 97;
    const rank = Number(mark.square[1]) - 1;
    const col = orientation === 'w' ? file : 7 - file;
    const row = orientation === 'w' ? 7 - rank : rank;
    if (!isOccupied(mark.square)) {
      placed.push({ ...mark, label: mark.label, side: 'inside', col, row });
      continue;
    }
    for (const [side, dx, dy] of SIDES) {
      const c = col + dx;
      const r = row + dy;
      if (c < 0 || c > 7 || r < 0 || r > 7) continue;
      const square = (orientation === 'w'
        ? String.fromCharCode(97 + c) + (8 - r)
        : String.fromCharCode(104 - c) + (r + 1)) as Square;
      if (taken.has(square) || isOccupied(square)) continue;
      taken.add(square);
      placed.push({ ...mark, label: mark.label, side, col: c, row: r });
      break;
    }
  }
  return placed;
}
