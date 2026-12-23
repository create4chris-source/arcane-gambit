import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';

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
