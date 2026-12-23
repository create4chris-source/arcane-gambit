import type { CSSProperties } from 'react';
import type { BoardColorId, ThemeId } from '../chess/types';
import { getBoardTheme } from './themes';
import relief from '../art/board/relief.webp';
import stone from '../art/board/stone.webp';

/** The squares as polished stone. The house board is one picture; other colours shine through a grey relief of it. */
export function boardBackground(theme: ThemeId, color: BoardColorId, classic = false): CSSProperties {
  if (classic) return flatBoard(theme, classicColor(color));
  if (theme === 'gothic' && color === 'theme') return { background: `url(${stone}) 0 0 / 100% 100%` };
  const look = getBoardTheme(theme, color);
  return {
    backgroundImage: `url(${relief}), repeating-conic-gradient(${look.board2dDark} 0 25%, ${look.board2dLight} 0 50%)`,
    backgroundSize: '100% 100%, 25% 25%',
    backgroundBlendMode: 'overlay, normal',
  };
}

/** The squares without any stone, for a board the size of a stamp. */
export function flatBoard(theme: ThemeId, color: BoardColorId): CSSProperties {
  const look = getBoardTheme(theme, color);
  return { background: `repeating-conic-gradient(${look.board2dDark} 0 25%, ${look.board2dLight} 0 50%) 0 0 / 25% 25%` };
}

/** The plain board. It is green unless the player picked a colour. */
export const classicColor = (color: BoardColorId): BoardColorId => (color === 'theme' ? 'green' : color);
