import type { BoardColorId, ThemeId } from '../chess/types';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  subtitle: string;
  swatchColors: [string, string, string];
  // 2D Tournament Palette
  board2dLight: string;
  board2dDark: string;
  board2dFrame: string;
  board2dCoordLight: string;
  board2dCoordDark: string;
  board2dLastMove: string;
  board2dSelected: string;
  piece2dWhiteFill: string;
  piece2dWhiteStroke: string;
  piece2dBlackFill: string;
  piece2dBlackStroke: string;
  // 3D Materials & Lighting Palette
  bg3dHex: number;
  fogHex: number;
  floorHex: number;
  frameHex: number;
  trimHex: number;
  tileLightHex: number;
  tileDarkHex: number;
  whitePieceHex: number;
  whitePieceTrimHex: number;
  whiteRoughness: number;
  whiteMetalness: number;
  blackPieceHex: number;
  blackPieceTrimHex: number;
  blackRoughness: number;
  blackMetalness: number;
  keyLightHex: number;
  keyLightIntensity: number;
  rimLightHex: number;
  rimLightIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  torchHex: number;
  torchIntensity: number;
  particleHex: number;
  accentHex: string;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  gothic: {
    id: 'gothic',
    name: 'Gothic Cathedral',
    subtitle: 'Midnight blue stone, polished gold & torchlight',
    swatchColors: ['#0D31A1', '#A9C2F6', '#E9B108'],
    board2dLight: '#A9C2F6',
    board2dDark: '#133DB4',
    board2dFrame: '#091541',
    board2dCoordLight: '#132B72',
    board2dCoordDark: '#BED0FA',
    board2dLastMove: 'rgba(240, 190, 70, 0.42)',
    board2dSelected: 'rgba(255, 205, 90, 0.5)',
    piece2dWhiteFill: '#EEF3FF',
    piece2dWhiteStroke: '#101C56',
    piece2dBlackFill: '#0C184A',
    piece2dBlackStroke: '#D8AE09',
    bg3dHex: 0x050c25,
    fogHex: 0x050c25,
    floorHex: 0x091238,
    frameHex: 0x0d1a4f,
    trimHex: 0xd8ae09,
    tileLightHex: 0xa3bcf3,
    tileDarkHex: 0x0d31a1,
    whitePieceHex: 0xc9d7f8,
    whitePieceTrimHex: 0xd8ae09,
    whiteRoughness: 0.2,
    whiteMetalness: 0,
    blackPieceHex: 0x0b164b,
    blackPieceTrimHex: 0xcf9a07,
    blackRoughness: 0.2,
    blackMetalness: 0.32,
    keyLightHex: 0xfff0dc,
    keyLightIntensity: 2.1,
    rimLightHex: 0x5d90eb,
    rimLightIntensity: 0.9,
    hemiSkyHex: 0x7294d3,
    hemiGroundHex: 0x0c1746,
    hemiIntensity: 0.32,
    torchHex: 0xff9436,
    torchIntensity: 2.6,
    particleHex: 0xebc13d,
    accentHex: '#D8AE09',
  },
  ice: {
    id: 'ice',
    name: 'Arcane Ice',
    subtitle: 'Frosted sapphire, silver runes & pale cyan glow',
    swatchColors: ['#10254a', '#B8D7EF', '#11EFD5'],
    board2dLight: '#CAE3F5',
    board2dDark: '#193A69',
    board2dFrame: '#0A1831',
    board2dCoordLight: '#193A69',
    board2dCoordDark: '#CAE3F5',
    board2dLastMove: 'rgba(218, 160, 66, 0.30)',
    board2dSelected: 'rgba(212, 175, 55, 0.42)',
    piece2dWhiteFill: '#EFF8FF',
    piece2dWhiteStroke: '#0A2B53',
    piece2dBlackFill: '#0C2143',
    piece2dBlackStroke: '#79D3FE',
    bg3dHex: 0x041021,
    fogHex: 0x041021,
    floorHex: 0x081934,
    frameHex: 0x0b254b,
    trimHex: 0x9dc8f2,
    tileLightHex: 0xb1d4f0,
    tileDarkHex: 0x113462,
    whitePieceHex: 0xdbf1ff,
    whitePieceTrimHex: 0x79d3fe,
    whiteRoughness: 0.18,
    whiteMetalness: 0.18,
    blackPieceHex: 0x0a264d,
    blackPieceTrimHex: 0x89b9e7,
    blackRoughness: 0.22,
    blackMetalness: 0.48,
    keyLightHex: 0xdff4ff,
    keyLightIntensity: 2.2,
    rimLightHex: 0x15dbed,
    rimLightIntensity: 1.6,
    hemiSkyHex: 0x77cbff,
    hemiGroundHex: 0x071b3a,
    hemiIntensity: 0.82,
    torchHex: 0x08daf9,
    torchIntensity: 3.1,
    particleHex: 0x79d3fe,
    accentHex: '#1DBEFE',
  },
  cardboard: {
    id: 'cardboard',
    name: 'Tactile Cardboard',
    subtitle: 'Warm craft paper, charcoal ink & studio daylight',
    swatchColors: ['#DDC6A2', '#3D3731', '#C17500'],
    board2dLight: '#E9DABC',
    board2dDark: '#8b7459',
    board2dFrame: '#3A322B',
    board2dCoordLight: '#5F4D39',
    board2dCoordDark: '#F2E6CF',
    board2dLastMove: 'rgba(206, 142, 48, 0.34)',
    board2dSelected: 'rgba(212, 175, 55, 0.44)',
    piece2dWhiteFill: '#FAF5EB',
    piece2dWhiteStroke: '#2E2822',
    piece2dBlackFill: '#2E2924',
    piece2dBlackStroke: '#E9DABC',
    bg3dHex: 0x1c1916,
    fogHex: 0x1c1916,
    floorHex: 0x26211d,
    frameHex: 0x473a2d,
    trimHex: 0xcb9855,
    tileLightHex: 0xe0cba9,
    tileDarkHex: 0x7a6349,
    whitePieceHex: 0xf3e5ca,
    whitePieceTrimHex: 0xbd863d,
    whiteRoughness: 0.82,
    whiteMetalness: 0.03,
    blackPieceHex: 0x352f29,
    blackPieceTrimHex: 0xc3a37d,
    blackRoughness: 0.85,
    blackMetalness: 0.05,
    keyLightHex: 0xfff5e4,
    keyLightIntensity: 2.4,
    rimLightHex: 0xdac6aa,
    rimLightIntensity: 0.9,
    hemiSkyHex: 0xf5e8d2,
    hemiGroundHex: 0x3f3428,
    hemiIntensity: 0.92,
    torchHex: 0xffe0b2,
    torchIntensity: 1.6,
    particleHex: 0xdec18f,
    accentHex: '#E09E2C',
  },
};

export const THEME_LIST: ThemeConfig[] = [
  THEMES.gothic,
  THEMES.ice,
  THEMES.cardboard,
];

export interface BoardColor {
  id: BoardColorId;
  name: string;
  light: string;
  dark: string;
  frame: string;
}

/** Square colours that can be combined with any theme. The first entry follows the theme. */
export const BOARD_COLORS: BoardColor[] = [
  { id: 'theme', name: 'Theme', light: '', dark: '', frame: '' },
  { id: 'green', name: 'Tournament green', light: '#ECEDC8', dark: '#669439', frame: '#283B1B' },
  { id: 'walnut', name: 'Walnut', light: '#F5D8A6', dark: '#B47239', frame: '#43260F' },
  { id: 'blue', name: 'Blue', light: '#E2E8F0', dark: '#5888B7', frame: '#17314F' },
  { id: 'sand', name: 'Sandstone', light: '#F3E4C4', dark: '#C9A069', frame: '#4F3A1E' },
  { id: 'grey', name: 'Slate', light: '#D9DCE1', dark: '#798598', frame: '#2A2F38' },
  { id: 'purple', name: 'Amethyst', light: '#EBDFF8', dark: '#8661BB', frame: '#2F1D4A' },
  { id: 'emerald', name: 'Emerald', light: '#D4EDDA', dark: '#017E54', frame: '#04321B' },
  { id: 'cherry', name: 'Cherry', light: '#F8DBCE', dark: '#B8412B', frame: '#43140D' },
  { id: 'ocean', name: 'Ocean', light: '#C9E8ED', dark: '#007E92', frame: '#00333E' },
  { id: 'rose', name: 'Rose', light: '#FEE1EA', dark: '#DA7498', frame: '#501E31' },
  { id: 'marble', name: 'Marble', light: '#F1F1EE', dark: '#A7ACB0', frame: '#3B3F43' },
  { id: 'midnight', name: 'Midnight', light: '#8A9BC1', dark: '#324168', frame: '#10172d' },
  { id: 'amber', name: 'Amber', light: '#FFE6A0', dark: '#D18804', frame: '#4A2E00' },
  { id: 'mint', name: 'Mint', light: '#E8F6EE', dark: '#6ABD9F', frame: '#143D31' },
  { id: 'contrast', name: 'High contrast', light: '#FFFFFF', dark: '#5A5F66', frame: '#0D0E10' },
];

export const isBoardColorId = (id: unknown): id is BoardColorId => BOARD_COLORS.some((c) => c.id === id);

/** The chosen square colours, or null when the theme decides. */
export function getBoardColor(id: BoardColorId): BoardColor | null {
  return id === 'theme' ? null : (BOARD_COLORS.find((c) => c.id === id) ?? null);
}

/** The theme with the player's square colours applied to the flat board. */
export function getBoardTheme(themeId: ThemeId, boardColor: BoardColorId): ThemeConfig {
  const theme = THEMES[themeId];
  const color = getBoardColor(boardColor);
  if (!color) return theme;
  return {
    ...theme,
    board2dLight: color.light,
    board2dDark: color.dark,
    board2dFrame: color.frame,
    board2dCoordLight: color.frame,
    board2dCoordDark: color.light,
  };
}
