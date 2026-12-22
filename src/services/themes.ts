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
    subtitle: 'Obsidian slate, weathered gold & amber torchlight',
    swatchColors: ['#1C202E', '#C9B896', '#D4AF37'],
    board2dLight: '#C9BEA7',
    board2dDark: '#363C4E',
    board2dFrame: '#161A26',
    board2dCoordLight: '#363C4E',
    board2dCoordDark: '#C9BEA7',
    board2dLastMove: 'rgba(217, 155, 56, 0.34)',
    board2dSelected: 'rgba(212, 175, 55, 0.42)',
    piece2dWhiteFill: '#F4EFE4',
    piece2dWhiteStroke: '#1D212F',
    piece2dBlackFill: '#1B1F2D',
    piece2dBlackStroke: '#D4AF37',
    bg3dHex: 0x0b0d14,
    fogHex: 0x0b0d14,
    floorHex: 0x11141e,
    frameHex: 0x191d2a,
    trimHex: 0xd4af37,
    tileLightHex: 0xbeb39b,
    tileDarkHex: 0x262b3a,
    whitePieceHex: 0xd8ccb5,
    whitePieceTrimHex: 0xd4af37,
    whiteRoughness: 0.42,
    whiteMetalness: 0.1,
    blackPieceHex: 0x1d2230,
    blackPieceTrimHex: 0xc99c38,
    blackRoughness: 0.3,
    blackMetalness: 0.32,
    keyLightHex: 0xffd29d,
    keyLightIntensity: 1.85,
    rimLightHex: 0x6b92d6,
    rimLightIntensity: 1.35,
    hemiSkyHex: 0x7b95c4,
    hemiGroundHex: 0x231a12,
    hemiIntensity: 0.72,
    torchHex: 0xff9436,
    torchIntensity: 3.4,
    particleHex: 0xe2c36b,
    accentHex: '#D4AF37',
  },
  ice: {
    id: 'ice',
    name: 'Arcane Ice',
    subtitle: 'Frosted sapphire, silver runes & pale cyan glow',
    swatchColors: ['#162642', '#BFD6E8', '#5EEAD4'],
    board2dLight: '#CFE2F0',
    board2dDark: '#233B5E',
    board2dFrame: '#0E192B',
    board2dCoordLight: '#233B5E',
    board2dCoordDark: '#CFE2F0',
    board2dLastMove: 'rgba(218, 160, 66, 0.30)',
    board2dSelected: 'rgba(212, 175, 55, 0.42)',
    piece2dWhiteFill: '#EFF8FF',
    piece2dWhiteStroke: '#152C4A',
    piece2dBlackFill: '#12223B',
    piece2dBlackStroke: '#7DD3FC',
    bg3dHex: 0x07101d,
    fogHex: 0x07101d,
    floorHex: 0x0d1a2e,
    frameHex: 0x132642,
    trimHex: 0xa7c7e7,
    tileLightHex: 0xb9d3e8,
    tileDarkHex: 0x1c3557,
    whitePieceHex: 0xdef0fc,
    whitePieceTrimHex: 0x7dd3fc,
    whiteRoughness: 0.18,
    whiteMetalness: 0.18,
    blackPieceHex: 0x132744,
    blackPieceTrimHex: 0x94b8db,
    blackRoughness: 0.22,
    blackMetalness: 0.48,
    keyLightHex: 0xdff4ff,
    keyLightIntensity: 2.2,
    rimLightHex: 0x4ad8e8,
    rimLightIntensity: 1.6,
    hemiSkyHex: 0x8cc9f0,
    hemiGroundHex: 0x0d1c33,
    hemiIntensity: 0.82,
    torchHex: 0x38d9f5,
    torchIntensity: 3.1,
    particleHex: 0x7dd3fc,
    accentHex: '#38BDF8',
  },
  cardboard: {
    id: 'cardboard',
    name: 'Tactile Cardboard',
    subtitle: 'Warm craft paper, charcoal ink & studio daylight',
    swatchColors: ['#D8C7AC', '#3D3731', '#B57B3B'],
    board2dLight: '#E6DAC4',
    board2dDark: '#877561',
    board2dFrame: '#3A322B',
    board2dCoordLight: '#5C4E3F',
    board2dCoordDark: '#EFE6D5',
    board2dLastMove: 'rgba(206, 142, 48, 0.34)',
    board2dSelected: 'rgba(212, 175, 55, 0.44)',
    piece2dWhiteFill: '#FAF5EB',
    piece2dWhiteStroke: '#2E2822',
    piece2dBlackFill: '#2E2924',
    piece2dBlackStroke: '#E6DAC4',
    bg3dHex: 0x1c1916,
    fogHex: 0x1c1916,
    floorHex: 0x26211d,
    frameHex: 0x453b31,
    trimHex: 0xc29b6b,
    tileLightHex: 0xdcccb2,
    tileDarkHex: 0x766451,
    whitePieceHex: 0xf0e5d1,
    whitePieceTrimHex: 0xb38a57,
    whiteRoughness: 0.82,
    whiteMetalness: 0.03,
    blackPieceHex: 0x352f29,
    blackPieceTrimHex: 0xbda588,
    blackRoughness: 0.85,
    blackMetalness: 0.05,
    keyLightHex: 0xfff5e4,
    keyLightIntensity: 2.4,
    rimLightHex: 0xd6c7b2,
    rimLightIntensity: 0.9,
    hemiSkyHex: 0xf2e8d8,
    hemiGroundHex: 0x3d352c,
    hemiIntensity: 0.92,
    torchHex: 0xffe0b2,
    torchIntensity: 1.6,
    particleHex: 0xd8c29d,
    accentHex: '#D4A359',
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
  { id: 'green', name: 'Tournament green', light: '#EBECD0', dark: '#6E9150', frame: '#2B3A22' },
  { id: 'walnut', name: 'Walnut', light: '#EFD9B4', dark: '#A9774F', frame: '#3E2818' },
  { id: 'blue', name: 'Blue', light: '#E2E8F0', dark: '#6487AB', frame: '#1E3148' },
  { id: 'sand', name: 'Sandstone', light: '#F0E4CC', dark: '#C1A27A', frame: '#4B3B27' },
  { id: 'grey', name: 'Slate', light: '#D9DCE1', dark: '#7C8593', frame: '#2A2F38' },
  { id: 'purple', name: 'Amethyst', light: '#E9E0F3', dark: '#8268AB', frame: '#2D2142' },
  { id: 'emerald', name: 'Emerald', light: '#D8EBDD', dark: '#2F7A59', frame: '#12301F' },
  { id: 'cherry', name: 'Cherry', light: '#F3DDD3', dark: '#A8503F', frame: '#3D1A14' },
  { id: 'ocean', name: 'Ocean', light: '#CFE6EA', dark: '#2E7C8C', frame: '#10323A' },
  { id: 'rose', name: 'Rose', light: '#F9E3EA', dark: '#CC7F98', frame: '#4A2431' },
  { id: 'marble', name: 'Marble', light: '#F1F1EE', dark: '#A7ACB0', frame: '#3B3F43' },
  { id: 'midnight', name: 'Midnight', light: '#8E9BB8', dark: '#36425F', frame: '#121828' },
  { id: 'amber', name: 'Amber', light: '#FAE7B0', dark: '#CC8B2D', frame: '#46300E' },
  { id: 'mint', name: 'Mint', light: '#E8F6EE', dark: '#7DB9A2', frame: '#1F3B32' },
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
