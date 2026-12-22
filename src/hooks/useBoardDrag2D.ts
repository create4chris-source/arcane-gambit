import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import type { Color, Square } from 'chess.js';

const START_PX = 7;

/**
 * Drag-to-move for the 2D board. A drag is translated into the same two square taps the rest of
 * the app already understands, so premoves, touch-move and promotion behave exactly as with taps.
 */
export function useBoardDrag2D(
  boardRef: RefObject<HTMLDivElement | null>,
  orientation: Color,
  selectedSquare: Square | null,
  onSquareClick: (sq: Square) => void,
) {
  const latest = useRef({ orientation, selectedSquare, onSquareClick });
  latest.current = { orientation, selectedSquare, onSquareClick };
  /** The move just made by dropping a piece: it is already where it belongs, so it must not slide there again. */
  const lastDrop = useRef('');
  const ignoreClick = useRef(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const start = useCallback(
    (down: ReactPointerEvent, from: Square) => {
      const board = boardRef.current;
      if (!board || down.button !== 0 || !down.isPrimary) return;
      stop.current?.();
      ignoreClick.current = false;
      const { clientX: x0, clientY: y0, pointerId } = down;
      const rect = board.getBoundingClientRect();
      const lift = down.pointerType === 'mouse' ? 0 : rect.width / 16;
      let ghost: HTMLElement | null = null;
      let original: HTMLElement | null = null;
      let marker: HTMLElement | null = null;

      const squareAt = (x: number, y: number): Square | null => {
        const col = Math.floor(((x - rect.left) / rect.width) * 8);
        const row = Math.floor(((y - rect.top) / rect.height) * 8);
        if (col < 0 || col > 7 || row < 0 || row > 7) return null;
        const white = latest.current.orientation === 'w';
        return `${'abcdefgh'[white ? col : 7 - col]}${white ? 8 - row : row + 1}` as Square;
      };

      const begin = () => {
        original = board.querySelector<HTMLElement>(`[data-piece-on="${from}"]`);
        if (!original) return;
        const size = rect.width / 8;
        ghost = original.cloneNode(true) as HTMLElement;
        ghost.removeAttribute('data-piece-on');
        Object.assign(ghost.style, {
          position: 'fixed',
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${size}px`,
          height: `${size}px`,
          zIndex: '60',
          pointerEvents: 'none',
          filter: 'drop-shadow(0 10px 8px rgba(0,0,0,0.45))',
        });
        document.body.appendChild(ghost);
        marker = document.createElement('span');
        Object.assign(marker.style, {
          position: 'absolute',
          width: '12.5%',
          height: '12.5%',
          boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.85)',
          pointerEvents: 'none',
          zIndex: '5',
        });
        board.appendChild(marker);
        original.style.opacity = '0.25';
        if (latest.current.selectedSquare !== from) latest.current.onSquareClick(from);
      };

      const place = (x: number, y: number) => {
        if (!ghost || !marker) return;
        const size = rect.width / 8;
        ghost.style.transform = `translate(${x - rect.left - size / 2}px, ${y - rect.top - size / 2 - lift}px) scale(1.35)`;
        const col = Math.floor(((x - rect.left) / rect.width) * 8);
        const row = Math.floor(((y - rect.top) / rect.height) * 8);
        const inside = col >= 0 && col < 8 && row >= 0 && row < 8;
        marker.style.display = inside ? '' : 'none';
        marker.style.left = `${col * 12.5}%`;
        marker.style.top = `${row * 12.5}%`;
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerId !== pointerId) return;
        if (!ghost) {
          if (Math.hypot(e.clientX - x0, e.clientY - y0) < START_PX) return;
          begin();
        }
        place(e.clientX, e.clientY);
      };
      const finish = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', finish);
        ghost?.remove();
        marker?.remove();
        if (original) original.style.opacity = '';
        stop.current = null;
      };
      const onUp = (e: PointerEvent) => {
        if (e.pointerId !== pointerId) return;
        const dragged = Boolean(ghost);
        finish();
        if (!dragged) return;
        ignoreClick.current = true;
        window.setTimeout(() => (ignoreClick.current = false), 60);
        const to = squareAt(e.clientX, e.clientY);
        // Dropped back or outside: the piece stays selected, ready for a tap
        if (!to || to === from) return;
        lastDrop.current = `${from}${to}`;
        latest.current.onSquareClick(to);
        window.setTimeout(() => (lastDrop.current = ''), 400);
      };
      stop.current = finish;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', finish);
    },
    [boardRef],
  );

  const swallowClick = () => {
    const skip = ignoreClick.current;
    ignoreClick.current = false;
    return skip;
  };

  return { start, swallowClick, lastDrop };
}
