import * as THREE from 'three';
import type { ThemeId } from '../chess/types';
import type { BoardColor } from '../services/themes';

export interface ThemeTextureBundle {
  lightTileMap: THREE.CanvasTexture;
  darkTileMap: THREE.CanvasTexture;
  stoneBumpMap: THREE.CanvasTexture;
  floorMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

function createNoiseCanvas(
  size: number,
  drawFn: (ctx: CanvasRenderingContext2D, size: number) => void,
  colorSpace: THREE.ColorSpace,
  maxAnisotropy: number,
  repeat = 1,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  drawFn(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = colorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper for consistent textures
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawStoneVeins(
  ctx: CanvasRenderingContext2D,
  size: number,
  baseHex: string,
  veinHex: string,
  grainAlpha: number,
  seed: number,
  isCardboard = false,
) {
  const rand = mulberry32(seed);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle organic tonal patches
  for (let i = 0; i < 40; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = (0.12 + rand() * 0.25) * size;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    const bright = rand() > 0.5;
    grad.addColorStop(0, bright ? `rgba(255,255,255,${grainAlpha * 0.5})` : `rgba(0,0,0,${grainAlpha * 0.5})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  if (isCardboard) {
    // Tactile craft paper fibers
    ctx.strokeStyle = veinHex;
    ctx.lineWidth = 1;
    for (let i = 0; i < 220; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 6 + rand() * 18;
      const ang = rand() * Math.PI * 2;
      ctx.globalAlpha = 0.08 + rand() * 0.12;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else {
    // Marble / Slate / Frosted Ice mineral veins
    ctx.strokeStyle = veinHex;
    for (let v = 0; v < 7; v++) {
      ctx.globalAlpha = 0.09 + rand() * 0.14;
      ctx.lineWidth = 0.8 + rand() * 2.2;
      ctx.beginPath();
      let x = rand() * size;
      let y = rand() * size;
      ctx.moveTo(x, y);
      for (let s = 0; s < 8; s++) {
        x += (rand() - 0.35) * (size * 0.22);
        y += (rand() - 0.35) * (size * 0.22);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Subtle carved bevel edge inset
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, size - 6, size - 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  ctx.strokeRect(7, 7, size - 14, size - 14);
}

/** Mixes a #RRGGBB colour towards black (amount below 0) or white (above 0). */
function shade(hex: string, amount: number): string {
  const target = amount < 0 ? 0 : 255;
  const mixed = [1, 3, 5].map((i) => {
    const value = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(value + (target - value) * Math.abs(amount)).toString(16).padStart(2, '0');
  });
  return `#${mixed.join('')}`;
}

export function createThemeTextures(
  themeId: ThemeId,
  maxAnisotropy: number,
  boardColor: BoardColor | null = null,
): ThemeTextureBundle {
  const isCardboard = themeId === 'cardboard';
  const themePalette =
    themeId === 'gothic'
      ? {
          lightBase: '#A9BCE6',
          lightVein: '#E8EEFF',
          darkBase: '#1B3A8A',
          darkVein: '#C9973A',
          floorBase: '#0A1230',
          floorLine: '#16224A',
        }
      : themeId === 'ice'
        ? {
            lightBase: '#C2DBEE',
            lightVein: '#7AA8CC',
            darkBase: '#1C3557',
            darkVein: '#4AA8D8',
            floorBase: '#0C1729',
            floorLine: '#1A3152',
          }
        : {
            lightBase: '#DFD0B7',
            lightVein: '#9B876C',
            darkBase: '#7B6854',
            darkVein: '#4C3F31',
            floorBase: '#26211D',
            floorLine: '#38302A',
          };

  const palette = boardColor
    ? {
        ...themePalette,
        // The room is lit warmly and brightly, so the squares start a little darker than on the flat board
        lightBase: shade(boardColor.light, -0.12),
        lightVein: shade(boardColor.light, -0.42),
        darkBase: shade(boardColor.dark, -0.3),
        darkVein: shade(boardColor.dark, 0.12),
      }
    : themePalette;

  const lightTileMap = createNoiseCanvas(
    256,
    (ctx, s) => drawStoneVeins(ctx, s, palette.lightBase, palette.lightVein, 0.14, 101, isCardboard),
    THREE.SRGBColorSpace,
    maxAnisotropy,
  );

  const darkTileMap = createNoiseCanvas(
    256,
    (ctx, s) => drawStoneVeins(ctx, s, palette.darkBase, palette.darkVein, 0.16, 202, isCardboard),
    THREE.SRGBColorSpace,
    maxAnisotropy,
  );

  // Grayscale linear micro-relief bump map
  const stoneBumpMap = createNoiseCanvas(
    256,
    (ctx, s) => {
      const rand = mulberry32(303);
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 650; i++) {
        const v = Math.floor(105 + rand() * 50);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 5, 2 + rand() * 5);
      }
    },
    THREE.NoColorSpace,
    maxAnisotropy,
  );

  // Cathedral flagstone / frozen tiles / studio craft floor
  const floorMap = createNoiseCanvas(
    512,
    (ctx, s) => {
      const rand = mulberry32(404);
      ctx.fillStyle = palette.floorBase;
      ctx.fillRect(0, 0, s, s);
      const grid = 4;
      const step = s / grid;
      for (let gx = 0; gx < grid; gx++) {
        for (let gy = 0; gy < grid; gy++) {
          const shade = (rand() - 0.5) * 14;
          ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade / 260})` : `rgba(0,0,0,${-shade / 180})`;
          ctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);
        }
      }
      ctx.strokeStyle = palette.floorLine;
      ctx.lineWidth = 3;
      for (let i = 0; i <= grid; i++) {
        ctx.beginPath();
        ctx.moveTo(i * step, 0);
        ctx.lineTo(i * step, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * step);
        ctx.lineTo(s, i * step);
        ctx.stroke();
      }
    },
    THREE.SRGBColorSpace,
    maxAnisotropy,
    7,
  );

  // Soft radial contact shadow map beneath pieces
  const contactShadowMap = createNoiseCanvas(
    128,
    (ctx, s) => {
      const half = s / 2;
      const grad = ctx.createRadialGradient(half, half, half * 0.15, half, half, half * 0.92);
      grad.addColorStop(0, 'rgba(0,0,0,0.65)');
      grad.addColorStop(0.55, 'rgba(0,0,0,0.32)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
    },
    THREE.SRGBColorSpace,
    maxAnisotropy,
  );

  return {
    lightTileMap,
    darkTileMap,
    stoneBumpMap,
    floorMap,
    contactShadowMap,
    dispose: () => {
      lightTileMap.dispose();
      darkTileMap.dispose();
      stoneBumpMap.dispose();
      floorMap.dispose();
      contactShadowMap.dispose();
    },
  };
}
