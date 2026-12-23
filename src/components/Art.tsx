import React, { createContext, useContext } from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import { PIECE_LINE, PIECE_SHAPES } from '../chess/pieceShapes';

/**
 * The pictures of the app: a chess set, a board and a box of gold figures,
 * all rendered from the same 3D models, so everything looks cut from one material.
 */
const files = import.meta.glob<string>('../art/{pieces,gold}/*.webp', { eager: true, import: 'default' });
const picture = (path: string) => files[`../art/${path}.webp`];

export const pieceUrl = (type: PieceSymbol, color: Color): string => picture(`pieces/${color}${type}`);

/** One chess piece: pearl with gold for White, midnight blue with gold for Black. */
export const PieceArt: React.FC<{ type: PieceSymbol; color: Color; className?: string }> = ({ type, color, className = 'w-full h-full' }) => (
  <img src={pieceUrl(type, color)} alt="" draggable={false} decoding="async" className={`piece-art ${className}`} />
);

/** True while the player uses the classic board: every board then shows flat pieces on plain squares. */
export const ClassicBoard = createContext(false);
export const useClassicBoard = () => useContext(ClassicBoard);

const FLAT = {
  w: { fill: '#FCFCFA', line: '#45423E', detail: '#45423E' },
  b: { fill: '#4B4845', line: '#1D1B1A', detail: '#D9D6D0' },
};
const flatUrls = new Map<string, string>();

/** The flat figure as a picture, drawn once per piece. */
export function flatPieceUrl(type: PieceSymbol, color: Color): string {
  const known = flatUrls.get(color + type);
  if (known) return known;
  const { fill, line, detail } = FLAT[color];
  // Lines inside a black piece are light; the king's cross stands outside it, so it is dark
  const paths = PIECE_SHAPES[type]
    .map(([d, kind], i) => `<path d="${d}" fill="${kind === 'line' ? 'none' : kind === 'dot' ? detail : fill}" stroke="${kind === 'solid' || (type === 'k' && i === 0) ? line : detail}"/>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2.5 3 40 40" stroke-width="${PIECE_LINE}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  flatUrls.set(color + type, url);
  return url;
}

/** A piece standing on a board, in the set the player chose. */
export const BoardPiece: React.FC<{ type: PieceSymbol; color: Color; className?: string }> = ({ type, color, className = 'w-full h-full' }) => {
  const classic = useClassicBoard();
  if (!classic) return <PieceArt type={type} color={color} className={className} />;
  return <img src={flatPieceUrl(type, color)} alt="" draggable={false} className={`piece-art ${className}`} />;
};

export type GoldName =
  | 'puzzle' | 'knight' | 'book' | 'users' | 'king' | 'pawn' | 'rook' | 'target' | 'trophy' | 'crown' | 'award' | 'play'
  | 'calendar' | 'clock' | 'rewind' | 'refresh' | 'send' | 'list' | 'swords' | 'film' | 'flag' | 'shield' | 'star'
  | 'back' | 'flip' | 'search' | 'chat' | 'check' | 'timer' | 'history' | 'phone' | 'cap' | 'microscope' | 'bulb' | 'flame' | 'bolt';

/** A figure of solid gold, for the start of a row or the head of a page. */
export const Gold: React.FC<{ of: GoldName; className?: string; label?: string }> = ({ of, className = 'w-12 h-12', label }) => (
  <img src={picture(`gold/${of}`)} alt={label ?? ''} draggable={false} decoding="async" className={`art ${className}`} />
);

const STEEL = ['knight', 'puzzle', 'book', 'users', 'king'] as const;
export type NavName = (typeof STEEL)[number];

/** A figure of the bottom row. It is steel until its screen is open. */
export const NavFigure: React.FC<{ of: NavName }> = ({ of }) => (
  <>
    <img src={picture(`gold/${of}-off`)} alt="" draggable={false} className="off" />
    <img src={picture(`gold/${of}`)} alt="" draggable={false} className="on" />
  </>
);

/** Fetches the set before the first board is drawn, so no piece pops in late. */
export function warmPieces() {
  for (const path of Object.keys(files)) if (path.includes('/pieces/')) new Image().src = files[path];
}
