import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import {
  CLASSIFICATION_META,
  type MoveClassification,
  type ThemeId,
  type ThreatInfo,
} from '../chess/types';
import { THEMES } from '../services/themes';
import { createPieceGeometryLibrary, type PieceGeometryLibrary } from '../three/pieceGeometry';
import { createThemeTextures, type ThemeTextureBundle } from '../three/proceduralTextures';

const FILES = 'abcdefgh';

// Pre-allocated scratch math objects outside requestAnimationFrame (Zero GC in render loop!)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3Proj = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scaleVec = new THREE.Vector3();
const _euler = new THREE.Euler();
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

function squareToWorld(sq: Square, out: THREE.Vector3, y = 0): THREE.Vector3 {
  const file = sq.charCodeAt(0) - 97; // 0..7 (a..h)
  const rank = parseInt(sq[1], 10) - 1; // 0..7 (1..8)
  const x = file - 3.5;
  const z = 3.5 - rank;
  return out.set(x, y, z);
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface LastMoveVisual {
  from: Square;
  to: Square;
  captured?: boolean;
  isCheck?: boolean;
  isCheckmate?: boolean;
  piece?: PieceSymbol;
  classification?: MoveClassification;
  nonce: number;
}

export interface ChessScene3DProps {
  fen: string;
  orientation: Color;
  themeId: ThemeId;
  selectedSquare: Square | null;
  legalTargetSquares: Square[];
  captureTargetSquares: Square[];
  lastMove: LastMoveVisual | null;
  threatRadarEnabled: boolean;
  threats: ThreatInfo;
  bestMoveArrow: { from: Square; to: Square } | null;
  isTitleMode: boolean;
  resetCameraNonce: number;
  onSquareClick: (sq: Square) => void;
}

interface PieceAnim {
  group: THREE.Group;
  from: THREE.Vector3;
  to: THREE.Vector3;
  progress: number;
  duration: number;
  arcHeight: number;
}

interface ParticleState {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
  maxLife: number;
  scale: number;
}

export const ChessScene3D: React.FC<ChessScene3DProps> = ({
  fen,
  orientation,
  themeId,
  selectedSquare,
  legalTargetSquares,
  captureTargetSquares,
  lastMove,
  threatRadarEnabled,
  threats,
  bestMoveArrow,
  isTitleMode,
  resetCameraNonce,
  onSquareClick,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [badgeScreenPos, setBadgeScreenPos] = useState<{
    x: number;
    y: number;
    visible: boolean;
  }>({ x: 0, y: 0, visible: false });
  const [webglError, setWebglError] = useState(false);

  // Refs for callbacks & reactive props so the WebGLRenderer mounts ONCE and never tears down!
  const onSquareClickRef = useRef(onSquareClick);
  onSquareClickRef.current = onSquareClick;

  const stateRef = useRef({
    fen,
    orientation,
    themeId,
    selectedSquare,
    legalTargetSquares,
    captureTargetSquares,
    lastMove,
    threatRadarEnabled,
    threats,
    bestMoveArrow,
    isTitleMode,
  });
  stateRef.current = {
    fen,
    orientation,
    themeId,
    selectedSquare,
    legalTargetSquares,
    captureTargetSquares,
    lastMove,
    threatRadarEnabled,
    threats,
    bestMoveArrow,
    isTitleMode,
  };

  // Internal imperative scene controller ref
  const controllerRef = useRef<{
    syncBoard: () => void;
    syncHighlights: () => void;
    applyTheme: (id: ThemeId) => void;
    resetCamera: (orient: Color, instant?: boolean) => void;
    triggerMoveEffects: (mv: LastMoveVisual) => void;
    requestRender: () => void;
  } | null>(null);

  // Mount WebGLRenderer + Scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Mandatory studio environment reflection (RoomEnvironment) for metallic gold/silver/stone sheen
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 6.2;
    controls.maxDistance = 17.5;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI / 2.22;
    controls.target.set(0, 0.25, 0);

    // Lighting rig (Warm Key + Cool Moonlight Rim + Hemisphere Fill + 4 Corner Torch PointLights)
    const hemiLight = new THREE.HemisphereLight(0x7b95c4, 0x231a12, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffd29d, 2.35);
    keyLight.position.set(6.5, 11.5, 6.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6b92d6, 1.35);
    rimLight.position.set(-7.5, 6.5, -7.5);
    scene.add(rimLight);

    const cornerCoords: [number, number][] = [
      [-4.65, -4.65],
      [4.65, -4.65],
      [-4.65, 4.65],
      [4.65, 4.65],
    ];
    const torchLights: THREE.PointLight[] = [];
    const torchFlameMeshes: THREE.Mesh[] = [];
    const brazierGroup = new THREE.Group();
    scene.add(brazierGroup);

    const sharedDisposables: (THREE.BufferGeometry | THREE.Material)[] = [];
    const trackDisp = <T extends THREE.BufferGeometry | THREE.Material>(obj: T): T => {
      sharedDisposables.push(obj);
      return obj;
    };

    // Cathedral stone floor
    const floorGeo = trackDisp(new THREE.PlaneGeometry(64, 64));
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.85,
        metalness: 0.08,
      }),
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.46;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Stepped Board Plinth + Ornate Rim
    const boardGroup = new THREE.Group();
    scene.add(boardGroup);

    const frameMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0x191d2a,
        roughness: 0.55,
        metalness: 0.28,
      }),
    );
    const trimMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        roughness: 0.25,
        metalness: 0.85,
      }),
    );

    const plinthLower = new THREE.Mesh(
      trackDisp(new THREE.BoxGeometry(9.6, 0.24, 9.6)),
      frameMat,
    );
    plinthLower.position.y = -0.39;
    plinthLower.receiveShadow = true;
    boardGroup.add(plinthLower);

    const plinthUpper = new THREE.Mesh(
      trackDisp(new THREE.BoxGeometry(8.95, 0.22, 8.95)),
      frameMat,
    );
    plinthUpper.position.y = -0.17;
    plinthUpper.receiveShadow = true;
    boardGroup.add(plinthUpper);

    // Metallic rim rails framing the 8x8 playing field
    const railLongGeo = trackDisp(new THREE.BoxGeometry(8.34, 0.055, 0.14));
    const railSideGeo = trackDisp(new THREE.BoxGeometry(0.14, 0.055, 8.06));
    const railN = new THREE.Mesh(railLongGeo, trimMat);
    railN.position.set(0, 0.015, -4.1);
    const railS = new THREE.Mesh(railLongGeo, trimMat);
    railS.position.set(0, 0.015, 4.1);
    const railW = new THREE.Mesh(railSideGeo, trimMat);
    railW.position.set(-4.1, 0.015, 0);
    const railE = new THREE.Mesh(railSideGeo, trimMat);
    railE.position.set(4.1, 0.015, 0);
    boardGroup.add(railN, railS, railW, railE);

    // 4 Corner Torch Braziers / Arcane Obelisks
    const pillarGeo = trackDisp(new THREE.CylinderGeometry(0.18, 0.28, 0.72, 8));
    const bowlGeo = trackDisp(new THREE.CylinderGeometry(0.28, 0.16, 0.18, 8));
    const flameGeo = trackDisp(new THREE.OctahedronGeometry(0.13, 1));
    const flameMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xffb85c,
      }),
    );

    for (const [cx, cz] of cornerCoords) {
      const p = new THREE.Mesh(pillarGeo, frameMat);
      p.position.set(cx, -0.06, cz);
      p.castShadow = true;
      p.receiveShadow = true;
      brazierGroup.add(p);

      const bowl = new THREE.Mesh(bowlGeo, trimMat);
      bowl.position.set(cx, 0.36, cz);
      brazierGroup.add(bowl);

      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(cx, 0.54, cz);
      brazierGroup.add(flame);
      torchFlameMeshes.push(flame);

      const light = new THREE.PointLight(0xff9436, 3.2, 8.5, 2);
      light.position.set(cx, 0.85, cz);
      scene.add(light);
      torchLights.push(light);
    }

    // 64 Board Tiles + Invisible Raycast Hitboxes
    const tileGeo = trackDisp(new THREE.BoxGeometry(0.985, 0.08, 0.985));
    const lightTileMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.44,
        metalness: 0.06,
      }),
    );
    const darkTileMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.4,
        metalness: 0.12,
      }),
    );

    const hitGeo = trackDisp(new THREE.PlaneGeometry(1, 1));
    hitGeo.rotateX(-Math.PI / 2);
    const hitMat = trackDisp(new THREE.MeshBasicMaterial({ visible: false }));
    const hitTargets: THREE.Mesh[] = [];

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sqName = (FILES[c] + String(r + 1)) as Square;
        const isLight = (r + c) % 2 === 1;
        const tile = new THREE.Mesh(tileGeo, isLight ? lightTileMat : darkTileMat);
        squareToWorld(sqName, tile.position, -0.04);
        tile.receiveShadow = true;
        boardGroup.add(tile);

        const hit = new THREE.Mesh(hitGeo, hitMat);
        squareToWorld(sqName, hit.position, 0.01);
        hit.userData = { square: sqName };
        boardGroup.add(hit);
        hitTargets.push(hit);
      }
    }

    // Highlight overlays group (selection, last move, legal dots, captures, threat radar, best move arrow)
    const highlightGroup = new THREE.Group();
    scene.add(highlightGroup);

    const sqOverlayGeo = trackDisp(new THREE.PlaneGeometry(0.94, 0.94));
    sqOverlayGeo.rotateX(-Math.PI / 2);
    const legalDotGeo = trackDisp(new THREE.CircleGeometry(0.15, 20));
    legalDotGeo.rotateX(-Math.PI / 2);
    const ringGeo = trackDisp(new THREE.RingGeometry(0.35, 0.44, 28));
    ringGeo.rotateX(-Math.PI / 2);

    const matSelected = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    );
    const matLastMove = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      }),
    );
    const matLegalDot = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    const matCaptureRing = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xe58f2a,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    const matThreatRing = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xca3431,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    );
    const matCheckSq = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xca3431,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      }),
    );
    const matArrow = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0x96bc4b,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      }),
    );

    // Piece Materials & Geometry Library
    const pieceLib: PieceGeometryLibrary = createPieceGeometryLibrary();
    const whiteBodyMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xe6decb,
        roughness: 0.34,
        metalness: 0.12,
      }),
    );
    const whiteTrimMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        roughness: 0.24,
        metalness: 0.84,
      }),
    );
    const blackBodyMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0x1d2230,
        roughness: 0.28,
        metalness: 0.32,
      }),
    );
    const blackTrimMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xc99c38,
        roughness: 0.26,
        metalness: 0.8,
      }),
    );
    const contactShadowMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );

    const piecesGroup = new THREE.Group();
    scene.add(piecesGroup);
    const pieceMeshes = new Map<Square, THREE.Group>();
    const activeAnims: PieceAnim[] = [];

    // Zero-GC Pooled Particle System (InstancedMesh of 48 shards/sparkles)
    const PARTICLE_COUNT = 48;
    const shardGeo = trackDisp(new THREE.OctahedronGeometry(0.085, 0));
    const shardMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xe2c36b,
        roughness: 0.3,
        metalness: 0.65,
        emissive: 0x443311,
        emissiveIntensity: 0.45,
      }),
    );
    const particleMesh = new THREE.InstancedMesh(shardGeo, shardMat, PARTICLE_COUNT);
    particleMesh.frustumCulled = false;
    scene.add(particleMesh);

    const particles: ParticleState[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      active: false,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      rot: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      life: 0,
      maxLife: 1,
      scale: 0,
    }));

    // Initialize all instances to scale 0
    _scaleVec.set(0, 0, 0);
    _mat4.compose(_vec3A.set(0, -10, 0), _quat.identity(), _scaleVec);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particleMesh.setMatrixAt(i, _mat4);
    }
    particleMesh.instanceMatrix.needsUpdate = true;

    let activeParticleCount = 0;
    let cameraTrauma = 0;
    let desiredCamPos: THREE.Vector3 | null = null;
    let desiredCamTarget: THREE.Vector3 | null = null;
    let currentTextures: ThemeTextureBundle | null = null;

    function spawnBurst(sq: Square, colorHex: number, count: number, upwardBoost: number) {
      shardMat.color.setHex(colorHex);
      shardMat.emissive.setHex(colorHex);
      shardMat.emissiveIntensity = upwardBoost > 4 ? 0.9 : 0.35;

      squareToWorld(sq, _vec3A, 0.42);
      let spawned = 0;
      for (let i = 0; i < PARTICLE_COUNT && spawned < count; i++) {
        const p = particles[i];
        p.active = true;
        p.pos.copy(_vec3A);
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 2.8;
        p.vel.set(
          Math.cos(angle) * speed,
          upwardBoost * (0.55 + Math.random() * 0.7),
          Math.sin(angle) * speed,
        );
        p.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        p.rotVel.set(
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
        );
        p.life = 0;
        p.maxLife = 0.55 + Math.random() * 0.45;
        p.scale = 0.7 + Math.random() * 0.85;
        spawned++;
      }
      activeParticleCount = PARTICLE_COUNT;
      ensureLoopRunning();
    }

    function applyTheme(id: ThemeId) {
      const t = THEMES[id];
      scene.background = new THREE.Color(t.bg3dHex);
      scene.fog = new THREE.FogExp2(t.fogHex, 0.032);

      if (currentTextures) currentTextures.dispose();
      currentTextures = createThemeTextures(id, renderer.capabilities.getMaxAnisotropy());

      lightTileMat.map = currentTextures.lightTileMap;
      lightTileMat.bumpMap = currentTextures.stoneBumpMap;
      lightTileMat.bumpScale = id === 'cardboard' ? 0.018 : 0.01;
      lightTileMat.needsUpdate = true;

      darkTileMat.map = currentTextures.darkTileMap;
      darkTileMat.bumpMap = currentTextures.stoneBumpMap;
      darkTileMat.bumpScale = id === 'cardboard' ? 0.018 : 0.01;
      darkTileMat.needsUpdate = true;

      floorMat.map = currentTextures.floorMap;
      floorMat.bumpMap = currentTextures.stoneBumpMap;
      floorMat.bumpScale = 0.015;
      floorMat.needsUpdate = true;

      contactShadowMat.map = currentTextures.contactShadowMap;
      contactShadowMat.needsUpdate = true;

      frameMat.color.setHex(t.frameHex);
      trimMat.color.setHex(t.trimHex);
      trimMat.roughness = id === 'cardboard' ? 0.72 : 0.25;
      trimMat.metalness = id === 'cardboard' ? 0.08 : 0.84;

      whiteBodyMat.color.setHex(t.whitePieceHex);
      whiteBodyMat.roughness = t.whiteRoughness;
      whiteBodyMat.metalness = t.whiteMetalness;
      whiteBodyMat.bumpMap = currentTextures.stoneBumpMap;
      whiteBodyMat.bumpScale = id === 'cardboard' ? 0.012 : 0.004;
      whiteBodyMat.needsUpdate = true;

      whiteTrimMat.color.setHex(t.whitePieceTrimHex);
      whiteTrimMat.roughness = id === 'cardboard' ? 0.7 : 0.22;
      whiteTrimMat.metalness = id === 'cardboard' ? 0.1 : 0.85;

      blackBodyMat.color.setHex(t.blackPieceHex);
      blackBodyMat.roughness = t.blackRoughness;
      blackBodyMat.metalness = t.blackMetalness;
      blackBodyMat.bumpMap = currentTextures.stoneBumpMap;
      blackBodyMat.bumpScale = id === 'cardboard' ? 0.012 : 0.004;
      blackBodyMat.needsUpdate = true;

      blackTrimMat.color.setHex(t.blackPieceTrimHex);
      blackTrimMat.roughness = id === 'cardboard' ? 0.7 : 0.24;
      blackTrimMat.metalness = id === 'cardboard' ? 0.1 : 0.82;

      keyLight.color.setHex(t.keyLightHex);
      keyLight.intensity = t.keyLightIntensity;
      rimLight.color.setHex(t.rimLightHex);
      rimLight.intensity = t.rimLightIntensity;
      hemiLight.color.setHex(t.hemiSkyHex);
      hemiLight.groundColor.setHex(t.hemiGroundHex);
      hemiLight.intensity = t.hemiIntensity;

      flameMat.color.setHex(t.torchHex);
      for (const l of torchLights) {
        l.color.setHex(t.torchHex);
        l.intensity = t.torchIntensity;
      }
      brazierGroup.visible = id !== 'cardboard';
      for (const l of torchLights) {
        l.intensity = id === 'cardboard' ? t.torchIntensity * 0.35 : t.torchIntensity;
      }

      requestRender();
    }

    function syncBoard() {
      const { fen: curFen, lastMove: lm } = stateRef.current;
      const chess = new Chess(curFen);
      const board = chess.board();

      // Clear existing piece meshes
      pieceMeshes.forEach((grp) => piecesGroup.remove(grp));
      pieceMeshes.clear();
      activeAnims.length = 0;

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const sq = board[r][c];
          if (!sq) continue;
          const sqName = (FILES[c] + String(8 - r)) as Square;
          const bodyMat = sq.color === 'w' ? whiteBodyMat : blackBodyMat;
          const tMat = sq.color === 'w' ? whiteTrimMat : blackTrimMat;
          const mesh = pieceLib.buildPieceMesh(
            sq.type,
            sq.color,
            bodyMat,
            tMat,
            contactShadowMat,
          );
          squareToWorld(sqName, mesh.position, 0);
          piecesGroup.add(mesh);
          pieceMeshes.set(sqName, mesh);
        }
      }

      // If there's a recent move, animate the piece sliding from `from` -> `to`
      if (lm && pieceMeshes.has(lm.to)) {
        const movedGroup = pieceMeshes.get(lm.to)!;
        const fromPos = squareToWorld(lm.from, new THREE.Vector3(), 0);
        const toPos = squareToWorld(lm.to, new THREE.Vector3(), 0);
        movedGroup.position.copy(fromPos);
        activeAnims.push({
          group: movedGroup,
          from: fromPos,
          to: toPos,
          progress: 0,
          duration: 0.26,
          arcHeight: lm.piece === 'n' ? 0.95 : 0.14,
        });
        ensureLoopRunning();
      }

      requestRender();
    }

    function syncHighlights() {
      // Remove previous highlight meshes (geometries/materials are shared, except dynamic arrow geo)
      while (highlightGroup.children.length > 0) {
        const child = highlightGroup.children[0];
        highlightGroup.remove(child);
        if (child.userData.disposeGeo && (child as THREE.Mesh).geometry) {
          (child as THREE.Mesh).geometry.dispose();
        }
      }

      const {
        selectedSquare: sel,
        legalTargetSquares: legals,
        captureTargetSquares: captures,
        lastMove: lm,
        threatRadarEnabled: radarOn,
        threats: curThreats,
        bestMoveArrow: arrow,
      } = stateRef.current;

      const addOverlay = (sq: Square, geo: THREE.BufferGeometry, mat: THREE.Material, y: number) => {
        const m = new THREE.Mesh(geo, mat);
        squareToWorld(sq, m.position, y);
        m.renderOrder = 2;
        highlightGroup.add(m);
      };

      if (lm) {
        addOverlay(lm.from, sqOverlayGeo, matLastMove, 0.014);
        addOverlay(lm.to, sqOverlayGeo, matLastMove, 0.014);
      }

      if (sel) {
        addOverlay(sel, sqOverlayGeo, matSelected, 0.018);
      }

      for (const sq of legals) {
        if (captures.includes(sq)) {
          addOverlay(sq, ringGeo, matCaptureRing, 0.022);
        } else {
          addOverlay(sq, legalDotGeo, matLegalDot, 0.022);
        }
      }

      if (curThreats.checkedKingSquare) {
        addOverlay(curThreats.checkedKingSquare, sqOverlayGeo, matCheckSq, 0.02);
      }

      if (radarOn) {
        const threatened = new Set([
          ...curThreats.hangingSquares,
          ...curThreats.attackedValuableSquares,
        ]);
        threatened.forEach((sq) => {
          addOverlay(sq, ringGeo, matThreatRing, 0.025);
        });
      }

      // Translucent Green 3D Engine Best Move Arrow
      if (arrow) {
        const pFrom = squareToWorld(arrow.from, new THREE.Vector3(), 0.045);
        const pTo = squareToWorld(arrow.to, new THREE.Vector3(), 0.045);
        const diff = pTo.clone().sub(pFrom);
        const dist = diff.length();
        if (dist > 0.2) {
          const angle = Math.atan2(diff.x, diff.z);
          const shaftLen = Math.max(0.1, dist - 0.38);
          const shaftGeo = new THREE.PlaneGeometry(0.16, shaftLen);
          shaftGeo.rotateX(-Math.PI / 2);
          const shaft = new THREE.Mesh(shaftGeo, matArrow);
          shaft.userData.disposeGeo = true;
          const mid = pFrom.clone().addScaledVector(diff.clone().normalize(), shaftLen * 0.5);
          shaft.position.copy(mid);
          shaft.rotation.y = angle;
          shaft.renderOrder = 3;
          highlightGroup.add(shaft);

          const headShape = new THREE.Shape();
          headShape.moveTo(0, 0.26);
          headShape.lineTo(-0.22, -0.14);
          headShape.lineTo(0.22, -0.14);
          headShape.closePath();
          const headGeo = new THREE.ShapeGeometry(headShape);
          headGeo.rotateX(-Math.PI / 2);
          const head = new THREE.Mesh(headGeo, matArrow);
          head.userData.disposeGeo = true;
          const tipBase = pTo.clone().addScaledVector(diff.clone().normalize(), -0.16);
          head.position.copy(tipBase);
          head.rotation.y = angle;
          head.renderOrder = 3;
          highlightGroup.add(head);
        }
      }

      requestRender();
    }

    function resetCamera(orient: Color, instant = false) {
      const zSign = orient === 'w' ? 1 : -1;
      const w = Math.max(container!.clientWidth, 240);
      const h = Math.max(container!.clientHeight, 240);
      const aspect = w / h;
      // Scale distance inversely on narrow portrait screens so all 8 files (a-h) + trim stay fully visible
      const portraitScale = aspect < 1.05 ? Math.min(2.15, 1.08 / Math.max(0.46, aspect)) : 1.0;
      const distZ = 7.6 * portraitScale;
      const heightY = 7.8 * portraitScale;

      if (instant) {
        camera.position.set(0, heightY, zSign * distZ);
        controls.target.set(0, 0.15, 0);
        controls.update();
        desiredCamPos = null;
        desiredCamTarget = null;
        requestRender();
      } else {
        desiredCamPos = new THREE.Vector3(0, heightY, zSign * distZ);
        desiredCamTarget = new THREE.Vector3(0, 0.15, 0);
        ensureLoopRunning();
      }
    }

    function triggerMoveEffects(mv: LastMoveVisual) {
      const theme = THEMES[stateRef.current.themeId];
      if (mv.captured) {
        spawnBurst(mv.to, theme.particleHex, 24, 3.8);
      }
      if (mv.classification === 'brilliant') {
        spawnBurst(mv.to, 0x1bada6, 32, 4.9);
      }
      if (mv.isCheckmate) {
        cameraTrauma = 1.0;
        ensureLoopRunning();
      } else if (mv.isCheck) {
        cameraTrauma = 0.52;
        ensureLoopRunning();
      }
    }

    // Cancel camera auto-glide immediately if user manually orbits
    const onControlStart = () => {
      desiredCamPos = null;
      desiredCamTarget = null;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // =========================================================================
    // RENDER SCHEDULER: On-demand when static, afterDraw() paced on Software GL
    // =========================================================================
    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let loopActive = false;
    let lastTickMs = performance.now();
    let titleOrbitAngle = 0.35;
    let lastBadgeEmit = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateBadgeProjection() {
      const lm = stateRef.current.lastMove;
      const now = performance.now();
      if (now - lastBadgeEmit < 45) return;
      lastBadgeEmit = now;

      if (!lm || !lm.classification || stateRef.current.isTitleMode) {
        setBadgeScreenPos((prev) => (prev.visible ? { x: 0, y: 0, visible: false } : prev));
        return;
      }

      squareToWorld(lm.to, _vec3Proj, 1.45);
      _vec3Proj.project(camera);
      if (_vec3Proj.z < -1 || _vec3Proj.z > 1) {
        setBadgeScreenPos((prev) => (prev.visible ? { x: 0, y: 0, visible: false } : prev));
        return;
      }
      const w = container!.clientWidth;
      const h = container!.clientHeight;
      const sx = ((_vec3Proj.x + 1) * 0.5) * w;
      const sy = ((-_vec3Proj.y + 1) * 0.5) * h;

      setBadgeScreenPos((prev) => {
        if (prev.visible && Math.abs(prev.x - sx) < 1.5 && Math.abs(prev.y - sy) < 1.5) {
          return prev;
        }
        return { x: sx, y: sy, visible: true };
      });
    }

    function stepSimulation(dt: number): boolean {
      let keepAnimating = false;

      // Subtle torch flicker on GPU (skip continuous loop on software GL when idle)
      const nowSec = performance.now() * 0.001;
      for (let i = 0; i < torchFlameMeshes.length; i++) {
        const f = 1 + Math.sin(nowSec * 6.5 + i * 1.7) * 0.14;
        torchFlameMeshes[i].scale.set(f, 1.15 * f, f);
      }

      // Gentle Title Screen Camera Tour
      if (stateRef.current.isTitleMode && !isSoftwareGl) {
        titleOrbitAngle += dt * 0.16;
        camera.position.set(
          Math.sin(titleOrbitAngle) * 10.2,
          7.6,
          Math.cos(titleOrbitAngle) * 10.2,
        );
        controls.target.set(0, 0.25, 0);
        controls.update();
        keepAnimating = true;
      }

      // Piece glide animations
      for (let i = activeAnims.length - 1; i >= 0; i--) {
        const anim = activeAnims[i];
        anim.progress += dt / anim.duration;
        if (anim.progress >= 1) {
          anim.group.position.copy(anim.to);
          activeAnims.splice(i, 1);
        } else {
          const ease = 1 - Math.pow(1 - anim.progress, 3);
          anim.group.position.lerpVectors(anim.from, anim.to, ease);
          anim.group.position.y += Math.sin(anim.progress * Math.PI) * anim.arcHeight;
          keepAnimating = true;
        }
      }

      // Pooled capture/brilliant particles
      if (activeParticleCount > 0) {
        let stillAlive = 0;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const p = particles[i];
          if (!p.active) continue;
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.active = false;
            _scaleVec.set(0, 0, 0);
            _mat4.compose(_vec3B.set(0, -10, 0), _quat.identity(), _scaleVec);
            particleMesh.setMatrixAt(i, _mat4);
            continue;
          }
          stillAlive++;
          p.vel.y -= 9.5 * dt; // Gravity
          p.pos.addScaledVector(p.vel, dt);
          if (p.pos.y < 0.05) {
            p.pos.y = 0.05;
            p.vel.y *= -0.35;
            p.vel.x *= 0.7;
            p.vel.z *= 0.7;
          }
          p.rot.addScaledVector(p.rotVel, dt);
          const fade = 1 - p.life / p.maxLife;
          const sc = p.scale * fade;
          _euler.set(p.rot.x, p.rot.y, p.rot.z);
          _quat.setFromEuler(_euler);
          _scaleVec.set(sc, sc, sc);
          _mat4.compose(p.pos, _quat, _scaleVec);
          particleMesh.setMatrixAt(i, _mat4);
        }
        particleMesh.instanceMatrix.needsUpdate = true;
        activeParticleCount = stillAlive;
        if (stillAlive > 0) keepAnimating = true;
      }

      // Smooth exponential damped camera reset/flip
      if (desiredCamPos && desiredCamTarget) {
        const dampAlpha = 1 - Math.exp(-7.5 * dt);
        camera.position.lerp(desiredCamPos, dampAlpha);
        controls.target.lerp(desiredCamTarget, dampAlpha);
        if (camera.position.distanceTo(desiredCamPos) < 0.04) {
          camera.position.copy(desiredCamPos);
          controls.target.copy(desiredCamTarget);
          desiredCamPos = null;
          desiredCamTarget = null;
        } else {
          keepAnimating = true;
        }
      }

      // Subtle trauma * trauma camera shake on Check / Checkmate
      let shakeX = 0;
      let shakeY = 0;
      if (cameraTrauma > 0.01) {
        cameraTrauma = Math.max(0, cameraTrauma - dt * 2.1);
        const mag = cameraTrauma * cameraTrauma * 0.22;
        shakeX = (Math.random() - 0.5) * mag;
        shakeY = (Math.random() - 0.5) * mag;
        keepAnimating = true;
      }

      controls.update();

      if (shakeX !== 0 || shakeY !== 0) {
        camera.position.x += shakeX;
        camera.position.y += shakeY;
        renderer.render(scene, camera);
        camera.position.x -= shakeX;
        camera.position.y -= shakeY;
      } else {
        renderer.render(scene, camera);
      }

      updateBadgeProjection();
      return keepAnimating;
    }

    function requestRender() {
      if (disposed || loopActive) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTickMs) / 1000, 0.05);
        lastTickMs = now;
        const needsMore = stepSimulation(dt);
        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (needsMore) {
            ensureLoopRunning();
          } else if (renderDirty) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    function tickLoop() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTickMs) / 1000, 0.05);
      lastTickMs = now;
      const keepGoing = stepSimulation(dt);
      if (keepGoing) {
        if (isSoftwareGl) {
          afterDraw(tickLoop);
        } else {
          frameId = requestAnimationFrame(tickLoop);
        }
      } else {
        loopActive = false;
      }
    }

    function ensureLoopRunning() {
      if (disposed || loopActive) return;
      loopActive = true;
      lastTickMs = performance.now();
      if (isSoftwareGl) {
        afterDraw(tickLoop);
      } else {
        frameId = requestAnimationFrame(tickLoop);
      }
    }

    // Raycasting pointer tap/click with drag guard so orbiting never fires moves
    let downX = 0;
    let downY = 0;
    let downTime = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      downX = e.clientX;
      downY = e.clientY;
      downTime = performance.now();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (stateRef.current.isTitleMode) return;
      const moveDist = Math.hypot(e.clientX - downX, e.clientY - downY);
      const elapsed = performance.now() - downTime;
      if (moveDist > 12 || elapsed > 550) return; // User was orbiting camera

      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);

      const hits = _raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const sq = hits[0].object.userData.square as Square | undefined;
        if (sq) {
          onSquareClickRef.current(sq);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ResizeObserver for crisp portrait & landscape mobile responsiveness
    let lastWasPortrait = width < height;
    const resizeObs = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      const isNowPortrait = w < h;
      if (isNowPortrait !== lastWasPortrait) {
        lastWasPortrait = isNowPortrait;
        resetCamera(stateRef.current.orientation, true);
      } else {
        requestRender();
      }
    });
    resizeObs.observe(container);

    // WebGL Context Lost safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      loopActive = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Initial setup
    controllerRef.current = {
      syncBoard,
      syncHighlights,
      applyTheme,
      resetCamera,
      triggerMoveEffects,
      requestRender,
    };

    applyTheme(stateRef.current.themeId);
    resetCamera(stateRef.current.orientation, true);
    syncBoard();
    syncHighlights();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
      if (stateRef.current.isTitleMode) {
        ensureLoopRunning();
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      if (currentTextures) currentTextures.dispose();
      pieceLib.dispose();
      envTex.dispose();
      for (const item of sharedDisposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      controllerRef.current = null;
    };
  }, []);

  // Reactive sync effects (never tear down WebGL!)
  useEffect(() => {
    controllerRef.current?.applyTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    controllerRef.current?.syncBoard();
  }, [fen]);

  useEffect(() => {
    controllerRef.current?.syncHighlights();
  }, [
    selectedSquare,
    legalTargetSquares,
    captureTargetSquares,
    lastMove,
    threatRadarEnabled,
    threats,
    bestMoveArrow,
  ]);

  useEffect(() => {
    if (lastMove) {
      controllerRef.current?.triggerMoveEffects(lastMove);
    }
  }, [lastMove?.nonce]);

  useEffect(() => {
    if (!isTitleMode) {
      controllerRef.current?.resetCamera(orientation, false);
    }
  }, [orientation, isTitleMode, resetCameraNonce]);

  const activeBadgeMeta =
    lastMove?.classification && !isTitleMode
      ? CLASSIFICATION_META[lastMove.classification]
      : null;

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0B0D14] text-[#A9B1C2] p-6 text-center">
        <div>
          <p className="font-display text-lg text-[#D4AF37]">3D Hardware Unavailable</p>
          <p className="text-sm mt-1">Switch to 2D Tournament View in the bottom dock to continue playing.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden select-none" data-testid="chess-3d-viewport">
      {/* Isolated empty WebGL container (never shares DOM children with React overlays) */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Floating 3D-projected Move Classification Badge directly over the destination square */}
      {activeBadgeMeta && badgeScreenPos.visible && (
        <div
          key={lastMove?.nonce}
          className="pointer-events-none absolute z-10 animate-badge-pop"
          style={{
            left: `${badgeScreenPos.x}px`,
            top: `${badgeScreenPos.y}px`,
          }}
        >
          {activeBadgeMeta.id === 'brilliant' && (
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 w-12 h-12 rounded-full border-2 animate-sparkle-ring"
              style={{ borderColor: activeBadgeMeta.color }}
            />
          )}
          <div
            className="flex items-center justify-center w-8 h-8 rounded-full font-mono-chess font-bold text-xs shadow-lg border-2 border-[#0B0D14]"
            style={{
              backgroundColor: activeBadgeMeta.bgColor,
              color: activeBadgeMeta.textColor,
            }}
            aria-label={`Move classified as ${activeBadgeMeta.label}`}
          >
            {activeBadgeMeta.symbol}
          </div>
        </div>
      )}
    </div>
  );
};
