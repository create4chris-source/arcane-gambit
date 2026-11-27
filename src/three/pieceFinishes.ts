import * as THREE from 'three';
import type { PieceFinishId } from '../chess/types';

export interface PieceFinishBundle {
  id: PieceFinishId;
  whiteMap: THREE.CanvasTexture | null;
  blackMap: THREE.CanvasTexture | null;
  whiteEmissiveMap: THREE.CanvasTexture | null;
  blackEmissiveMap: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
  bumpScale: number;
  whiteColorHex: number;
  blackColorHex: number;
  whiteRoughness: number;
  blackRoughness: number;
  whiteMetalness: number;
  blackMetalness: number;
  whiteEmissiveHex: number;
  blackEmissiveHex: number;
  whiteEmissiveIntensity: number;
  blackEmissiveIntensity: number;
  whiteTrimHex: number;
  blackTrimHex: number;
  trimRoughness: number;
  trimMetalness: number;
  pulseSpeed: number;
  pulseAmplitude: number;
  dispose: () => void;
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeat = 2,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = Math.min(4, maxAnisotropy || 1);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws organic marble / mineral veins onto a 2D canvas.
 */
function paintMarbleCanvas(
  baseA: string,
  baseB: string,
  veinPrimary: string,
  veinSecondary: string,
  speckColor: string,
  seed: number,
): HTMLCanvasElement {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  const rand = seededRand(seed);

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, baseA);
  grad.addColorStop(0.55, baseB);
  grad.addColorStop(1, baseA);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Soft cloudy mineral patches
  for (let i = 0; i < 24; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 24 + rand() * 58;
    const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
    rg.addColorStop(0, i % 2 === 0 ? veinSecondary : baseA);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.16 + rand() * 0.16;
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sweeping jagged veins
  ctx.globalAlpha = 1;
  for (let v = 0; v < 14; v++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    const steps = 16;
    const angleBase = (rand() - 0.5) * 1.1 + 0.55;
    for (let s = 0; s < steps; s++) {
      const a = angleBase + (rand() - 0.5) * 0.9;
      x += Math.cos(a) * (10 + rand() * 14);
      y += Math.sin(a) * (10 + rand() * 14);
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = v % 3 === 0 ? veinSecondary : veinPrimary;
    ctx.lineWidth = v % 4 === 0 ? 2.1 : 0.9 + rand() * 1.1;
    ctx.globalAlpha = 0.25 + rand() * 0.38;
    ctx.stroke();
  }

  // Fine weathered mineral pits
  ctx.fillStyle = speckColor;
  for (let i = 0; i < 260; i++) {
    ctx.globalAlpha = 0.08 + rand() * 0.14;
    ctx.fillRect(rand() * size, rand() * size, 1.5, 1.5);
  }
  ctx.globalAlpha = 1;
  return canvas;
}

/**
 * Generates volcanic obsidian or arcane onyx cracked rock + matching emissive vein mask.
 */
function paintCrackedVeinsPair(
  rockBaseA: string,
  rockBaseB: string,
  veinCoreColor: string,
  veinGlowColor: string,
  seed: number,
): { albedo: HTMLCanvasElement; emissive: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const size = 256;
  const [albedo, aCtx] = makeCanvas(size);
  const [emissive, eCtx] = makeCanvas(size);
  const [bump, bCtx] = makeCanvas(size);
  const rand = seededRand(seed);

  // Rock albedo base
  const grad = aCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, rockBaseA);
  grad.addColorStop(0.5, rockBaseB);
  grad.addColorStop(1, rockBaseA);
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, size, size);

  // Dark emissive background
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  // Neutral grey bump base
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  // Subtle volcanic grain
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 2.5;
    aCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.16)';
    aCtx.fillRect(x, y, s, s);
    bCtx.fillStyle = i % 2 === 0 ? 'rgba(220,220,220,0.18)' : 'rgba(40,40,40,0.2)';
    bCtx.fillRect(x, y, s, s);
  }

  // Glowing branching fissures
  const drawBranch = (startX: number, startY: number, angle: number, segments: number, width: number) => {
    let x = startX;
    let y = startY;
    const pts: [number, number][] = [[x, y]];
    for (let s = 0; s < segments; s++) {
      angle += (rand() - 0.5) * 0.85;
      const step = 12 + rand() * 14;
      x += Math.cos(angle) * step;
      y += Math.sin(angle) * step;
      pts.push([x, y]);
    }

    // Soft outer glow on emissive map
    eCtx.save();
    eCtx.beginPath();
    eCtx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) eCtx.lineTo(pts[i][0], pts[i][1]);
    eCtx.strokeStyle = veinGlowColor;
    eCtx.lineWidth = width * 3.4;
    eCtx.lineCap = 'round';
    eCtx.lineJoin = 'round';
    eCtx.globalAlpha = 0.42;
    eCtx.stroke();

    // Hot glowing core
    eCtx.strokeStyle = veinCoreColor;
    eCtx.lineWidth = width;
    eCtx.globalAlpha = 0.96;
    eCtx.stroke();
    eCtx.restore();

    // Tinted crack on albedo
    aCtx.save();
    aCtx.beginPath();
    aCtx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) aCtx.lineTo(pts[i][0], pts[i][1]);
    aCtx.strokeStyle = veinGlowColor;
    aCtx.lineWidth = width * 1.4;
    aCtx.globalAlpha = 0.55;
    aCtx.stroke();
    aCtx.restore();

    // Recessed fissure on bump map
    bCtx.save();
    bCtx.beginPath();
    bCtx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) bCtx.lineTo(pts[i][0], pts[i][1]);
    bCtx.strokeStyle = '#181818';
    bCtx.lineWidth = width * 2.2;
    bCtx.globalAlpha = 0.85;
    bCtx.stroke();
    bCtx.restore();
  };

  for (let i = 0; i < 12; i++) {
    const sx = rand() * size;
    const sy = rand() * size;
    const ang = rand() * Math.PI * 2;
    drawBranch(sx, sy, ang, 10, 1.5 + rand() * 1.3);
    // Occasional fork
    if (i % 2 === 0) {
      drawBranch(sx, sy, ang + (rand() > 0.5 ? 0.95 : -0.95), 6, 1.0);
    }
  }

  return { albedo, emissive, bump };
}

/**
 * Generates brushed metallic / gold / silver micro-streaks + subtle engraving bump.
 */
function paintBrushedMetalCanvas(
  baseA: string,
  baseB: string,
  highlight: string,
  shadow: string,
  seed: number,
): { albedo: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const size = 256;
  const [albedo, aCtx] = makeCanvas(size);
  const [bump, bCtx] = makeCanvas(size);
  const rand = seededRand(seed);

  const grad = aCtx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, baseA);
  grad.addColorStop(0.5, baseB);
  grad.addColorStop(1, baseA);
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Horizontal lathe-turned brushed metal bands
  for (let i = 0; i < 340; i++) {
    const y = rand() * size;
    const h = 0.6 + rand() * 1.4;
    aCtx.fillStyle = i % 2 === 0 ? highlight : shadow;
    aCtx.globalAlpha = 0.06 + rand() * 0.14;
    aCtx.fillRect(0, y, size, h);

    bCtx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
    bCtx.globalAlpha = 0.14 + rand() * 0.18;
    bCtx.fillRect(0, y, size, h);
  }
  aCtx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  return { albedo, bump };
}

/**
 * Generates translucent-look imperial jade cloud mottling.
 */
function paintJadeCanvas(
  baseA: string,
  baseB: string,
  cloudLight: string,
  cloudDark: string,
  seed: number,
): HTMLCanvasElement {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  const rand = seededRand(seed);

  const grad = ctx.createRadialGradient(size * 0.45, size * 0.4, 16, size * 0.5, size * 0.5, size * 0.85);
  grad.addColorStop(0, baseA);
  grad.addColorStop(1, baseB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 36; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 48;
    const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
    rg.addColorStop(0, i % 3 === 0 ? cloudLight : cloudDark);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.24 + rand() * 0.22;
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Delicate luminous mineral threads
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 10; s++) {
      x += (rand() - 0.5) * 28;
      y += (rand() - 0.5) * 28;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = cloudLight;
    ctx.lineWidth = 0.9;
    ctx.globalAlpha = 0.28;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return canvas;
}

/**
 * Creates a soft radial dark arcane mist texture for Floor 5 "Fog of War" tiles.
 */
export function createFogMistTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size);
  const rand = seededRand(7741);

  ctx.clearRect(0, 0, size, size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size * 0.52);
  grad.addColorStop(0, 'rgba(12, 14, 24, 0.94)');
  grad.addColorStop(0.55, 'rgba(18, 21, 38, 0.86)');
  grad.addColorStop(0.85, 'rgba(26, 22, 48, 0.55)');
  grad.addColorStop(1, 'rgba(11, 13, 20, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle swirling violet-indigo mist wisps
  for (let i = 0; i < 16; i++) {
    const x = 20 + rand() * (size - 40);
    const y = 20 + rand() * (size - 40);
    const r = 12 + rand() * 24;
    const wg = ctx.createRadialGradient(x, y, 2, x, y, r);
    wg.addColorStop(0, i % 2 === 0 ? 'rgba(124, 92, 214, 0.24)' : 'rgba(65, 78, 128, 0.2)');
    wg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createPieceFinishBundle(
  finishId: PieceFinishId,
  maxAnisotropy: number,
): PieceFinishBundle | null {
  if (finishId === 'theme_default') return null;

  const ownedTextures: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    ownedTextures.push(t);
    return t;
  };
  const dispose = () => {
    for (const t of ownedTextures) t.dispose();
  };

  if (finishId === 'weathered_marble') {
    const whiteC = paintMarbleCanvas('#F0EAE0', '#DDD3C2', '#8B8175', '#B9AE9E', '#575046', 101);
    const blackC = paintMarbleCanvas('#282A33', '#191B22', '#757B8C', '#494E5C', '#0A0B0F', 202);
    const bumpC = paintMarbleCanvas('#888888', '#787878', '#525252', '#a8a8a8', '#303030', 303);

    return {
      id: finishId,
      whiteMap: track(finalizeTexture(whiteC, true, maxAnisotropy, 2)),
      blackMap: track(finalizeTexture(blackC, true, maxAnisotropy, 2)),
      whiteEmissiveMap: null,
      blackEmissiveMap: null,
      bumpMap: track(finalizeTexture(bumpC, false, maxAnisotropy, 2)),
      bumpScale: 0.012,
      whiteColorHex: 0xffffff,
      blackColorHex: 0xffffff,
      whiteRoughness: 0.34,
      blackRoughness: 0.28,
      whiteMetalness: 0.06,
      blackMetalness: 0.12,
      whiteEmissiveHex: 0x000000,
      blackEmissiveHex: 0x000000,
      whiteEmissiveIntensity: 0,
      blackEmissiveIntensity: 0,
      whiteTrimHex: 0xc9a86a,
      blackTrimHex: 0xb69558,
      trimRoughness: 0.3,
      trimMetalness: 0.78,
      pulseSpeed: 0,
      pulseAmplitude: 0,
      dispose,
    };
  }

  if (finishId === 'molten_obsidian') {
    // White: pale volcanic ash-quartz with glowing golden magma veins; Black: volcanic obsidian with fiery orange ember veins
    const whitePair = paintCrackedVeinsPair('#CFC4B6', '#AEA090', '#FFE499', '#FF9924', 404);
    const blackPair = paintCrackedVeinsPair('#1A1419', '#0F0B10', '#FFD27A', '#FF4D14', 505);

    return {
      id: finishId,
      whiteMap: track(finalizeTexture(whitePair.albedo, true, maxAnisotropy, 2)),
      blackMap: track(finalizeTexture(blackPair.albedo, true, maxAnisotropy, 2)),
      whiteEmissiveMap: track(finalizeTexture(whitePair.emissive, true, maxAnisotropy, 2)),
      blackEmissiveMap: track(finalizeTexture(blackPair.emissive, true, maxAnisotropy, 2)),
      bumpMap: track(finalizeTexture(blackPair.bump, false, maxAnisotropy, 2)),
      bumpScale: 0.018,
      whiteColorHex: 0xffffff,
      blackColorHex: 0xffffff,
      whiteRoughness: 0.38,
      blackRoughness: 0.22,
      whiteMetalness: 0.18,
      blackMetalness: 0.36,
      whiteEmissiveHex: 0xffa63b,
      blackEmissiveHex: 0xff5a18,
      whiteEmissiveIntensity: 0.85,
      blackEmissiveIntensity: 1.45,
      whiteTrimHex: 0xf4b942,
      blackTrimHex: 0xe86b24,
      trimRoughness: 0.22,
      trimMetalness: 0.88,
      pulseSpeed: 2.3,
      pulseAmplitude: 0.28,
      dispose,
    };
  }

  if (finishId === 'celestial_jade') {
    const whiteC = paintJadeCanvas('#D9F6EA', '#9CD9C1', '#F0FFF9', '#5CA88E', 606);
    const blackC = paintJadeCanvas('#1B6855', '#0D352B', '#3CC7A1', '#071E18', 707);

    return {
      id: finishId,
      whiteMap: track(finalizeTexture(whiteC, true, maxAnisotropy, 2)),
      blackMap: track(finalizeTexture(blackC, true, maxAnisotropy, 2)),
      whiteEmissiveMap: null,
      blackEmissiveMap: null,
      bumpMap: null,
      bumpScale: 0.004,
      whiteColorHex: 0xffffff,
      blackColorHex: 0xffffff,
      whiteRoughness: 0.16,
      blackRoughness: 0.14,
      whiteMetalness: 0.12,
      blackMetalness: 0.18,
      whiteEmissiveHex: 0x164a3c,
      blackEmissiveHex: 0x0b382c,
      whiteEmissiveIntensity: 0.16,
      blackEmissiveIntensity: 0.22,
      whiteTrimHex: 0xe6c35c,
      blackTrimHex: 0xd4af37,
      trimRoughness: 0.18,
      trimMetalness: 0.92,
      pulseSpeed: 0,
      pulseAmplitude: 0,
      dispose,
    };
  }

  if (finishId === 'astral_silver') {
    const whiteMetal = paintBrushedMetalCanvas('#EEF4FF', '#C5D4EA', '#FFFFFF', '#7D93B3', 808);
    const blackMetal = paintBrushedMetalCanvas('#324461', '#1D293D', '#7693BD', '#0E1522', 909);

    return {
      id: finishId,
      whiteMap: track(finalizeTexture(whiteMetal.albedo, true, maxAnisotropy, 2)),
      blackMap: track(finalizeTexture(blackMetal.albedo, true, maxAnisotropy, 2)),
      whiteEmissiveMap: null,
      blackEmissiveMap: null,
      bumpMap: track(finalizeTexture(whiteMetal.bump, false, maxAnisotropy, 2)),
      bumpScale: 0.008,
      whiteColorHex: 0xffffff,
      blackColorHex: 0xffffff,
      whiteRoughness: 0.18,
      blackRoughness: 0.22,
      whiteMetalness: 0.9,
      blackMetalness: 0.84,
      whiteEmissiveHex: 0x18263d,
      blackEmissiveHex: 0x0c1930,
      whiteEmissiveIntensity: 0.12,
      blackEmissiveIntensity: 0.14,
      whiteTrimHex: 0xf4f8ff,
      blackTrimHex: 0x8db6eb,
      trimRoughness: 0.14,
      trimMetalness: 0.96,
      pulseSpeed: 0,
      pulseAmplitude: 0,
      dispose,
    };
  }

  if (finishId === 'eclipse_onyx') {
    const whitePair = paintCrackedVeinsPair('#DFD7F0', '#BFB3DB', '#F2E7FF', '#A855F7', 1010);
    const blackPair = paintCrackedVeinsPair('#19142B', '#0E0B1A', '#E9D5FF', '#8B5CF6', 1111);

    return {
      id: finishId,
      whiteMap: track(finalizeTexture(whitePair.albedo, true, maxAnisotropy, 2)),
      blackMap: track(finalizeTexture(blackPair.albedo, true, maxAnisotropy, 2)),
      whiteEmissiveMap: track(finalizeTexture(whitePair.emissive, true, maxAnisotropy, 2)),
      blackEmissiveMap: track(finalizeTexture(blackPair.emissive, true, maxAnisotropy, 2)),
      bumpMap: track(finalizeTexture(blackPair.bump, false, maxAnisotropy, 2)),
      bumpScale: 0.014,
      whiteColorHex: 0xffffff,
      blackColorHex: 0xffffff,
      whiteRoughness: 0.26,
      blackRoughness: 0.2,
      whiteMetalness: 0.24,
      blackMetalness: 0.34,
      whiteEmissiveHex: 0xa78bfa,
      blackEmissiveHex: 0x8b5cf6,
      whiteEmissiveIntensity: 0.65,
      blackEmissiveIntensity: 1.25,
      whiteTrimHex: 0xe4d4ff,
      blackTrimHex: 0xc084fc,
      trimRoughness: 0.2,
      trimMetalness: 0.88,
      pulseSpeed: 1.8,
      pulseAmplitude: 0.24,
      dispose,
    };
  }

  // sovereign_gold — Floor 6 Grandmaster Archmage prestige finish
  const goldLight = paintBrushedMetalCanvas('#FFF2B8', '#E5BC4B', '#FFF9DC', '#B3851D', 1212);
  const goldDark = paintBrushedMetalCanvas('#4C3815', '#291D0A', '#B58A2B', '#140E05', 1313);

  return {
    id: finishId,
    whiteMap: track(finalizeTexture(goldLight.albedo, true, maxAnisotropy, 2)),
    blackMap: track(finalizeTexture(goldDark.albedo, true, maxAnisotropy, 2)),
    whiteEmissiveMap: null,
    blackEmissiveMap: null,
    bumpMap: track(finalizeTexture(goldLight.bump, false, maxAnisotropy, 2)),
    bumpScale: 0.007,
    whiteColorHex: 0xffffff,
    blackColorHex: 0xffffff,
    whiteRoughness: 0.15,
    blackRoughness: 0.2,
    whiteMetalness: 0.94,
    blackMetalness: 0.86,
    whiteEmissiveHex: 0x3b2a06,
    blackEmissiveHex: 0x241704,
    whiteEmissiveIntensity: 0.16,
    blackEmissiveIntensity: 0.12,
    whiteTrimHex: 0xfff0a8,
    blackTrimHex: 0xf4c842,
    trimRoughness: 0.12,
    trimMetalness: 0.98,
    pulseSpeed: 0,
    pulseAmplitude: 0,
    dispose,
  };
}
