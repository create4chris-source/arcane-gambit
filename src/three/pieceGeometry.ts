import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Color, PieceSymbol } from 'chess.js';
import { CARVED_HEADS } from './carvedHeads';

export interface PieceGeometryLibrary {
  geometries: THREE.BufferGeometry[];
  buildPieceMesh: (
    type: PieceSymbol,
    color: Color,
    bodyMat: THREE.Material,
    trimMat: THREE.Material,
    contactShadowMat: THREE.Material,
  ) => THREE.Group;
  dispose: () => void;
}

type Point = [radius: number, height: number];

/**
 * Tall pieces hide the square behind them, so every stem is shortened while the head keeps its size:
 * between the two heights the stem loses the third number.
 */
const STEMS: Record<PieceSymbol, [from: number, to: number, cut: number]> = {
  p: [0.24, 0.7, 0.16],
  r: [0.3, 0.94, 0.3],
  n: [0, 1.6, 0.22],
  b: [0.3, 0.96, 0.44],
  q: [0.3, 1.2, 0.58],
  k: [0.3, 1.26, 0.68],
};

function shortenStem(geo: THREE.BufferGeometry, type: PieceSymbol) {
  const [from, to, cut] = STEMS[type];
  const position = geo.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    if (y > from) position.setY(i, y >= to ? y - cut : from + ((y - from) * (to - from - cut)) / (to - from));
  }
}

// The shapes are modelled about one square wide; this sets them on the board with room around the foot
const WIDTH = 0.8;
const HEIGHT = 0.7;
const KNIGHT_TURN = Math.PI / 2 - 0.6;

/** A smooth line through the points. The same point twice makes a crisp edge. */
function smoothLine(points: Point[], steps: number): THREE.Vector2[] {
  const p = points.map(([x, y]) => new THREE.Vector2(x, y));
  const line: THREE.Vector2[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b] = [p[i], p[i + 1]];
    if (a.equals(b)) continue;
    const before = i > 0 && !p[i - 1].equals(a) ? p[i - 1] : a.clone().multiplyScalar(2).sub(b);
    const after = i + 2 < p.length && !p[i + 2].equals(b) ? p[i + 2] : b.clone().multiplyScalar(2).sub(a);
    const at = (t: number, k: 'x' | 'y') =>
      0.5 *
      (2 * a[k] +
        (b[k] - before[k]) * t +
        (2 * before[k] - 5 * a[k] + 4 * b[k] - after[k]) * t * t +
        (3 * a[k] - before[k] - 3 * b[k] + after[k]) * t ** 3);
    for (let s = 0; s < steps; s++) line.push(new THREE.Vector2(Math.max(0, at(s / steps, 'x')), at(s / steps, 'y')));
    // The edge is only crisp when both sides have their own normals there
    if (i + 2 < p.length && p[i + 2].equals(b)) line.push(b.clone(), b.clone());
  }
  line.push(p[p.length - 1]);
  return line;
}

const turned = (points: Point[], steps = 4, segments = 40) => new THREE.LatheGeometry(smoothLine(points, steps), segments);

const ring = (height: number, radius: number, thickness: number) =>
  new THREE.TorusGeometry(radius, thickness, 8, 40).rotateX(Math.PI / 2).translate(0, height, 0);

const ball = (radius: number, x: number, y: number, z: number, detail = 14) =>
  new THREE.SphereGeometry(radius, detail * 2, detail).translate(x, y, z);

function carved(packed: string): THREE.BufferGeometry {
  const bytes = Uint8Array.from(atob(packed), (c) => c.charCodeAt(0));
  const [vertices, corners] = new Uint32Array(bytes.buffer, 0, 2);
  const positions = Float32Array.from(new Int16Array(bytes.buffer, 8, vertices * 3), (n) => n / 8000);
  const index = new Uint16Array(bytes.buffer, 8 + vertices * 6, corners);
  const normals = Float32Array.from(new Int8Array(bytes.buffer, 8 + vertices * 6 + corners * 2, vertices * 3), (n) => n / 120);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from({ length: vertices * 2 }, (_, i) => positions[Math.floor(i / 2) * 3 + (i % 2)]), 2));
  geo.setIndex(new THREE.BufferAttribute(Uint16Array.from(index), 1));
  return geo;
}

const FOOT: Point[] = [[0, 0], [0.47, 0], [0.47, 0], [0.49, 0.03], [0.49, 0.09], [0.47, 0.125], [0.47, 0.125], [0.435, 0.135], [0.42, 0.175], [0.4, 0.24]];

/** The same six pieces as in the pictures of the flat board: a stone body and its gold fittings. */
function modelPiece(type: PieceSymbol): { body: THREE.BufferGeometry[]; trim: THREE.BufferGeometry[] } {
  const footRing = ring(0.128, 0.445, 0.03);
  switch (type) {
    case 'p':
      return {
        body: [
          turned([[0, 0], [0.42, 0], [0.42, 0], [0.44, 0.03], [0.44, 0.085], [0.42, 0.12], [0.42, 0.12], [0.385, 0.13], [0.36, 0.19], [0.27, 0.33], [0.19, 0.5], [0.155, 0.66], [0.17, 0.74]]),
          ball(0.235, 0, 1, 0),
        ],
        trim: [ring(0.128, 0.4, 0.03), turned([[0.17, 0.73], [0.265, 0.755], [0.265, 0.785], [0.17, 0.82], [0, 0.82]])],
      };
    case 'r':
      return {
        body: [turned([...FOOT, [0.33, 0.36], [0.275, 0.52], [0.255, 0.8], [0.27, 0.98]]), carved(CARVED_HEADS.r)],
        trim: [footRing, turned([[0.27, 0.97], [0.345, 0.995], [0.345, 1.03], [0.29, 1.06]]), ring(1.125, 0.362, 0.018)],
      };
    case 'n':
      return {
        body: [turned([...FOOT, [0.375, 0.3], [0.36, 0.35]]), carved(CARVED_HEADS.n)],
        trim: [footRing, turned([[0.36, 0.34], [0.405, 0.36], [0.405, 0.395], [0.35, 0.42], [0, 0.42]])],
      };
    case 'b':
      return {
        body: [turned([...FOOT, [0.31, 0.38], [0.225, 0.58], [0.175, 0.82], [0.185, 1]]), carved(CARVED_HEADS.b)],
        trim: [
          footRing,
          turned([[0.185, 0.99], [0.3, 1.02], [0.3, 1.055], [0.2, 1.09], [0.2, 1.09], [0.235, 1.115], [0.235, 1.135], [0.17, 1.16]]),
          ball(0.066, 0, 1.755, 0, 9),
        ],
      };
    case 'q':
      return {
        body: [
          turned([...FOOT, [0.33, 0.36], [0.245, 0.58], [0.195, 0.86], [0.185, 1.1], [0.2, 1.24]]),
          turned([[0.17, 1.4], [0.2, 1.5], [0.265, 1.64], [0.345, 1.8], [0.345, 1.8], [0.33, 1.815], [0.27, 1.8], [0.2, 1.74]]),
          turned([[0.22, 1.735], [0.17, 1.83], [0.06, 1.88], [0, 1.885]]),
        ],
        trim: [
          footRing,
          ring(0.265, 0.385, 0.017),
          turned([[0.2, 1.23], [0.325, 1.26], [0.325, 1.3], [0.21, 1.335], [0.21, 1.335], [0.25, 1.36], [0.25, 1.385], [0.18, 1.41]]),
          ...Array.from({ length: 9 }, (_, i) => {
            const angle = (2 * Math.PI * (i + 0.5)) / 9;
            return ball(0.047, 0.318 * Math.cos(angle), 1.835, 0.318 * Math.sin(angle), 6);
          }),
          ball(0.072, 0, 1.935, 0, 9),
        ],
      };
    case 'k':
      return {
        body: [
          turned([...FOOT, [0.34, 0.36], [0.265, 0.58], [0.215, 0.88], [0.205, 1.14], [0.22, 1.3]]),
          turned([[0.19, 1.46], [0.215, 1.55], [0.275, 1.72], [0.325, 1.86], [0.325, 1.86], [0.315, 1.885], [0.24, 1.93], [0.1, 1.975], [0, 1.985]]),
        ],
        trim: [
          footRing,
          ring(0.265, 0.385, 0.017),
          turned([[0.22, 1.29], [0.345, 1.32], [0.345, 1.36], [0.23, 1.395], [0.23, 1.395], [0.27, 1.42], [0.27, 1.445], [0.2, 1.47]]),
          ring(1.865, 0.318, 0.022),
          ball(0.055, 0, 2, 0, 8),
          new THREE.BoxGeometry(0.085, 0.32, 0.07).translate(0, 2.17, 0),
          new THREE.BoxGeometry(0.245, 0.085, 0.07).translate(0, 2.195, 0),
        ],
      };
  }
}

/**
 * The 3D chess set. Every piece is a THREE.Group that stands on y = 0,
 * with one mesh for the stone and one for the gold.
 */
export function createPieceGeometryLibrary(): PieceGeometryLibrary {
  const geometries: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // Contact shadow disc (y = 0.008 above tile surface)
  const shadowDiscGeo = track(new THREE.CircleGeometry(0.42, 20));
  shadowDiscGeo.rotateX(-Math.PI / 2);

  function merge(type: PieceSymbol, parts: THREE.BufferGeometry[], turn: number): THREE.BufferGeometry {
    const merged = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    shortenStem(merged, type);
    return track(merged.rotateY(turn).scale(WIDTH, HEIGHT, WIDTH));
  }

  const mergedPieces = new Map<string, { body: THREE.BufferGeometry; trim: THREE.BufferGeometry }>();

  function getMergedPiece(type: PieceSymbol, color: Color) {
    const key = type === 'n' ? type + color : type; // only the knight faces a direction
    let merged = mergedPieces.get(key);
    if (!merged) {
      const { body, trim } = modelPiece(type);
      // Knights look at the other side, turned a little so their profile can be seen from behind
      const turn = type !== 'n' ? 0 : KNIGHT_TURN + (color === 'w' ? 0 : Math.PI);
      merged = { body: merge(type, body, turn), trim: merge(type, trim, turn) };
      mergedPieces.set(key, merged);
    }
    return merged;
  }

  function buildPieceMesh(
    type: PieceSymbol,
    color: Color,
    bodyMat: THREE.Material,
    trimMat: THREE.Material,
    contactShadowMat: THREE.Material,
  ): THREE.Group {
    const group = new THREE.Group();
    group.userData = { pieceType: type, pieceColor: color };

    // Grounded contact shadow disc
    const shadow = new THREE.Mesh(shadowDiscGeo, contactShadowMat);
    shadow.position.y = 0.008;
    shadow.renderOrder = 1;
    group.add(shadow);
    group.userData.shadowMesh = shadow;

    const { body, trim } = getMergedPiece(type, color);
    for (const mesh of [new THREE.Mesh(body, bodyMat), new THREE.Mesh(trim, trimMat)]) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }

  return {
    geometries,
    buildPieceMesh,
    dispose: () => {
      for (const g of geometries) g.dispose();
    },
  };
}
