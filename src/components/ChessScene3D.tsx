import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import {
  CLASSIFICATION_META,
  type BoardColorId,
  type DojoCoachGuide,
  type LastMoveVisual,
  type MoveClassification,
  type PieceFinishId,
  type TacticalMotif,
  type ThemeId,
  type ThreatInfo,
} from '../chess/types';
import {
  deriveCastlingRookSquares,
  deriveEnPassantCapturedSquare,
} from '../chess/specialMoves';
import { getBoardColor, THEMES } from '../services/themes';
import {
  createFogMistTexture,
  createPieceFinishBundle,
  type PieceFinishBundle,
} from '../three/pieceFinishes';
import { createPieceGeometryLibrary, type PieceGeometryLibrary } from '../three/pieceGeometry';
import { createThemeTextures, type ThemeTextureBundle } from '../three/proceduralTextures';

const FILES = 'abcdefgh';

// Pre-allocated scratch math objects outside requestAnimationFrame (Zero GC in render loop!)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _vec3D = new THREE.Vector3();
const _vec3Proj = new THREE.Vector3();
const _camRestPos = new THREE.Vector3();
const _camRestTarget = new THREE.Vector3();
const _camZoomPos = new THREE.Vector3();
const _camZoomTarget = new THREE.Vector3();
const _vec3Orbit = new THREE.Vector3();
const _colorScratch = new THREE.Color();
const _colorScratchB = new THREE.Color();
const _twilightTorchColor = new THREE.Color(0x7aa4cc);
const _twilightFlameColor = new THREE.Color(0x9bc4e8);
const _twilightKeyColor = new THREE.Color(0xa7c0dc);
const _twilightFogColor = new THREE.Color(0x1b263b);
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

export type { LastMoveVisual };

export interface ChessScene3DProps {
  fen: string;
  orientation: Color;
  themeId: ThemeId;
  boardColor?: BoardColorId;
  pieceFinish?: PieceFinishId;
  fogOfWarEnabled?: boolean;
  fogViewerColor?: Color;
  visibleSquares?: Set<Square> | null;
  selectedSquare: Square | null;
  legalTargetSquares: Square[];
  captureTargetSquares: Square[];
  lastMove: LastMoveVisual | null;
  threatRadarEnabled: boolean;
  threats: ThreatInfo;
  bestMoveArrow: { from: Square; to: Square } | null;
  premoveOrigin?: Square | null;
  queuedPremove?: { from: Square; to: Square } | null;
  touchMoveLockedSquare?: Square | null;
  dojoGuide?: DojoCoachGuide | null;
  tacticalMotif?: TacticalMotif | null;
  highlightFocus?: { square: Square; isCheckmate: boolean; nonce: number } | null;
  voiceAmbiguousSquares?: Square[];
  voiceConfirmSquare?: { square: Square; nonce: number } | null;
  guidedAuraSquare?: Square | null;
  isTitleMode: boolean;
  resetCameraNonce: number;
  onSquareClick: (sq: Square) => void;
}

type CaptureAnimStyle =
  | 'pawn_step'
  | 'knight_hop'
  | 'bishop_glide'
  | 'rook_roll'
  | 'queen_sweep'
  | 'king_march'
  | 'knight_leap'
  | 'rook_charge'
  | 'beam_strike'
  | 'heavy_strike'
  | 'castle_king'
  | 'castle_rook'
  | 'promotion_ascend'
  | 'en_passant_strike';

interface PieceAnim {
  group: THREE.Group;
  from: THREE.Vector3;
  to: THREE.Vector3;
  progress: number;
  duration: number;
  arcHeight: number;
  style: CaptureAnimStyle;
  dirX: number;
  dirZ: number;
  targetSquare: Square;
  secondarySquare?: Square | null;
  /** Captured piece, left standing until the attacker reaches it. */
  victim?: THREE.Group;
  isCapture: boolean;
  impactFired: boolean;
  dustTimer: number;
  capturedPiece?: PieceSymbol;
  isCheckmate?: boolean;
  defeatedKingSquare?: Square | null;
}

/** How each piece travels on an ordinary move. Durations are in seconds of simulated time. */
const TRAVEL: Record<
  PieceSymbol,
  { style: CaptureAnimStyle; duration: number; arcHeight: number; trailHex?: number; trailWidth?: number }
> = {
  p: { style: 'pawn_step', duration: 0.32, arcHeight: 0.2 },
  n: { style: 'knight_hop', duration: 0.52, arcHeight: 1.25 },
  b: { style: 'bishop_glide', duration: 0.54, arcHeight: 0.3, trailHex: 0x35d6cc, trailWidth: 0.3 },
  r: { style: 'rook_roll', duration: 0.5, arcHeight: 0, trailHex: 0xe08a3c, trailWidth: 0.52 },
  q: { style: 'queen_sweep', duration: 0.64, arcHeight: 0.52, trailHex: 0xf0c04a, trailWidth: 0.44 },
  k: { style: 'king_march', duration: 0.56, arcHeight: 0.13 },
};

/** Slow devices skip ahead rather than fall behind the on-screen text and sound. */
const MAX_FRAME_SECONDS = 0.2;
/** Ambient motion (title orbit, glowing pieces) draws at about 30fps to spare phone GPUs. */
const AMBIENT_FRAME_MS = 31;
const FULL_RATE_HOLD_MS = 250;
/** Resolution steps down when most frames in a window arrive late. */
const PACE_WINDOW_FRAMES = 40;
const PACE_SLOW_AMBIENT_MS = 45;
const PACE_SLOW_ACTIVE_MS = 26;

/** The mating move is stretched to this many simulated seconds, then slowed further. */
const MATE_APPROACH_DURATION = 0.5;
const MATE_APPROACH_SPEED = 0.28;

interface ParticleState {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
  maxLife: number;
  scale: number;
  gravity: number;
}

interface ShockwaveEffect {
  active: boolean;
  life: number;
  maxLife: number;
  maxScale: number;
}

interface EnergyBeamEffect {
  active: boolean;
  life: number;
  maxLife: number;
}

interface CrownBurstEffect {
  active: boolean;
  life: number;
  maxLife: number;
}

interface StoneShieldPulseEffect {
  active: boolean;
  life: number;
  maxLife: number;
}

interface GhostSlashEffect {
  active: boolean;
  life: number;
  maxLife: number;
  baseAngle: number;
}

interface PromoDissolveEffect {
  active: boolean;
  life: number;
  maxLife: number;
  x: number;
  z: number;
}

const GRADE_LIFT: Partial<Record<MoveClassification, { duration: number; height: number; turns: number }>> = {
  brilliant: { duration: 1.3, height: 1.15, turns: 2 },
  great: { duration: 0.95, height: 0.7, turns: 1 },
  best: { duration: 0.75, height: 0.42, turns: 1 },
  excellent: { duration: 0.65, height: 0.3, turns: 0 },
};

type CinematicCamPhase = 'idle' | 'mate_approach' | 'zoom_in' | 'hold' | 'checkmate_orbit' | 'return';

export const ChessScene3D: React.FC<ChessScene3DProps> = ({
  fen,
  orientation,
  themeId,
  pieceFinish = 'theme_default',
  fogOfWarEnabled = false,
  fogViewerColor = 'w',
  visibleSquares = null,
  selectedSquare,
  legalTargetSquares,
  captureTargetSquares,
  lastMove,
  threatRadarEnabled,
  threats,
  bestMoveArrow,
  premoveOrigin = null,
  queuedPremove = null,
  touchMoveLockedSquare = null,
  dojoGuide = null,
  tacticalMotif = null,
  highlightFocus = null,
  voiceAmbiguousSquares = [],
  voiceConfirmSquare = null,
  guidedAuraSquare = null,
  boardColor = 'theme',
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
  const [badgeShown, setBadgeShown] = useState(false);
  const [webglError, setWebglError] = useState(false);

  // Refs for callbacks & reactive props so the WebGLRenderer mounts ONCE and never tears down!
  const onSquareClickRef = useRef(onSquareClick);
  onSquareClickRef.current = onSquareClick;

  const stateRef = useRef({
    fen,
    orientation,
    themeId,
    boardColor,
    pieceFinish,
    fogOfWarEnabled,
    fogViewerColor,
    visibleSquares,
    selectedSquare,
    legalTargetSquares,
    captureTargetSquares,
    lastMove,
    threatRadarEnabled,
    threats,
    bestMoveArrow,
    premoveOrigin,
    queuedPremove,
    touchMoveLockedSquare,
    dojoGuide,
    tacticalMotif,
    highlightFocus,
    voiceAmbiguousSquares,
    voiceConfirmSquare,
    guidedAuraSquare,
    isTitleMode,
  });
  stateRef.current = {
    fen,
    orientation,
    themeId,
    boardColor,
    pieceFinish,
    fogOfWarEnabled,
    fogViewerColor,
    visibleSquares,
    selectedSquare,
    legalTargetSquares,
    captureTargetSquares,
    lastMove,
    threatRadarEnabled,
    threats,
    bestMoveArrow,
    premoveOrigin,
    queuedPremove,
    touchMoveLockedSquare,
    dojoGuide,
    tacticalMotif,
    highlightFocus,
    voiceAmbiguousSquares,
    voiceConfirmSquare,
    guidedAuraSquare,
    isTitleMode,
  };

  // Internal imperative scene controller ref
  const controllerRef = useRef<{
    syncBoard: () => void;
    syncHighlights: () => void;
    syncFog: () => void;
    applyTheme: (id: ThemeId) => void;
    applyPieceFinish: (finishId: PieceFinishId) => void;
    resetCamera: (orient: Color, instant?: boolean) => void;
    triggerMoveEffects: (mv: LastMoveVisual) => void;
    triggerTacticalMotif: (motif: TacticalMotif | null) => void;
    focusHighlightSquare: (
      focus: { square: Square; isCheckmate: boolean; nonce: number } | null,
    ) => void;
    triggerVoiceConfirm: (flash: { square: Square; nonce: number } | null) => void;
    syncMoodTargets: (snapImmediate?: boolean) => void;
    syncTitleMode: (titleActive: boolean) => void;
    requestRender: () => void;
  } | null>(null);

  // Mount WebGLRenderer + Scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const motionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = Boolean(motionQuery?.matches);
    const onMotionPrefChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        cameraTrauma = 0;
        hitStopRemaining = 0;
        checkmateSlowMoRemaining = 0;
        cinematicPhase = 'idle';
        activeAnims.length = 0;
        shockwave.active = false;
        shockOuterMesh.visible = false;
        shockInnerMesh.visible = false;
        energyBeam.active = false;
        beamOuterMesh.visible = false;
        beamCoreMesh.visible = false;
        runeFlashMesh.visible = false;
        crownBurst.active = false;
        crownRingMesh.visible = false;
        stoneShieldPulse.active = false;
        castleRuneMeshA.visible = false;
        castleRuneMeshB.visible = false;
        ghostSlash.active = false;
        ghostSlashMesh.visible = false;
        promoDissolve.active = false;
        promoDissolveGroup.visible = false;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          particles[i].active = false;
          _scaleVec.set(0, 0, 0);
          _mat4.compose(_vec3B.set(0, -10, 0), _quat.identity(), _scaleVec);
          particleMesh.setMatrixAt(i, _mat4);
        }
        particleMesh.instanceMatrix.needsUpdate = true;
        activeParticleCount = 0;
        syncBoard();
        syncMoodTargets(true);
        requestRender();
      } else if (stateRef.current.isTitleMode && !isSoftwareGl) {
        ensureLoopRunning();
      }
    };
    motionQuery?.addEventListener?.('change', onMotionPrefChange);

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
    renderer.toneMappingExposure = 1;
    let pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false; // redrawn only when something on the board moves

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
    scene.environmentIntensity = 0.6;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 5.4;
    controls.maxDistance = 17.5;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI / 2.22;
    controls.target.set(0, 0.25, 0);

    // Lighting rig (Warm Key + Cool Moonlight Rim + Hemisphere Fill + 4 Corner Torch PointLights)
    const hemiLight = new THREE.HemisphereLight(0x7b95c4, 0x231a12, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffd29d, 2.35);
    keyLight.position.set(8, 9.5, 2.5); // from the side, so round shapes and shadows show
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

    // Pooled Checkmate Spotlight (castShadow = false to preserve mobile 60fps)
    const checkmateSpotlight = new THREE.SpotLight(0xffe1a6, 0, 18, Math.PI / 6.2, 0.68, 1.35);
    checkmateSpotlight.position.set(0, 7.2, 0);
    checkmateSpotlight.castShadow = false;
    scene.add(checkmateSpotlight);
    scene.add(checkmateSpotlight.target);

    const baseLightTheme = {
      keyColor: new THREE.Color(0xffd29d),
      keyIntensity: 2.35,
      rimColor: new THREE.Color(0x6b92d6),
      rimIntensity: 1.35,
      hemiSky: new THREE.Color(0x7b95c4),
      hemiGround: new THREE.Color(0x231a12),
      hemiIntensity: 0.72,
      torchColor: new THREE.Color(0xff9436),
      torchIntensity: 3.2,
      fogColor: new THREE.Color(0x0b0d14),
      fogDensity: 0.032,
    };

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

    const lightTiles = new THREE.InstancedMesh(tileGeo, lightTileMat, 32);
    const darkTiles = new THREE.InstancedMesh(tileGeo, darkTileMat, 32);
    const tileMatrix = new THREE.Matrix4();
    const tilePosition = new THREE.Vector3();
    for (const tiles of [lightTiles, darkTiles]) {
      tiles.count = 0;
      tiles.receiveShadow = true;
      tiles.frustumCulled = false;
      boardGroup.add(tiles);
    }

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sqName = (FILES[c] + String(r + 1)) as Square;
        const isLight = (r + c) % 2 === 1;
        const tiles = isLight ? lightTiles : darkTiles;
        squareToWorld(sqName, tilePosition, -0.04);
        tiles.setMatrixAt(tiles.count++, tileMatrix.setPosition(tilePosition));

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

    // Instant Premove crimson-rose translucent tint + Touch-Move golden-iron rune lock ring (shared/pooled)
    const matPremoveOrigin = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xe11d48,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
    );
    const matPremoveTarget = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      }),
    );
    const matPremoveRing = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xfda4af,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    );
    const ironLockOuterGeo = trackDisp(new THREE.RingGeometry(0.39, 0.465, 8));
    ironLockOuterGeo.rotateX(-Math.PI / 2);
    ironLockOuterGeo.rotateY(Math.PI / 8);
    const ironLockInnerGeo = trackDisp(new THREE.RingGeometry(0.315, 0.358, 8));
    ironLockInnerGeo.rotateX(-Math.PI / 2);
    const matIronLockFill = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xc9a243,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      }),
    );
    const matIronLockOuter = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0x8f7a49,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      }),
    );
    const matIronLockInner = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xf4d36e,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    );

    // Wizard Voice Command amber ambiguity candidate materials
    const matVoiceAmbigFill = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    const matVoiceAmbigRing = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      }),
    );

    // Guided Play "Sixth-Sense" soft golden key-piece aura materials (origin piece only)
    const matGuidedAuraFill = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xe8c967,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    const matGuidedAuraRing = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xf7df84,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    );
    const matGuidedAuraInner = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xfff3c4,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      }),
    );

    // Endgame Dojo Coach Overlay & Rule of the Square shared materials (polygonOffset prevents Z-fighting)
    const dojoRingGeo = trackDisp(new THREE.RingGeometry(0.37, 0.45, 4));
    dojoRingGeo.rotateX(-Math.PI / 2);
    dojoRingGeo.rotateY(Math.PI / 4);

    const makeDojoMat = (hex: number, opacity: number) =>
      trackDisp(
        new THREE.MeshBasicMaterial({
          color: hex,
          transparent: true,
          opacity,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        }),
      );

    const dojoSquareFillMats = {
      gold: makeDojoMat(0xe8c967, 0.24),
      cyan: makeDojoMat(0x4cead9, 0.22),
      emerald: makeDojoMat(0x52d68a, 0.22),
      amber: makeDojoMat(0xe58f2a, 0.26),
    };
    const dojoSquareRingMats = {
      gold: makeDojoMat(0xf4d97c, 0.72),
      cyan: makeDojoMat(0x7ceae4, 0.68),
      emerald: makeDojoMat(0x7eeea8, 0.68),
      amber: makeDojoMat(0xf5a94c, 0.78),
    };
    const matRuleSafeFill = makeDojoMat(0x1bada6, 0.13);
    const matRuleSafeBorder = makeDojoMat(0x7ceae4, 0.92);
    const matRuleDangerFill = makeDojoMat(0xe58f2a, 0.16);
    const matRuleDangerBorder = makeDojoMat(0xffa94d, 0.94);

    // Piece Materials & Geometry Library
    const pieceLib: PieceGeometryLibrary = createPieceGeometryLibrary();
    const whiteBodyMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xd8ccb5,
        roughness: 0.42,
        metalness: 0.1,
      }),
    );
    // Pale stone takes less of the soft room light than the gold does, or its shape and shadows wash out
    for (const stone of [whiteBodyMat, lightTileMat, darkTileMat]) {
      stone.envMap = envTex;
      stone.envMapIntensity = 0.2;
    }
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
        roughness: 0.3,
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

    // Pooled Floor 5 "Fog of War" Mist Layer (64 pre-built dark arcane mist tiles — zero per-frame allocations)
    const fogGroup = new THREE.Group();
    scene.add(fogGroup);
    const fogMistTex = createFogMistTexture();
    const fogTileGeo = trackDisp(new THREE.PlaneGeometry(1.18, 1.18));
    fogTileGeo.rotateX(-Math.PI / 2);
    const fogLowerMat = trackDisp(
      new THREE.MeshBasicMaterial({
        map: fogMistTex,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      }),
    );
    const fogUpperMat = trackDisp(
      new THREE.MeshBasicMaterial({
        map: fogMistTex,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      }),
    );
    const fogTiles = new Map<Square, THREE.Group>();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sqName = (FILES[c] + String(r + 1)) as Square;
        const tileGrp = new THREE.Group();
        squareToWorld(sqName, tileGrp.position, 0);

        const baseMist = new THREE.Mesh(fogTileGeo, fogLowerMat);
        baseMist.position.y = 0.06;
        baseMist.renderOrder = 4;
        tileGrp.add(baseMist);

        const upperMist = new THREE.Mesh(fogTileGeo, fogUpperMat);
        upperMist.position.y = 0.36;
        upperMist.rotation.y = ((r * 8 + c) % 4) * (Math.PI * 0.5);
        upperMist.scale.setScalar(1.08);
        upperMist.renderOrder = 5;
        tileGrp.add(upperMist);

        tileGrp.visible = false;
        fogGroup.add(tileGrp);
        fogTiles.set(sqName, tileGrp);
      }
    }

    // =========================================================================
    // POOLED VFX (Zero per-frame allocations, 100% GPU-friendly on mobile)
    // =========================================================================

    // 1. Pooled Multi-Color Instanced Particle System (104 shards / dust / mist / embers / crown fragments)
    const PARTICLE_COUNT = 104;
    const shardGeo = trackDisp(new THREE.OctahedronGeometry(0.082, 0));
    const shardMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.28,
        metalness: 0.65,
        emissive: 0x2a1f0a,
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
      gravity: 9.5,
    }));

    _scaleVec.set(0, 0, 0);
    _mat4.compose(_vec3A.set(0, -10, 0), _quat.identity(), _scaleVec);
    _colorScratch.setHex(0xe2c36b);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particleMesh.setMatrixAt(i, _mat4);
      particleMesh.setColorAt(i, _colorScratch);
    }
    particleMesh.instanceMatrix.needsUpdate = true;
    if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;

    // 2. Pooled Knight Slam Gold Shockwave Ring (+ subtle inner ring)
    const shockOuterGeo = trackDisp(new THREE.RingGeometry(0.32, 0.46, 36));
    shockOuterGeo.rotateX(-Math.PI / 2);
    const shockOuterMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xf4cf65,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false, // keep the true colour, including on light squares
      }),
    );
    const shockOuterMesh = new THREE.Mesh(shockOuterGeo, shockOuterMat);
    shockOuterMesh.visible = false;
    shockOuterMesh.renderOrder = 6;
    scene.add(shockOuterMesh);

    const shockInnerGeo = trackDisp(new THREE.RingGeometry(0.18, 0.26, 32));
    shockInnerGeo.rotateX(-Math.PI / 2);
    const shockInnerMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xfff0b3,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false, // keep the true colour, including on light squares
      }),
    );
    const shockInnerMesh = new THREE.Mesh(shockInnerGeo, shockInnerMat);
    shockInnerMesh.visible = false;
    shockInnerMesh.renderOrder = 6;
    scene.add(shockInnerMesh);

    const shockwave: ShockwaveEffect = {
      active: false,
      life: 0,
      maxLife: 0.48,
      maxScale: 2.9,
    };

    // 3. Pooled Bishop & Queen Vertical Energy Beam + Rune Flash Disc
    const beamOuterGeo = trackDisp(new THREE.CylinderGeometry(0.28, 0.42, 4.8, 20, 1, true));
    const beamOuterMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0x35d6cc,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const beamOuterMesh = new THREE.Mesh(beamOuterGeo, beamOuterMat);
    beamOuterMesh.visible = false;
    beamOuterMesh.renderOrder = 7;
    scene.add(beamOuterMesh);

    const beamCoreGeo = trackDisp(new THREE.CylinderGeometry(0.09, 0.14, 4.9, 14, 1, true));
    const beamCoreMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xfff2c6,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const beamCoreMesh = new THREE.Mesh(beamCoreGeo, beamCoreMat);
    beamCoreMesh.visible = false;
    beamCoreMesh.renderOrder = 8;
    scene.add(beamCoreMesh);

    const runeFlashGeo = trackDisp(new THREE.RingGeometry(0.22, 0.48, 6)); // Hexagonal arcane rune seal
    runeFlashGeo.rotateX(-Math.PI / 2);
    const runeFlashMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xe8c967,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const runeFlashMesh = new THREE.Mesh(runeFlashGeo, runeFlashMat);
    runeFlashMesh.visible = false;
    runeFlashMesh.renderOrder = 7;
    scene.add(runeFlashMesh);

    const energyBeam: EnergyBeamEffect = {
      active: false,
      life: 0,
      maxLife: 0.42,
    };

    // 4. Pooled Checkmate Shattered-Crown Ring Burst (expands from defeated King's crown)
    const crownRingGeo = trackDisp(new THREE.TorusGeometry(0.26, 0.045, 8, 24));
    crownRingGeo.rotateX(Math.PI / 2);
    const crownRingMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xffd75e,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const crownRingMesh = new THREE.Mesh(crownRingGeo, crownRingMat);
    crownRingMesh.visible = false;
    crownRingMesh.renderOrder = 9;
    scene.add(crownRingMesh);

    const crownBurst: CrownBurstEffect = {
      active: false,
      life: 0,
      maxLife: 0.92,
    };

    // 5. Pooled Checkmate Spotlight Ground Halo
    const spotlightPoolGeo = trackDisp(new THREE.CircleGeometry(1.18, 32));
    spotlightPoolGeo.rotateX(-Math.PI / 2);
    const spotlightPoolMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xffd57d,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const spotlightPoolMesh = new THREE.Mesh(spotlightPoolGeo, spotlightPoolMat);
    spotlightPoolMesh.visible = false;
    spotlightPoolMesh.renderOrder = 3;
    scene.add(spotlightPoolMesh);

    // 6. Pooled Castling Dual Stone-Shield Rune Pulse (King & Rook squares simultaneously)
    const castleRuneMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xe6c36a,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const castleRuneMeshA = new THREE.Mesh(runeFlashGeo, castleRuneMat);
    castleRuneMeshA.visible = false;
    castleRuneMeshA.renderOrder = 7;
    scene.add(castleRuneMeshA);

    const castleRuneMeshB = new THREE.Mesh(runeFlashGeo, castleRuneMat);
    castleRuneMeshB.visible = false;
    castleRuneMeshB.renderOrder = 7;
    scene.add(castleRuneMeshB);

    const stoneShieldPulse: StoneShieldPulseEffect = {
      active: false,
      life: 0,
      maxLife: 0.58,
    };

    // 6b. Pooled Wizard Voice Command Arcane Gold Confirmation Ring
    const voiceConfirmMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xf5d76e,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const voiceConfirmMesh = new THREE.Mesh(runeFlashGeo, voiceConfirmMat);
    voiceConfirmMesh.visible = false;
    voiceConfirmMesh.renderOrder = 8;
    scene.add(voiceConfirmMesh);

    const voiceConfirmPulse = {
      active: false,
      life: 0,
      maxLife: 0.62,
    };
    let lastVoiceConfirmNonce = -1;

    function triggerVoiceConfirm(flash: { square: Square; nonce: number } | null) {
      if (!flash || stateRef.current.isTitleMode) return;
      if (flash.nonce === lastVoiceConfirmNonce) return;
      lastVoiceConfirmNonce = flash.nonce;

      squareToWorld(flash.square, voiceConfirmMesh.position, 0.045);
      voiceConfirmMesh.visible = true;
      if (prefersReducedMotion) {
        voiceConfirmMesh.scale.set(1.05, 1, 1.05);
        voiceConfirmMesh.rotation.z = 0;
        voiceConfirmMat.opacity = 0.85;
        voiceConfirmPulse.active = true;
        voiceConfirmPulse.life = 0.35;
        requestRender();
      } else {
        voiceConfirmMesh.scale.set(0.65, 1, 0.65);
        voiceConfirmMesh.rotation.z = 0;
        voiceConfirmMat.opacity = 0.95;
        voiceConfirmPulse.active = true;
        voiceConfirmPulse.life = 0;
        ensureLoopRunning();
      }
    }

    // 7. Pooled En Passant Translucent Ghost Slash Crescent
    const ghostSlashGeo = trackDisp(new THREE.RingGeometry(0.32, 0.82, 22, 1, -1.05, 2.1));
    ghostSlashGeo.rotateX(-Math.PI / 2);
    const ghostSlashMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0x9cf7f2,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const ghostSlashMesh = new THREE.Mesh(ghostSlashGeo, ghostSlashMat);
    ghostSlashMesh.visible = false;
    ghostSlashMesh.renderOrder = 9;
    scene.add(ghostSlashMesh);

    const ghostSlash: GhostSlashEffect = {
      active: false,
      life: 0,
      maxLife: 0.44,
      baseAngle: 0,
    };

    // 8. Pooled Promotion Dissolving Pawn Silhouette (reuses pieceLib geometry, zero runtime allocations)
    const promoDissolveMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xfff3d4,
        emissive: 0x4ff6ea,
        emissiveIntensity: 1.25,
        roughness: 0.25,
        metalness: 0.35,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    const promoDissolveGroup = pieceLib.buildPieceMesh(
      'p',
      'w',
      promoDissolveMat,
      promoDissolveMat,
      contactShadowMat,
    );
    promoDissolveGroup.traverse((child) => {
      if ((child as THREE.Mesh).material === contactShadowMat) {
        child.visible = false;
      }
      child.castShadow = false;
      child.receiveShadow = false;
    });
    promoDissolveGroup.visible = false;
    scene.add(promoDissolveGroup);

    const promoDissolve: PromoDissolveEffect = {
      active: false,
      life: 0,
      maxLife: 0.44,
      x: 0,
      z: 0,
    };

    // 9. Pooled Tactical Motif 3D Spell Overlays (Fork Lightning Arcs, 1.4s Pin/Skewer Crimson Laser, Discovered Check Ray Flash)
    const FORK_PTS = 11;
    const forkPosBufA = new Float32Array(FORK_PTS * 3);
    const forkPosBufB = new Float32Array(FORK_PTS * 3);
    const forkGeoA = trackDisp(new THREE.BufferGeometry());
    forkGeoA.setAttribute('position', new THREE.BufferAttribute(forkPosBufA, 3));
    const forkGeoB = trackDisp(new THREE.BufferGeometry());
    forkGeoB.setAttribute('position', new THREE.BufferAttribute(forkPosBufB, 3));

    const forkArcMatCyan = trackDisp(
      new THREE.LineBasicMaterial({
        color: 0x5cf6ee,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const forkArcMatGold = trackDisp(
      new THREE.LineBasicMaterial({
        color: 0xffd966,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const forkArcCyanA = new THREE.Line(forkGeoA, forkArcMatCyan);
    const forkArcCyanB = new THREE.Line(forkGeoB, forkArcMatCyan);
    const forkArcGoldA = new THREE.Line(forkGeoA, forkArcMatGold);
    const forkArcGoldB = new THREE.Line(forkGeoB, forkArcMatGold);
    forkArcGoldA.position.y = 0.04;
    forkArcGoldB.position.y = 0.04;
    [forkArcCyanA, forkArcCyanB, forkArcGoldA, forkArcGoldB].forEach((ln) => {
      ln.visible = false;
      ln.renderOrder = 9;
      ln.frustumCulled = false;
      scene.add(ln);
    });

    const motifTargetRingGeo = trackDisp(new THREE.RingGeometry(0.32, 0.46, 28));
    motifTargetRingGeo.rotateX(-Math.PI / 2);
    const forkRingMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0x6ef7ee,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const forkRingA = new THREE.Mesh(motifTargetRingGeo, forkRingMat);
    const forkRingB = new THREE.Mesh(motifTargetRingGeo, forkRingMat);
    forkRingA.visible = false;
    forkRingB.visible = false;
    forkRingA.renderOrder = 8;
    forkRingB.renderOrder = 8;
    scene.add(forkRingA);
    scene.add(forkRingB);

    // Pooled Crimson Pin / Skewer Targeting Laser Line (1.4s duration)
    const laserCoreGeo = trackDisp(new THREE.PlaneGeometry(1, 0.068));
    laserCoreGeo.rotateX(-Math.PI / 2);
    const laserGlowGeo = trackDisp(new THREE.PlaneGeometry(1, 0.24));
    laserGlowGeo.rotateX(-Math.PI / 2);
    const pinLaserCoreMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xff9aa2,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    );
    const pinLaserGlowMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xe62938,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    );
    const pinLaserCoreMesh = new THREE.Mesh(laserCoreGeo, pinLaserCoreMat);
    const pinLaserGlowMesh = new THREE.Mesh(laserGlowGeo, pinLaserGlowMat);
    pinLaserCoreMesh.visible = false;
    pinLaserGlowMesh.visible = false;
    pinLaserCoreMesh.renderOrder = 9;
    pinLaserGlowMesh.renderOrder = 8;
    scene.add(pinLaserGlowMesh);
    scene.add(pinLaserCoreMesh);

    const pinReticleMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xff3b47,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const pinReticleMid = new THREE.Mesh(motifTargetRingGeo, pinReticleMat);
    const pinReticleRear = new THREE.Mesh(motifTargetRingGeo, pinReticleMat);
    pinReticleMid.visible = false;
    pinReticleRear.visible = false;
    pinReticleMid.renderOrder = 8;
    pinReticleRear.renderOrder = 8;
    scene.add(pinReticleMid);
    scene.add(pinReticleRear);

    // Pooled Discovered Check Flash Pulse Beam
    const discBeamCoreMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xfff4cf,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    );
    const discBeamGlowMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0xf4c84d,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    );
    const discBeamCoreMesh = new THREE.Mesh(laserCoreGeo, discBeamCoreMat);
    const discBeamGlowMesh = new THREE.Mesh(laserGlowGeo, discBeamGlowMat);
    discBeamCoreMesh.visible = false;
    discBeamGlowMesh.visible = false;
    discBeamCoreMesh.renderOrder = 9;
    discBeamGlowMesh.renderOrder = 8;
    scene.add(discBeamGlowMesh);
    scene.add(discBeamCoreMesh);

    const discOriginRingMat = trackDisp(
      new THREE.MeshBasicMaterial({
        color: 0x7ceae4,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const discOriginRing = new THREE.Mesh(motifTargetRingGeo, discOriginRingMat);
    discOriginRing.visible = false;
    discOriginRing.renderOrder = 8;
    scene.add(discOriginRing);

    const motifFx = {
      active: false,
      kind: '' as '' | 'fork' | 'pin' | 'discovered',
      life: 0,
      maxLife: 1.4,
      jitterTimer: 0,
      origin: new THREE.Vector3(),
      targetA: new THREE.Vector3(),
      targetB: new THREE.Vector3(),
      rayDist: 1,
    };

    function updateForkArcPositions(
      geo: THREE.BufferGeometry,
      from: THREE.Vector3,
      to: THREE.Vector3,
      jitterAmp: number,
    ) {
      const attr = geo.getAttribute('position') as THREE.BufferAttribute;
      const dx = to.x - from.x;
      const dz = to.z - from.z;
      const len = Math.hypot(dx, dz) || 1;
      const perpX = -dz / len;
      const perpZ = dx / len;
      for (let i = 0; i < FORK_PTS; i++) {
        const u = i / (FORK_PTS - 1);
        const arcY = 0.62 + Math.sin(u * Math.PI) * (0.42 + len * 0.05);
        const envelope = Math.sin(u * Math.PI);
        const sideJitter =
          i === 0 || i === FORK_PTS - 1 ? 0 : (Math.random() * 2 - 1) * jitterAmp * envelope;
        const yJitter =
          i === 0 || i === FORK_PTS - 1 ? 0 : (Math.random() * 2 - 1) * jitterAmp * 0.5 * envelope;
        attr.setXYZ(
          i,
          from.x + dx * u + perpX * sideJitter,
          arcY + yJitter,
          from.z + dz * u + perpZ * sideJitter,
        );
      }
      attr.needsUpdate = true;
    }

    function hideAllMotifFx() {
      motifFx.active = false;
      motifFx.kind = '';
      forkArcCyanA.visible = false;
      forkArcCyanB.visible = false;
      forkArcGoldA.visible = false;
      forkArcGoldB.visible = false;
      forkRingA.visible = false;
      forkRingB.visible = false;
      pinLaserCoreMesh.visible = false;
      pinLaserGlowMesh.visible = false;
      pinReticleMid.visible = false;
      pinReticleRear.visible = false;
      discBeamCoreMesh.visible = false;
      discBeamGlowMesh.visible = false;
      discOriginRing.visible = false;
    }

    let lastHandledMotifNonce = -1;

    function triggerTacticalMotif(motif: TacticalMotif | null) {
      if (!motif || stateRef.current.isTitleMode) {
        hideAllMotifFx();
        requestRender();
        return;
      }
      const nonce = motif.nonce ?? 0;
      if (nonce === lastHandledMotifNonce) return;
      lastHandledMotifNonce = nonce;

      hideAllMotifFx();
      squareToWorld(motif.attackerSquare, motifFx.origin, 0.56);

      if ((motif.type === 'royal_fork' || motif.type === 'fork') && motif.targetSquares.length >= 2) {
        squareToWorld(motif.targetSquares[0], motifFx.targetA, 0.56);
        squareToWorld(motif.targetSquares[1], motifFx.targetB, 0.56);
        motifFx.active = true;
        motifFx.kind = 'fork';
        motifFx.life = 0;
        motifFx.maxLife = 1.25;
        motifFx.jitterTimer = 0;

        const initJitter = prefersReducedMotion ? 0 : 0.14;
        updateForkArcPositions(forkGeoA, motifFx.origin, motifFx.targetA, initJitter);
        updateForkArcPositions(forkGeoB, motifFx.origin, motifFx.targetB, initJitter);

        forkArcCyanA.visible = true;
        forkArcCyanB.visible = true;
        forkArcGoldA.visible = true;
        forkArcGoldB.visible = true;
        forkRingA.position.set(motifFx.targetA.x, 0.04, motifFx.targetA.z);
        forkRingB.position.set(motifFx.targetB.x, 0.04, motifFx.targetB.z);
        forkRingA.visible = true;
        forkRingB.visible = true;

        spawnParticles(motifFx.origin.x, 0.72, motifFx.origin.z, 0x5cf6ee, 8, 1.8, 1.5, 0, 0, 0, 0.52, 6.2, 0.42);
        spawnParticles(motifFx.targetA.x, 0.65, motifFx.targetA.z, 0xffd966, 7, 1.5, 1.3, 0, 0, 0, 0.48, 6.4, 0.42);
        spawnParticles(motifFx.targetB.x, 0.65, motifFx.targetB.z, 0x5cf6ee, 7, 1.5, 1.3, 0, 0, 0, 0.48, 6.4, 0.42);
        ensureLoopRunning();
        return;
      }

      if ((motif.type === 'absolute_pin' || motif.type === 'skewer') && motif.targetSquares.length >= 2) {
        squareToWorld(motif.targetSquares[0], motifFx.targetA, 0.54);
        squareToWorld(motif.targetSquares[1], motifFx.targetB, 0.54);
        const dx = motifFx.targetB.x - motifFx.origin.x;
        const dz = motifFx.targetB.z - motifFx.origin.z;
        const dist = Math.hypot(dx, dz);
        const angle = -Math.atan2(dz, dx);
        const mx = (motifFx.origin.x + motifFx.targetB.x) * 0.5;
        const mz = (motifFx.origin.z + motifFx.targetB.z) * 0.5;

        motifFx.active = true;
        motifFx.kind = 'pin';
        motifFx.life = 0;
        motifFx.maxLife = 1.4;
        motifFx.rayDist = Math.max(0.4, dist);

        pinLaserCoreMesh.position.set(mx, 0.54, mz);
        pinLaserCoreMesh.rotation.y = angle;
        pinLaserCoreMesh.scale.set(motifFx.rayDist, 1, 1);
        pinLaserCoreMesh.visible = true;

        pinLaserGlowMesh.position.set(mx, 0.52, mz);
        pinLaserGlowMesh.rotation.y = angle;
        pinLaserGlowMesh.scale.set(motifFx.rayDist, 1, 1);
        pinLaserGlowMesh.visible = true;

        pinReticleMid.position.set(motifFx.targetA.x, 0.042, motifFx.targetA.z);
        pinReticleRear.position.set(motifFx.targetB.x, 0.042, motifFx.targetB.z);
        pinReticleMid.visible = true;
        pinReticleRear.visible = true;

        ensureLoopRunning();
        return;
      }

      if (motif.type === 'discovered_check' && motif.targetSquares.length >= 1) {
        squareToWorld(motif.targetSquares[0], motifFx.targetA, 0.58);
        const dx = motifFx.targetA.x - motifFx.origin.x;
        const dz = motifFx.targetA.z - motifFx.origin.z;
        const dist = Math.hypot(dx, dz);
        const angle = -Math.atan2(dz, dx);
        const mx = (motifFx.origin.x + motifFx.targetA.x) * 0.5;
        const mz = (motifFx.origin.z + motifFx.targetA.z) * 0.5;

        motifFx.active = true;
        motifFx.kind = 'discovered';
        motifFx.life = 0;
        motifFx.maxLife = 1.0;
        motifFx.rayDist = Math.max(0.4, dist);

        discBeamCoreMesh.position.set(mx, 0.58, mz);
        discBeamCoreMesh.rotation.y = angle;
        discBeamCoreMesh.scale.set(motifFx.rayDist, 1, 1);
        discBeamCoreMesh.visible = true;

        discBeamGlowMesh.position.set(mx, 0.56, mz);
        discBeamGlowMesh.rotation.y = angle;
        discBeamGlowMesh.scale.set(motifFx.rayDist, 1, 1);
        discBeamGlowMesh.visible = true;

        if (motif.movedFromSquare) {
          squareToWorld(motif.movedFromSquare, motifFx.targetB, 0.045);
          discOriginRing.position.copy(motifFx.targetB);
          discOriginRing.visible = true;
        }
        spawnParticles(motifFx.targetA.x, 0.7, motifFx.targetA.z, 0xf4c84d, 10, 2.0, 1.5, 0, 0, 0, 0.55, 6.0, 0.45);
        ensureLoopRunning();
      }
    }

    // Runtime simulation state (zero allocations during ticks)
    let activeParticleCount = 0;
    let particleCursor = 0;
    let cameraTrauma = 0;
    let hitStopRemaining = 0;
    let checkmateSlowMoRemaining = 0;
    /** Aftershocks that keep the checkmate going while the army falls. */
    let mateBursts: { at: number; sq: Square }[] = [];
    let mateClock = 0;
    let mateApproach = false;
    let userOrbited = false;
    let checkmateMoodTarget = 0;
    let checkmateMoodBlend = 0;
    let drawMoodTarget = 0;
    let drawMoodBlend = 0;
    let cinematicPhase: CinematicCamPhase = 'idle';
    let cinematicHoldRemaining = 0;
    let cinematicOrbitElapsed = 0;
    let cinematicOrbitRadius = 7.2;
    let cinematicOrbitBaseAngle = 0;
    let cinematicOrbitY = 5.4;
    let desiredCamPos: THREE.Vector3 | null = null;
    let desiredCamTarget: THREE.Vector3 | null = null;
    let currentTextures: ThemeTextureBundle | null = null;
    let currentFinishBundle: PieceFinishBundle | null = null;
    let lastHandledMoveNonce = -1;
    let lastSpecialMoveKey = '';
    let lastCheckmateKey = '';

    function spawnParticles(
      x: number,
      y: number,
      z: number,
      colorHex: number,
      count: number,
      upwardBoost: number,
      radialSpeed: number,
      dirX = 0,
      dirZ = 0,
      directionalForce = 0,
      scaleBase = 0.72,
      gravity = 9.5,
      maxLifeBase = 0.56,
    ) {
      if (prefersReducedMotion) return;
      _colorScratch.setHex(colorHex);
      let spawned = 0;
      for (let attempt = 0; attempt < PARTICLE_COUNT && spawned < count; attempt++) {
        const idx = (particleCursor + attempt) % PARTICLE_COUNT;
        const p = particles[idx];
        p.active = true;
        p.pos.set(
          x + (Math.random() - 0.5) * 0.24,
          y + Math.random() * 0.16,
          z + (Math.random() - 0.5) * 0.24,
        );
        const angle = Math.random() * Math.PI * 2;
        const spd = radialSpeed * (0.45 + Math.random() * 0.85);
        p.vel.set(
          Math.cos(angle) * spd + dirX * directionalForce * (0.7 + Math.random() * 0.6),
          upwardBoost * (0.55 + Math.random() * 0.75),
          Math.sin(angle) * spd + dirZ * directionalForce * (0.7 + Math.random() * 0.6),
        );
        p.rot.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28);
        p.rotVel.set(
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 12,
        );
        p.life = 0;
        p.maxLife = maxLifeBase + Math.random() * 0.34;
        p.scale = scaleBase * (0.75 + Math.random() * 0.65);
        p.gravity = gravity;
        particleMesh.setColorAt(idx, _colorScratch);
        spawned++;
      }
      particleCursor = (particleCursor + spawned) % PARTICLE_COUNT;
      if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;
      activeParticleCount = Math.min(PARTICLE_COUNT, activeParticleCount + spawned);
      ensureLoopRunning();
    }

    function applyLightingMood() {
      const cm = checkmateMoodBlend;
      const dr = drawMoodBlend;
      const isCardboard = stateRef.current.themeId === 'cardboard';

      // Checkmate dims surrounding board lights into a dramatic spotlight on the mating square
      const cmDim = 1 - cm * 0.78;
      // Draw gently cools and softens warmth into twilight mist
      const drKeyMul = 1 - dr * 0.34;
      const drTorchMul = 1 - dr * 0.45;

      _colorScratch.copy(baseLightTheme.keyColor).lerp(_twilightKeyColor, dr * 0.72);
      keyLight.color.copy(_colorScratch);
      keyLight.intensity = baseLightTheme.keyIntensity * cmDim * drKeyMul;

      rimLight.color.copy(baseLightTheme.rimColor);
      rimLight.intensity = baseLightTheme.rimIntensity * (1 - cm * 0.72) * (1 + dr * 0.12);

      hemiLight.color.copy(baseLightTheme.hemiSky);
      hemiLight.groundColor.copy(baseLightTheme.hemiGround);
      hemiLight.intensity = baseLightTheme.hemiIntensity * (1 - cm * 0.72) * (1 - dr * 0.14);

      _colorScratch.copy(baseLightTheme.torchColor).lerp(_twilightTorchColor, dr * 0.88);
      _colorScratchB.copy(baseLightTheme.torchColor).lerp(_twilightFlameColor, dr * 0.88);
      flameMat.color.copy(_colorScratchB);
      const baseTorchInt = isCardboard
        ? baseLightTheme.torchIntensity * 0.35
        : baseLightTheme.torchIntensity;
      for (let i = 0; i < torchLights.length; i++) {
        torchLights[i].color.copy(_colorScratch);
        torchLights[i].intensity = baseTorchInt * cmDim * drTorchMul;
      }

      if (scene.fog instanceof THREE.FogExp2) {
        _colorScratch.copy(baseLightTheme.fogColor).lerp(_twilightFogColor, dr * 0.78);
        scene.fog.color.copy(_colorScratch);
        scene.fog.density = baseLightTheme.fogDensity + dr * 0.017 + cm * 0.012;
      }

      checkmateSpotlight.intensity = cm * 14.5;
      spotlightPoolMesh.visible = cm > 0.02;
      spotlightPoolMat.opacity = cm * 0.28;
    }

    function syncMoodTargets(snapImmediate = false) {
      const { lastMove: lm, isTitleMode: titleOn } = stateRef.current;
      const nextCm = !titleOn && Boolean(lm?.isCheckmate) ? 1 : 0;
      const nextDr = !titleOn && !lm?.isCheckmate && Boolean(lm?.isDraw) ? 1 : 0;
      checkmateMoodTarget = nextCm;
      drawMoodTarget = nextDr;

      if (nextCm > 0 && lm) {
        const focusSq = lm.to;
        squareToWorld(focusSq, _vec3C, 0);
        checkmateSpotlight.position.set(_vec3C.x, 7.4, _vec3C.z);
        checkmateSpotlight.target.position.set(_vec3C.x, 0.1, _vec3C.z);
        checkmateSpotlight.target.updateMatrixWorld();
        spotlightPoolMesh.position.set(_vec3C.x, 0.019, _vec3C.z);
      }

      if (snapImmediate || prefersReducedMotion) {
        checkmateMoodBlend = checkmateMoodTarget;
        drawMoodBlend = drawMoodTarget;
        applyLightingMood();
        requestRender();
      } else if (
        Math.abs(checkmateMoodBlend - checkmateMoodTarget) > 0.005 ||
        Math.abs(drawMoodBlend - drawMoodTarget) > 0.005
      ) {
        ensureLoopRunning();
      }
    }

    // Streak of light behind sliding pieces, brightest at the piece and fading towards its start
    const trailGeo = trackDisp(new THREE.PlaneGeometry(1, 1));
    trailGeo.rotateX(-Math.PI / 2);
    const trailShade: number[] = [];
    for (let i = 0; i < trailGeo.attributes.position.count; i++) {
      const v = trailGeo.attributes.position.getZ(i) > 0 ? 1 : 0;
      trailShade.push(1, 1, 1, v);
    }
    trailGeo.setAttribute('color', new THREE.Float32BufferAttribute(trailShade, 4));
    const trailMat = trackDisp(
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    const trailMesh = new THREE.Mesh(trailGeo, trailMat);
    trailMesh.visible = false;
    trailMesh.renderOrder = 3;
    scene.add(trailMesh);
    const trail = { from: new THREE.Vector3(), angle: 0, width: 0.3, fading: false };

    function startTrail(from: THREE.Vector3, dirX: number, dirZ: number, hex: number, width: number) {
      trail.from.copy(from);
      trail.angle = Math.atan2(dirX, dirZ);
      trail.width = width;
      trail.fading = false;
      trailMat.color.setHex(hex);
      trailMat.opacity = 0.95;
      trailMesh.rotation.y = trail.angle;
      trailMesh.visible = true;
    }

    function stretchTrail(to: THREE.Vector3) {
      const length = Math.max(0.01, Math.hypot(to.x - trail.from.x, to.z - trail.from.z));
      trailMesh.position.set((to.x + trail.from.x) / 2, 0.04, (to.z + trail.from.z) / 2);
      trailMesh.scale.set(trail.width, 1, length);
    }

    // Pieces that have been knocked over: captured pieces (which vanish) and the mated king (which stays)
    interface FallingPiece {
      group: THREE.Group;
      baseX: number;
      baseZ: number;
      dirX: number;
      dirZ: number;
      life: number;
      duration: number;
      slide: number;
      vanish: boolean;
      /** The king: his fall shakes the camera. */
      heavy: boolean;
      landed: boolean;
    }
    const fallingPieces: FallingPiece[] = [];
    const standingVictims = new Set<THREE.Group>();
    const _fallAxis = new THREE.Vector3();

    function knockOver(
      group: THREE.Group,
      dirX: number,
      dirZ: number,
      duration: number,
      slide: number,
      vanish: boolean,
      delay = 0,
    ) {
      standingVictims.delete(group);
      fallingPieces.push({
        group,
        baseX: group.position.x,
        baseZ: group.position.z,
        dirX,
        dirZ,
        life: -delay,
        duration,
        slide,
        vanish,
        heavy: !vanish && delay === 0,
        landed: false,
      });
      ensureLoopRunning();
    }

    function clearFallingPieces() {
      for (const item of fallingPieces) if (item.vanish) piecesGroup.remove(item.group);
      fallingPieces.length = 0;
      standingVictims.forEach((group) => piecesGroup.remove(group));
      standingVictims.clear();
    }

    function stepFallingPieces(dt: number): boolean {
      for (let i = fallingPieces.length - 1; i >= 0; i--) {
        const item = fallingPieces[i];
        item.life += dt;
        if (item.life < 0) continue;
        const u = Math.min(1, item.life / item.duration);
        // Accelerate into the board, then one small bounce
        const tip = u < 0.78 ? Math.pow(u / 0.78, 2.4) : 1 - Math.sin(((u - 0.78) / 0.22) * Math.PI) * 0.07;
        const angle = tip * (Math.PI / 2 - 0.08);
        _fallAxis.set(item.dirZ, 0, -item.dirX);
        item.group.quaternion.setFromAxisAngle(_fallAxis, angle);
        item.group.position.set(
          item.baseX + item.dirX * item.slide * u,
          Math.sin(angle) * 0.28,
          item.baseZ + item.dirZ * item.slide * u,
        );
        if (!item.landed && u >= 0.78) {
          item.landed = true;
          const tx = item.group.position.x + item.dirX * 0.7;
          const tz = item.group.position.z + item.dirZ * 0.7;
          spawnParticles(tx, 0.08, tz, 0xb8a88c, item.vanish ? 6 : 16, 1.5, 1.0, 0, 0, 0, 0.5, 5, 0.5);
          if (!item.vanish) cameraTrauma = Math.max(cameraTrauma, item.heavy ? 0.45 : 0.16);
        }
        if (item.vanish && u > 0.7) item.group.scale.setScalar(Math.max(0.01, 1 - (u - 0.7) / 0.3));
        if (u >= 1) {
          if (item.vanish) piecesGroup.remove(item.group);
          fallingPieces.splice(i, 1);
        }
      }
      return fallingPieces.length > 0;
    }

    function strikeVictim(anim: PieceAnim) {
      if (!anim.victim) return;
      knockOver(anim.victim, anim.dirX, anim.dirZ, 0.42, 0.55, true);
      anim.victim = undefined;
    }

    /** What happens under a piece when it arrives on an empty square. */
    function triggerLanding(anim: PieceAnim) {
      const { x, z } = anim.to;
      switch (anim.style) {
        case 'pawn_step':
          spawnParticles(x, 0.06, z, 0xa89c86, 5, 0.9, 0.6, 0, 0, 0, 0.36, 4, 0.3);
          break;
        case 'knight_hop':
          triggerShockwave(anim.targetSquare, 0xc9b27a, 1.35, 0.36);
          spawnParticles(x, 0.08, z, 0xb8a88c, 14, 1.9, 1.3, 0, 0, 0, 0.5, 7, 0.42);
          cameraTrauma = Math.max(cameraTrauma, 0.28);
          break;
        case 'bishop_glide':
          triggerShockwave(anim.targetSquare, 0x35d6cc, 1.25, 0.42, 0xd8fffa);
          spawnParticles(x, 0.3, z, 0x7ff5ec, 12, 1.0, 1.5, 0, 0, 0, 0.42, -0.8, 0.6);
          break;
        case 'rook_roll':
          triggerShockwave(anim.targetSquare, 0xb98a55, 1.5, 0.34, 0xe0c9a0);
          spawnParticles(x, 0.08, z, 0xa58f74, 18, 1.4, 1.2, anim.dirX, anim.dirZ, 1.8, 0.62, 7.5, 0.46);
          cameraTrauma = Math.max(cameraTrauma, 0.36);
          break;
        case 'queen_sweep':
          triggerShockwave(anim.targetSquare, 0xf0c04a, 2.0, 0.5, 0xb58cff);
          spawnParticles(x, 0.4, z, 0xf6d365, 14, 2.3, 1.7, 0, 0, 0, 0.5, 3.2, 0.62);
          spawnParticles(x, 0.4, z, 0xb58cff, 10, 1.8, 2.0, 0, 0, 0, 0.46, 2.6, 0.66);
          cameraTrauma = Math.max(cameraTrauma, 0.2);
          break;
        case 'king_march':
          triggerShockwave(anim.targetSquare, 0xd4af37, 1.1, 0.4);
          break;
      }
    }

    /** Live verdict on the move, played on the board itself the moment the grade is known. */
    let queuedGrade: LastMoveVisual | null = null;
    /** The piece that earned a strong grade rises and turns above its square. */
    let gradeLift: { group: THREE.Group; life: number; duration: number; height: number; turns: number } | null = null;
    function triggerGradeEffect(mv: LastMoveVisual) {
      if (!mv.classification || mv.isCheckmate) return;
      // Let the piece arrive first
      if (activeAnims.length > 0) {
        queuedGrade = mv;
        return;
      }
      queuedGrade = null;
      const { x, z } = squareToWorld(mv.to, _vec3A, 0);
      const mover = pieceMeshes.get(mv.to);
      const lift = GRADE_LIFT[mv.classification];
      if (mover && lift && !prefersReducedMotion) {
        gradeLift = { group: mover, life: 0, ...lift };
        ensureLoopRunning();
      }
      switch (mv.classification) {
        case 'brilliant':
          triggerEnergyBeam(mv.to, 0x1bada6, 0xe6fffc, 0xf6d365, 0.95);
          triggerShockwave(mv.to, 0x38e8da, 3.6, 0.85, 0xf6d365);
          spawnParticles(x, 0.45, z, 0x38e8da, 34, 4.6, 3.2, 0, 0, 0, 0.8, 5.2, 1.0);
          spawnParticles(x, 0.6, z, 0xf6d365, 22, 2.2, 3.8, 0, 0, 0, 0.66, 2.2, 1.2);
          cameraTrauma = Math.max(cameraTrauma, 0.35);
          break;
        case 'great':
          triggerShockwave(mv.to, 0x7fb4e0, 2.5, 0.65, 0xffffff);
          spawnParticles(x, 0.35, z, 0x8cc4f2, 22, 2.4, 2.8, 0, 0, 0, 0.6, 3.4, 0.85);
          break;
        case 'best':
          triggerShockwave(mv.to, 0x96bc4b, 2.4, 0.62, 0xe4f7b8);
          spawnParticles(x, 0.3, z, 0xf6d365, 22, 2.0, 2.8, 0, 0, 0, 0.55, 3.0, 0.9);
          break;
        case 'excellent':
          triggerShockwave(mv.to, 0x9ccc4a, 2.4, 0.62, 0xe6f7bd);
          spawnParticles(x, 0.3, z, 0xb4e05c, 20, 1.6, 3.0, 0, 0, 0, 0.55, 3.0, 0.9);
          break;
        case 'good':
          triggerShockwave(mv.to, 0x96af8b, 1.1, 0.42, 0xc8d6c0);
          break;
        case 'book':
          spawnParticles(x, 0.4, z, 0xc8a679, 8, 0.7, 1.2, 0, 0, 0, 0.4, -0.7, 0.8);
          break;
        case 'inaccuracy':
          triggerShockwave(mv.to, 0xf0c15c, 1.3, 0.5, 0x6b5320);
          break;
        case 'mistake':
          triggerShockwave(mv.to, 0xe58f2a, 1.8, 0.5, 0x5a2f08);
          spawnParticles(x, 0.5, z, 0xe58f2a, 12, 1.8, 0.8, 0, 0, 0, 0.5, 9, 0.5);
          cameraTrauma = Math.max(cameraTrauma, 0.34);
          break;
        case 'blunder':
          triggerShockwave(mv.to, 0xe0322e, 2.9, 0.6, 0x4a0808);
          spawnParticles(x, 0.6, z, 0xca3431, 28, 3.2, 1.6, 0, 0, 0, 0.72, 10, 0.7);
          cameraTrauma = Math.max(cameraTrauma, 0.72);
          break;
      }
    }

    function triggerShockwave(
      sq: Square,
      colorHex = 0xf4cf65,
      maxScale = 2.85,
      duration = 0.48,
      innerColorHex = 0xfff0b3,
    ) {
      if (prefersReducedMotion) return;
      squareToWorld(sq, _vec3C, 0.032);
      shockOuterMesh.position.copy(_vec3C);
      shockOuterMesh.scale.set(0.35, 1, 0.35);
      shockOuterMat.color.setHex(colorHex);
      shockOuterMat.opacity = 0.95;
      shockOuterMesh.visible = true;

      shockInnerMesh.position.set(_vec3C.x, 0.036, _vec3C.z);
      shockInnerMesh.scale.set(0.2, 1, 0.2);
      shockInnerMat.color.setHex(innerColorHex);
      shockInnerMat.opacity = 0.9;
      shockInnerMesh.visible = true;

      shockwave.active = true;
      shockwave.life = 0;
      shockwave.maxLife = duration;
      shockwave.maxScale = maxScale;
      ensureLoopRunning();
    }

    function triggerEnergyBeam(
      sq: Square,
      outerHex: number,
      coreHex: number,
      runeHex: number,
      duration = 0.42,
    ) {
      if (prefersReducedMotion) return;
      squareToWorld(sq, _vec3C, 0.03);
      beamOuterMesh.position.set(_vec3C.x, 2.4, _vec3C.z);
      beamOuterMat.color.setHex(outerHex);
      beamOuterMat.opacity = 0.72;
      beamOuterMesh.scale.set(1, 1, 1);
      beamOuterMesh.visible = true;

      beamCoreMesh.position.set(_vec3C.x, 2.45, _vec3C.z);
      beamCoreMat.color.setHex(coreHex);
      beamCoreMat.opacity = 0.95;
      beamCoreMesh.scale.set(1, 1, 1);
      beamCoreMesh.visible = true;

      runeFlashMesh.position.set(_vec3C.x, 0.035, _vec3C.z);
      runeFlashMat.color.setHex(runeHex);
      runeFlashMat.opacity = 0.95;
      runeFlashMesh.scale.set(0.75, 1, 0.75);
      runeFlashMesh.rotation.z = 0;
      runeFlashMesh.visible = true;

      energyBeam.active = true;
      energyBeam.life = 0;
      energyBeam.maxLife = duration;
      ensureLoopRunning();
    }

    function triggerStoneShieldPulse(sqA: Square, sqB: Square | null) {
      if (prefersReducedMotion) return;
      squareToWorld(sqA, _vec3C, 0.034);
      castleRuneMeshA.position.copy(_vec3C);
      castleRuneMeshA.scale.set(0.7, 1, 0.7);
      castleRuneMeshA.rotation.z = 0;
      castleRuneMeshA.visible = true;

      spawnParticles(_vec3C.x, 0.14, _vec3C.z, 0xd8c38a, 10, 1.9, 1.8, 0, 0, 0, 0.56, 8.8, 0.48);

      if (sqB) {
        squareToWorld(sqB, _vec3D, 0.034);
        castleRuneMeshB.position.copy(_vec3D);
        castleRuneMeshB.scale.set(0.7, 1, 0.7);
        castleRuneMeshB.rotation.z = Math.PI / 6;
        castleRuneMeshB.visible = true;
        spawnParticles(_vec3D.x, 0.14, _vec3D.z, 0xa8bfd6, 10, 1.9, 1.8, 0, 0, 0, 0.56, 8.8, 0.48);
      } else {
        castleRuneMeshB.visible = false;
      }

      castleRuneMat.opacity = 0.95;
      stoneShieldPulse.active = true;
      stoneShieldPulse.life = 0;
      stoneShieldPulse.maxLife = 0.58;
      cameraTrauma = Math.max(cameraTrauma, 0.24);
      ensureLoopRunning();
    }

    function triggerGhostSlash(capturedSq: Square, dirX: number, dirZ: number) {
      if (prefersReducedMotion) return;
      squareToWorld(capturedSq, _vec3C, 0.52);
      ghostSlashMesh.position.copy(_vec3C);
      ghostSlash.baseAngle = Math.atan2(dirX, dirZ) - 0.9;
      ghostSlashMesh.rotation.set(0.28, ghostSlash.baseAngle, 0.34);
      ghostSlashMesh.scale.set(0.45, 0.45, 0.45);
      ghostSlashMat.opacity = 0.95;
      ghostSlashMesh.visible = true;
      ghostSlash.active = true;
      ghostSlash.life = 0;
      ghostSlash.maxLife = 0.44;

      // Cool cyan-silver mist particles rising as the adjacent enemy pawn vanishes
      spawnParticles(
        _vec3C.x,
        0.38,
        _vec3C.z,
        0xa7f3f0,
        18,
        1.55,
        1.45,
        dirX,
        dirZ,
        0.8,
        0.74,
        -1.35, // Rising mist
        0.78,
      );
      spawnParticles(
        _vec3C.x,
        0.24,
        _vec3C.z,
        0xd9e8f5,
        12,
        1.15,
        1.1,
        0,
        0,
        0,
        0.62,
        -0.95,
        0.72,
      );
      cameraTrauma = Math.max(cameraTrauma, 0.28);
      ensureLoopRunning();
    }

    function triggerPromotionAscension(sq: Square) {
      if (prefersReducedMotion) return;
      squareToWorld(sq, _vec3C, 0);
      // Vertical golden-cyan Ascension beam
      triggerEnergyBeam(sq, 0xf4cf65, 0x56f5eb, 0x8ef5ee, 0.82);

      // Dissolve pawn upward
      promoDissolve.active = true;
      promoDissolve.life = 0;
      promoDissolve.maxLife = 0.46;
      promoDissolve.x = _vec3C.x;
      promoDissolve.z = _vec3C.z;
      promoDissolveGroup.position.set(_vec3C.x, 0.04, _vec3C.z);
      promoDissolveGroup.scale.set(1, 1, 1);
      promoDissolveGroup.rotation.set(0, 0, 0);
      promoDissolveMat.opacity = 0.95;
      promoDissolveGroup.visible = true;

      // Ascending golden-cyan starlight sparks
      spawnParticles(_vec3C.x, 0.35, _vec3C.z, 0xf6d465, 16, 2.8, 1.15, 0, 0, 0, 0.68, -2.1, 0.74);
      spawnParticles(_vec3C.x, 0.45, _vec3C.z, 0x4ff6ea, 16, 3.2, 1.35, 0, 0, 0, 0.64, -2.4, 0.76);
      ensureLoopRunning();
    }

    function triggerShatteredCrown(kingSq: Square) {
      if (prefersReducedMotion) return;
      squareToWorld(kingSq, _vec3C, 1.05);
      crownRingMesh.position.copy(_vec3C);
      crownRingMesh.scale.set(0.6, 0.6, 0.6);
      crownRingMat.opacity = 1.0;
      crownRingMesh.visible = true;
      crownBurst.active = true;
      crownBurst.life = 0;
      crownBurst.maxLife = 0.95;

      // Slow-floating glowing gold & crimson crown shards (low gravity for 0.35x slow-motion float!)
      spawnParticles(
        _vec3C.x,
        1.08,
        _vec3C.z,
        0xffd75e,
        30,
        2.35,
        2.25,
        0,
        0,
        0,
        0.92,
        0.72,
        1.45,
      );
      spawnParticles(
        _vec3C.x,
        0.85,
        _vec3C.z,
        0xe84848,
        16,
        1.95,
        1.95,
        0,
        0,
        0,
        0.72,
        0.85,
        1.35,
      );
    }

    function triggerCheckmateFinisher(matingSq: Square, kingSq: Square, moveKey: string) {
      if (lastCheckmateKey === moveKey) return;
      lastCheckmateKey = moveKey;

      // Spotlight & dimming always activate (even under reduced-motion, snapped cleanly)
      syncMoodTargets(prefersReducedMotion);

      if (prefersReducedMotion) return;

      mateApproach = false;
      // 0.35x time dilation while the king falls
      checkmateSlowMoRemaining = 1.5;
      hitStopRemaining = 0;

      // Golden-crimson shockwave ring expanding from the winning piece
      triggerShockwave(matingSq, 0xffc84a, 4.4, 0.95, 0xd93636);
      // Fracture defeated King's crown into slow-floating glowing shards
      triggerShatteredCrown(kingSq);
      const king = pieceMeshes.get(kingSq);
      if (king) {
        const a = squareToWorld(matingSq, _vec3A, 0);
        const b = squareToWorld(kingSq, _vec3B, 0);
        const away = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        knockOver(king, (b.x - a.x) / away, (b.z - a.z) / away, 0.85, 0.12, false);
      }
      // The rest of the beaten army goes down behind its king, nearest first, like dominoes
      const { x: kx, z: kz } = squareToWorld(kingSq, _vec3A, 0);
      const loser = king?.userData.pieceColor;
      pieceMeshes.forEach((mesh, sq) => {
        if (sq === kingSq || mesh.userData.pieceColor !== loser || !mesh.visible) return;
        const outX = mesh.position.x - kx;
        const outZ = mesh.position.z - kz;
        const distance = Math.hypot(outX, outZ) || 1;
        knockOver(mesh, outX / distance, outZ / distance, 0.62, 0.1, false, 0.55 + distance * 0.13);
      });
      mateBursts = [
        { at: 0.55, sq: kingSq },
        { at: 1.15, sq: matingSq },
        { at: 1.7, sq: kingSq },
      ];
      mateClock = 0;
      cameraTrauma = 0.95;

      // Camera glide closer + subtle orbital sweep around the mated King
      if (!stateRef.current.isTitleMode) {
        rememberRestingCamera();
        squareToWorld(kingSq, _vec3D, 0.45);
        _camZoomTarget.copy(_camRestTarget).lerp(_vec3D, 0.88);
        _vec3Orbit.copy(_camRestPos).sub(_camZoomTarget);
        cinematicOrbitRadius = Math.min(8, Math.max(5.4, Math.hypot(_vec3Orbit.x, _vec3Orbit.z) * 0.6));
        cinematicOrbitBaseAngle = Math.atan2(_vec3Orbit.x, _vec3Orbit.z);
        cinematicOrbitY = Math.min(5.4, Math.max(3.6, _camRestPos.y * 0.5));
        cinematicOrbitElapsed = 0;
        desiredCamPos = null;
        desiredCamTarget = null;
        cinematicPhase = 'checkmate_orbit';
      }

      ensureLoopRunning();
    }

    function rememberRestingCamera() {
      if (cinematicPhase !== 'idle') return;
      _camRestPos.copy(desiredCamPos ?? camera.position);
      _camRestTarget.copy(desiredCamTarget ?? controls.target);
    }

    /** The mating move itself plays in slow motion while the camera drops in towards the king. */
    function beginMateApproach(kingSq: Square) {
      mateApproach = true;
      if (stateRef.current.isTitleMode) return;
      rememberRestingCamera();
      squareToWorld(kingSq, _vec3D, 0.4);
      _camZoomTarget.copy(_camRestTarget).lerp(_vec3D, 0.6);
      _camZoomPos.copy(_camRestPos).lerp(_camZoomTarget, 0.36);
      _camZoomPos.y *= 0.82;
      desiredCamPos = null;
      desiredCamTarget = null;
      cinematicPhase = 'mate_approach';
    }

    function triggerCinematicZoom(focusSq: Square, isCheckmate: boolean) {
      if (stateRef.current.isTitleMode || prefersReducedMotion) return;
      if (cinematicPhase === 'idle') {
        _camRestPos.copy(camera.position);
        _camRestTarget.copy(controls.target);
      }
      squareToWorld(focusSq, _vec3D, 0.45);
      _camZoomTarget.copy(_camRestTarget).lerp(_vec3D, isCheckmate ? 0.52 : 0.42);
      _camZoomPos.copy(_camRestPos).lerp(_vec3D, isCheckmate ? 0.28 : 0.22);
      _camZoomPos.y = Math.max(4.4, _camZoomPos.y);

      desiredCamPos = null;
      desiredCamTarget = null;
      cinematicPhase = 'zoom_in';
      cinematicHoldRemaining = isCheckmate ? 1.15 : 0.62;
      hitStopRemaining = 0.28;
      ensureLoopRunning();
    }

    function triggerCaptureImpact(anim: PieceAnim) {
      if (prefersReducedMotion) return;
      strikeVictim(anim);
      const theme = THEMES[stateRef.current.themeId];
      squareToWorld(anim.targetSquare, _vec3A, 0.42);

      if (anim.style === 'knight_leap') {
        triggerShockwave(anim.targetSquare, 0xf4cf65, 2.95, 0.5);
        spawnParticles(_vec3A.x, 0.35, _vec3A.z, 0xf4cf65, 16, 4.4, 3.2, 0, 0, 0, 0.82, 10.5, 0.58);
        spawnParticles(_vec3A.x, 0.25, _vec3A.z, theme.particleHex, 14, 3.1, 2.7, 0, 0, 0, 0.72, 11.2, 0.5);
        cameraTrauma = Math.max(cameraTrauma, 0.54);
      } else if (anim.style === 'rook_charge') {
        spawnParticles(
          _vec3A.x,
          0.32,
          _vec3A.z,
          0xff9436,
          16,
          2.6,
          2.1,
          anim.dirX,
          anim.dirZ,
          3.4,
          0.78,
          9.2,
          0.62,
        );
        spawnParticles(
          _vec3A.x,
          0.22,
          _vec3A.z,
          theme.particleHex,
          14,
          1.9,
          2.3,
          anim.dirX,
          anim.dirZ,
          2.2,
          0.88,
          10.8,
          0.54,
        );
        cameraTrauma = Math.max(cameraTrauma, 0.46);
      } else if (anim.style === 'beam_strike') {
        const isQueen = stateRef.current.lastMove?.piece === 'q';
        triggerEnergyBeam(
          anim.targetSquare,
          isQueen ? 0xd4af37 : 0x35d6cc,
          isQueen ? 0xfff5cf : 0xd8fffa,
          isQueen ? 0xf6d365 : 0x56ede4,
          0.42,
        );
        spawnParticles(
          _vec3A.x,
          0.48,
          _vec3A.z,
          isQueen ? 0xf4cf65 : 0x35d6cc,
          22,
          4.8,
          2.6,
          0,
          0,
          0,
          0.74,
          7.8,
          0.64,
        );
        cameraTrauma = Math.max(cameraTrauma, isQueen ? 0.5 : 0.36);
      } else if (anim.style === 'heavy_strike') {
        spawnParticles(
          _vec3A.x,
          0.38,
          _vec3A.z,
          theme.particleHex,
          22,
          3.0,
          1.4,
          anim.dirX,
          anim.dirZ,
          4.2,
          0.76,
          10.5,
          0.55,
        );
        cameraTrauma = Math.max(cameraTrauma, 0.34);
      }

      if (anim.isCheckmate) {
        const kingSq = anim.defeatedKingSquare ?? anim.targetSquare;
        const cmKey = `${stateRef.current.fen}|${anim.targetSquare}`;
        triggerCheckmateFinisher(anim.targetSquare, kingSq, cmKey);
      } else if (anim.capturedPiece === 'q') {
        triggerShockwave(anim.targetSquare, 0xe8c967, 3.2, 0.58);
        triggerCinematicZoom(anim.targetSquare, false);
        cameraTrauma = Math.max(cameraTrauma, 0.72);
      }
    }

    function applyTheme(id: ThemeId) {
      const t = THEMES[id];
      const squares = getBoardColor(stateRef.current.boardColor);
      scene.background = new THREE.Color(t.bg3dHex);
      scene.fog = new THREE.FogExp2(t.fogHex, 0.032);

      if (currentTextures) currentTextures.dispose();
      currentTextures = createThemeTextures(
        id,
        renderer.capabilities.getMaxAnisotropy(),
        squares,
      );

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

      frameMat.color.set(squares ? squares.frame : t.frameHex);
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

      baseLightTheme.keyColor.setHex(t.keyLightHex);
      baseLightTheme.keyIntensity = t.keyLightIntensity;
      baseLightTheme.rimColor.setHex(t.rimLightHex);
      baseLightTheme.rimIntensity = t.rimLightIntensity;
      baseLightTheme.hemiSky.setHex(t.hemiSkyHex);
      baseLightTheme.hemiGround.setHex(t.hemiGroundHex);
      baseLightTheme.hemiIntensity = t.hemiIntensity;
      baseLightTheme.torchColor.setHex(t.torchHex);
      baseLightTheme.torchIntensity = t.torchIntensity;
      baseLightTheme.fogColor.setHex(t.fogHex);

      brazierGroup.visible = id !== 'cardboard';
      applyLightingMood();

      // Re-apply active collectible 3D piece finish on top of theme defaults
      applyPieceFinish(stateRef.current.pieceFinish);
      requestRender();
    }

    function applyPieceFinish(finishId: PieceFinishId) {
      if (currentFinishBundle) {
        currentFinishBundle.dispose();
        currentFinishBundle = null;
      }

      const id = stateRef.current.themeId;
      const t = THEMES[id];

      if (finishId === 'theme_default') {
        whiteBodyMat.map = null;
        whiteBodyMat.emissiveMap = null;
        whiteBodyMat.emissive.setHex(0x000000);
        whiteBodyMat.emissiveIntensity = 0;
        whiteBodyMat.color.setHex(t.whitePieceHex);
        whiteBodyMat.roughness = t.whiteRoughness;
        whiteBodyMat.metalness = t.whiteMetalness;
        whiteBodyMat.bumpMap = currentTextures?.stoneBumpMap ?? null;
        whiteBodyMat.bumpScale = id === 'cardboard' ? 0.012 : 0.004;
        whiteBodyMat.needsUpdate = true;

        whiteTrimMat.color.setHex(t.whitePieceTrimHex);
        whiteTrimMat.roughness = id === 'cardboard' ? 0.7 : 0.22;
        whiteTrimMat.metalness = id === 'cardboard' ? 0.1 : 0.85;
        whiteTrimMat.needsUpdate = true;

        blackBodyMat.map = null;
        blackBodyMat.emissiveMap = null;
        blackBodyMat.emissive.setHex(0x000000);
        blackBodyMat.emissiveIntensity = 0;
        blackBodyMat.color.setHex(t.blackPieceHex);
        blackBodyMat.roughness = t.blackRoughness;
        blackBodyMat.metalness = t.blackMetalness;
        blackBodyMat.bumpMap = currentTextures?.stoneBumpMap ?? null;
        blackBodyMat.bumpScale = id === 'cardboard' ? 0.012 : 0.004;
        blackBodyMat.needsUpdate = true;

        blackTrimMat.color.setHex(t.blackPieceTrimHex);
        blackTrimMat.roughness = id === 'cardboard' ? 0.7 : 0.24;
        blackTrimMat.metalness = id === 'cardboard' ? 0.1 : 0.82;
        blackTrimMat.needsUpdate = true;

        requestRender();
        return;
      }

      const bundle = createPieceFinishBundle(finishId, renderer.capabilities.getMaxAnisotropy());
      currentFinishBundle = bundle;
      if (!bundle) {
        requestRender();
        return;
      }

      whiteBodyMat.map = bundle.whiteMap;
      whiteBodyMat.emissiveMap = bundle.whiteEmissiveMap;
      whiteBodyMat.emissive.setHex(bundle.whiteEmissiveHex);
      whiteBodyMat.emissiveIntensity = bundle.whiteEmissiveIntensity;
      whiteBodyMat.color.setHex(bundle.whiteColorHex);
      whiteBodyMat.roughness = bundle.whiteRoughness;
      whiteBodyMat.metalness = bundle.whiteMetalness;
      whiteBodyMat.bumpMap = bundle.bumpMap;
      whiteBodyMat.bumpScale = bundle.bumpScale;
      whiteBodyMat.needsUpdate = true;

      whiteTrimMat.color.setHex(bundle.whiteTrimHex);
      whiteTrimMat.roughness = bundle.trimRoughness;
      whiteTrimMat.metalness = bundle.trimMetalness;
      whiteTrimMat.needsUpdate = true;

      blackBodyMat.map = bundle.blackMap;
      blackBodyMat.emissiveMap = bundle.blackEmissiveMap;
      blackBodyMat.emissive.setHex(bundle.blackEmissiveHex);
      blackBodyMat.emissiveIntensity = bundle.blackEmissiveIntensity;
      blackBodyMat.color.setHex(bundle.blackColorHex);
      blackBodyMat.roughness = bundle.blackRoughness;
      blackBodyMat.metalness = bundle.blackMetalness;
      blackBodyMat.bumpMap = bundle.bumpMap;
      blackBodyMat.bumpScale = bundle.bumpScale;
      blackBodyMat.needsUpdate = true;

      blackTrimMat.color.setHex(bundle.blackTrimHex);
      blackTrimMat.roughness = bundle.trimRoughness;
      blackTrimMat.metalness = bundle.trimMetalness;
      blackTrimMat.needsUpdate = true;

      if (bundle.pulseSpeed > 0 && !prefersReducedMotion && !isSoftwareGl) {
        ensureLoopRunning();
      } else {
        requestRender();
      }
    }

    function syncFog() {
      const { fogOfWarEnabled: fogOn, fogViewerColor: viewerColor, visibleSquares: vis, isTitleMode: titleOn } =
        stateRef.current;
      const activeFog = Boolean(fogOn && vis && !titleOn);

      fogTiles.forEach((tileGrp, sq) => {
        tileGrp.visible = activeFog && !vis!.has(sq);
      });

      pieceMeshes.forEach((mesh, sq) => {
        const pieceColor = mesh.userData.pieceColor as Color | undefined;
        if (activeFog && pieceColor && pieceColor !== viewerColor && !vis!.has(sq)) {
          mesh.visible = false;
        } else {
          mesh.visible = true;
        }
      });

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
      clearFallingPieces();
      trailMesh.visible = false;
      mateApproach = false;
      queuedGrade = null;
      gradeLift = null;
      mateBursts = [];
      // A new game may end with the same mate as the last one; let it play again
      if (chess.moveNumber() === 1 && chess.turn() === 'w') lastCheckmateKey = '';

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
          mesh.userData.pieceColor = sq.color;
          squareToWorld(sqName, mesh.position, 0);
          piecesGroup.add(mesh);
          pieceMeshes.set(sqName, mesh);
        }
      }
      syncFog();
      syncMoodTargets(prefersReducedMotion);

      // Reset transient promotion dissolve when board rebuilds cleanly
      promoDissolve.active = false;
      promoDissolveGroup.visible = false;

      // Piece-specific & special-move choreography (snaps cleanly under prefers-reduced-motion)
      if (lm && pieceMeshes.has(lm.to) && !prefersReducedMotion) {
        const movedGroup = pieceMeshes.get(lm.to)!;
        const fromPos = squareToWorld(lm.from, new THREE.Vector3(), 0);
        const toPos = squareToWorld(lm.to, new THREE.Vector3(), 0);
        const dx = toPos.x - fromPos.x;
        const dz = toPos.z - fromPos.z;
        const len = Math.hypot(dx, dz) || 1;
        const dirX = dx / len;
        const dirZ = dz / len;

        const inferredCastle =
          Boolean(lm.isCastle) ||
          (lm.piece === 'k' && Math.abs(lm.to.charCodeAt(0) - lm.from.charCodeAt(0)) === 2);

        if (inferredCastle) {
          // Castling ("Fortress Shift"): King glides firmly 2 squares while Rook arcs over & slams down
          const rookSquares =
            lm.castleRookFrom && lm.castleRookTo
              ? { rookFrom: lm.castleRookFrom, rookTo: lm.castleRookTo }
              : deriveCastlingRookSquares(lm.from, lm.to, lm.color);

          movedGroup.position.copy(fromPos);
          activeAnims.push({
            group: movedGroup,
            from: fromPos,
            to: toPos,
            progress: 0,
            duration: 0.42,
            arcHeight: 0.04,
            style: 'castle_king',
            dirX,
            dirZ,
            targetSquare: lm.to,
            isCapture: false,
            impactFired: false,
            dustTimer: 0,
            isCheckmate: lm.isCheckmate,
            defeatedKingSquare: lm.defeatedKingSquare,
          });

          if (rookSquares && pieceMeshes.has(rookSquares.rookTo)) {
            const rookGroup = pieceMeshes.get(rookSquares.rookTo)!;
            const rFromPos = squareToWorld(rookSquares.rookFrom, new THREE.Vector3(), 0);
            const rToPos = squareToWorld(rookSquares.rookTo, new THREE.Vector3(), 0);
            const rdx = rToPos.x - rFromPos.x;
            const rdz = rToPos.z - rFromPos.z;
            const rlen = Math.hypot(rdx, rdz) || 1;
            rookGroup.position.copy(rFromPos);
            activeAnims.push({
              group: rookGroup,
              from: rFromPos,
              to: rToPos,
              progress: 0,
              duration: 0.48,
              arcHeight: 1.15,
              style: 'castle_rook',
              dirX: rdx / rlen,
              dirZ: rdz / rlen,
              targetSquare: rookSquares.rookTo,
              secondarySquare: lm.to,
              isCapture: false,
              impactFired: false,
              dustTimer: 0,
            });
          }
          ensureLoopRunning();
        } else if (lm.promotion) {
          // Pawn Promotion ("Ascension"): vertical golden-cyan beam, dissolving pawn, new piece hover-drop
          movedGroup.position.set(toPos.x, 1.38, toPos.z);
          movedGroup.scale.setScalar(0.01);
          triggerPromotionAscension(lm.to);
          activeAnims.push({
            group: movedGroup,
            from: toPos.clone().setY(1.38),
            to: toPos,
            progress: 0,
            duration: 0.72,
            arcHeight: 0,
            style: 'promotion_ascend',
            dirX,
            dirZ,
            targetSquare: lm.to,
            isCapture: Boolean(lm.captured),
            impactFired: false,
            dustTimer: 0,
            capturedPiece: lm.capturedPiece,
            isCheckmate: lm.isCheckmate,
            defeatedKingSquare: lm.defeatedKingSquare,
          });
          ensureLoopRunning();
        } else if (lm.isEnPassant) {
          // En Passant ("Phantom Strike"): diagonal pawn slide + translucent ghost slash across adjacent pawn
          const capturedSq =
            lm.enPassantCapturedSquare ?? deriveEnPassantCapturedSquare(lm.from, lm.to);
          movedGroup.position.copy(fromPos);
          activeAnims.push({
            group: movedGroup,
            from: fromPos,
            to: toPos,
            progress: 0,
            duration: 0.34,
            arcHeight: 0.12,
            style: 'en_passant_strike',
            dirX,
            dirZ,
            targetSquare: lm.to,
            secondarySquare: capturedSq,
            isCapture: true,
            impactFired: false,
            dustTimer: 0,
            capturedPiece: 'p',
            isCheckmate: lm.isCheckmate,
            defeatedKingSquare: lm.defeatedKingSquare,
          });
          ensureLoopRunning();
        } else {
          const travel = TRAVEL[lm.piece ?? 'p'];
          let { style, duration, arcHeight } = travel;
          // Long slides take slightly longer so the speed feels constant
          if (style !== 'knight_hop') duration *= 0.82 + Math.min(7, len) * 0.055;

          if (lm.captured) {
            if (lm.piece === 'n') {
              style = 'knight_leap';
              duration = 0.38;
              arcHeight = 1.68;
            } else if (lm.piece === 'r') {
              style = 'rook_charge';
              duration = 0.34;
              arcHeight = 0.02;
            } else if (lm.piece === 'b' || lm.piece === 'q') {
              style = 'beam_strike';
              duration = 0.3;
              arcHeight = 0.16;
            } else {
              style = 'heavy_strike';
              duration = 0.29;
              arcHeight = 0.22;
            }
          }

          const mateKingSq = lm.defeatedKingSquare ?? lm.to;
          const playMate =
            Boolean(lm.isCheckmate) && lastCheckmateKey !== `${curFen}|${lm.to}` && !stateRef.current.isTitleMode;
          if (playMate) {
            duration = MATE_APPROACH_DURATION;
            beginMateApproach(mateKingSq);
          }

          // Keep the captured piece standing until it is actually hit
          let victim: THREE.Group | undefined;
          if (lm.captured && lm.capturedPiece) {
            const victimColor = chess.turn();
            victim = pieceLib.buildPieceMesh(
              lm.capturedPiece,
              victimColor,
              victimColor === 'w' ? whiteBodyMat : blackBodyMat,
              victimColor === 'w' ? whiteTrimMat : blackTrimMat,
              contactShadowMat,
            );
            victim.position.copy(toPos);
            piecesGroup.add(victim);
            standingVictims.add(victim);
          }

          if (travel.trailHex && travel.trailWidth) {
            startTrail(fromPos, dirX, dirZ, travel.trailHex, travel.trailWidth);
          }

          movedGroup.position.copy(fromPos);
          activeAnims.push({
            group: movedGroup,
            victim,
            from: fromPos,
            to: toPos,
            progress: 0,
            duration,
            arcHeight,
            style,
            dirX,
            dirZ,
            targetSquare: lm.to,
            isCapture: Boolean(lm.captured),
            impactFired: false,
            dustTimer: 0,
            capturedPiece: lm.capturedPiece,
            isCheckmate: lm.isCheckmate,
            defeatedKingSquare: lm.defeatedKingSquare,
          });
          ensureLoopRunning();
        }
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
        premoveOrigin: pmOrigin,
        queuedPremove: pmQueued,
        touchMoveLockedSquare: lockedSq,
        dojoGuide: guide,
        voiceAmbiguousSquares: voiceAmbig,
        guidedAuraSquare: auraSq,
      } = stateRef.current;

      const addOverlay = (sq: Square, geo: THREE.BufferGeometry, mat: THREE.Material, y: number) => {
        const m = new THREE.Mesh(geo, mat);
        squareToWorld(sq, m.position, y);
        m.renderOrder = 2;
        highlightGroup.add(m);
      };

      const {
        fogOfWarEnabled: fogOn,
        visibleSquares: vis,
        isTitleMode: titleOn,
      } = stateRef.current;
      const activeFog = Boolean(fogOn && vis && !titleOn);

      // Endgame Dojo Coach Overlay: soft illuminated key squares + glowing Rule of the Square border
      if (guide && !titleOn) {
        if (guide.ruleOfSquare) {
          const ros = guide.ruleOfSquare;
          const xMin = ros.minFile - 4.0;
          const xMax = ros.maxFile - 3.0;
          const zMin = 3.0 - ros.maxRank;
          const zMax = 4.0 - ros.minRank;
          const w = Math.max(0.5, xMax - xMin);
          const d = Math.max(0.5, zMax - zMin);
          const cx = (xMin + xMax) * 0.5;
          const cz = (zMin + zMax) * 0.5;

          const fillMat = ros.kingInside ? matRuleDangerFill : matRuleSafeFill;
          const edgeMat = ros.kingInside ? matRuleDangerBorder : matRuleSafeBorder;

          const fillGeo = new THREE.PlaneGeometry(w, d);
          fillGeo.rotateX(-Math.PI / 2);
          const fillMesh = new THREE.Mesh(fillGeo, fillMat);
          fillMesh.position.set(cx, 0.013, cz);
          fillMesh.renderOrder = 1;
          fillMesh.userData.disposeGeo = true;
          highlightGroup.add(fillMesh);

          const edgeThick = 0.09;
          const addEdge = (ew: number, ed: number, ex: number, ez: number) => {
            const eg = new THREE.PlaneGeometry(ew, ed);
            eg.rotateX(-Math.PI / 2);
            const em = new THREE.Mesh(eg, edgeMat);
            em.position.set(ex, 0.031, ez);
            em.renderOrder = 3;
            em.userData.disposeGeo = true;
            highlightGroup.add(em);
          };
          addEdge(w + edgeThick, edgeThick, cx, zMin);
          addEdge(w + edgeThick, edgeThick, cx, zMax);
          addEdge(edgeThick, d + edgeThick, xMin, cz);
          addEdge(edgeThick, d + edgeThick, xMax, cz);
        }

        for (const item of guide.squares) {
          addOverlay(item.square, sqOverlayGeo, dojoSquareFillMats[item.tone], 0.016);
          addOverlay(item.square, dojoRingGeo, dojoSquareRingMats[item.tone], 0.019);
        }
      }

      if (lm) {
        matLastMove.color.set(
          lm.classification ? CLASSIFICATION_META[lm.classification].color : '#D4AF37',
        );
        matLastMove.opacity = lm.classification ? 0.4 : 0.24;
        if (!activeFog || vis!.has(lm.from)) {
          addOverlay(lm.from, sqOverlayGeo, matLastMove, 0.014);
        }
        if (!activeFog || vis!.has(lm.to)) {
          addOverlay(lm.to, sqOverlayGeo, matLastMove, 0.014);
        }
      }

      if (sel) {
        addOverlay(sel, sqOverlayGeo, matSelected, 0.018);
      }

      // Touch-Move Ironman: subtle golden-iron octagonal rune lock ring around the locked piece
      if (lockedSq && !titleOn) {
        addOverlay(lockedSq, sqOverlayGeo, matIronLockFill, 0.019);
        addOverlay(lockedSq, ironLockOuterGeo, matIronLockOuter, 0.026);
        addOverlay(lockedSq, ironLockInnerGeo, matIronLockInner, 0.028);
      }

      // Wizard Voice Command: amber glow + double ring around ambiguous candidate pieces
      if (!titleOn && voiceAmbig && voiceAmbig.length > 0) {
        for (const ambSq of voiceAmbig) {
          addOverlay(ambSq, sqOverlayGeo, matVoiceAmbigFill, 0.022);
          addOverlay(ambSq, ironLockOuterGeo, matVoiceAmbigRing, 0.029);
          addOverlay(ambSq, ringGeo, matVoiceAmbigRing, 0.031);
        }
      }

      // Guided Play "Guided Aura": softly illuminates ONLY the key piece holding the winning idea
      if (!titleOn && auraSq && (!activeFog || vis!.has(auraSq))) {
        addOverlay(auraSq, sqOverlayGeo, matGuidedAuraFill, 0.017);
        addOverlay(auraSq, ringGeo, matGuidedAuraRing, 0.025);
        addOverlay(auraSq, ironLockInnerGeo, matGuidedAuraInner, 0.027);
      }

      // Instant Premove: translucent crimson-rose tint on origin & queued destination squares
      if (!titleOn) {
        if (pmQueued) {
          addOverlay(pmQueued.from, sqOverlayGeo, matPremoveOrigin, 0.021);
          addOverlay(pmQueued.to, sqOverlayGeo, matPremoveTarget, 0.021);
          addOverlay(pmQueued.to, ringGeo, matPremoveRing, 0.026);
        } else if (pmOrigin) {
          addOverlay(pmOrigin, sqOverlayGeo, matPremoveOrigin, 0.021);
          addOverlay(pmOrigin, ringGeo, matPremoveRing, 0.026);
        }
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

    function applyTitleCamera(angle: number) {
      const w = Math.max(container!.clientWidth, 240);
      const h = Math.max(container!.clientHeight, 240);
      const aspect = w / h;
      const isMobilePortrait = aspect < 0.85;
      // On mobile portrait, shift board up into the open top 35-40% showcase window by targeting slightly below it
      const radius = isMobilePortrait ? 12.2 : 10.4;
      const heightY = isMobilePortrait ? 8.2 : 7.4;
      const targetY = isMobilePortrait ? -2.35 : 0.15;

      camera.position.set(
        Math.sin(angle) * radius,
        heightY,
        Math.cos(angle) * radius,
      );
      controls.target.set(0, targetY, 0);
      controls.update();
    }

    const fitCamera = new THREE.PerspectiveCamera();
    function fitBoardDistance(elevation: number, aspect: number): number {
      fitCamera.fov = camera.fov;
      fitCamera.aspect = aspect;
      fitCamera.updateProjectionMatrix();
      let near = 8;
      let far = 40;
      for (let i = 0; i < 18; i++) {
        const d = (near + far) / 2;
        fitCamera.position.set(0, Math.sin(elevation) * d, Math.cos(elevation) * d);
        fitCamera.lookAt(0, 0.15, 0);
        fitCamera.updateMatrixWorld();
        let fits = true;
        for (const x of [-4.3, 4.3]) {
          for (const z of [-4.3, 4.3]) {
            for (const y of [0, 1]) {
              _vec3Proj.set(x, y, z).project(fitCamera);
              if (Math.abs(_vec3Proj.x) > 0.98 || Math.abs(_vec3Proj.y) > 0.96) fits = false;
            }
          }
        }
        if (fits) far = d;
        else near = d;
      }
      return far;
    }

    function resetCamera(orient: Color, instant = false) {
      userOrbited = false;
      cinematicPhase = 'idle';
      hitStopRemaining = 0;
      checkmateSlowMoRemaining = 0;

      if (stateRef.current.isTitleMode) {
        applyTitleCamera(titleOrbitAngle);
        desiredCamPos = null;
        desiredCamTarget = null;
        requestRender();
        return;
      }

      const zSign = orient === 'w' ? 1 : -1;
      const w = Math.max(container!.clientWidth, 240);
      const h = Math.max(container!.clientHeight, 240);
      const aspect = w / h;
      // Pull back exactly far enough for the whole board and its pieces to fit, whatever the screen
      // shape. Tall screens look down more steeply so the board fills the extra height.
      const elevation = aspect < 1.05 ? (64 * Math.PI) / 180 : (54 * Math.PI) / 180;
      const distance = fitBoardDistance(elevation, aspect);
      const distZ = Math.cos(elevation) * distance;
      const heightY = Math.sin(elevation) * distance;
      controls.maxDistance = Math.max(17.5, distance * 1.25);
      // Fog is tuned for a camera about 11 units away; thin it when we stand further back
      baseLightTheme.fogDensity = 0.032 * Math.min(1, 11 / distance);
      applyLightingMood();

      if (instant || prefersReducedMotion) {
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
      if (mv.nonce === lastHandledMoveNonce) return;
      lastHandledMoveNonce = mv.nonce;

      syncMoodTargets(prefersReducedMotion);
      if (prefersReducedMotion) return;

      triggerGradeEffect(mv);

      const moveKey = stateRef.current.highlightFocus
        ? `${stateRef.current.fen}|${mv.from}-${mv.to}|reel-${mv.nonce}`
        : `${stateRef.current.fen}|${mv.from}-${mv.to}`;
      if (moveKey === lastSpecialMoveKey) return;
      lastSpecialMoveKey = moveKey;

      // Checkmate is handled by the move animation itself: the finisher fires when the piece lands
      if (mv.isDraw) {
        // Gentle twilight mist particles drifting softly across the board on Stalemate / Draw
        spawnParticles(0, 0.25, 0, 0x8fb5d9, 22, 0.75, 2.4, 0, 0, 0, 0.65, -0.35, 1.35);
        ensureLoopRunning();
      } else if (mv.isCheck && !mv.captured) {
        cameraTrauma = Math.max(cameraTrauma, 0.5);
        ensureLoopRunning();
      }
    }

    function focusHighlightSquare(
      focus: { square: Square; isCheckmate: boolean; nonce: number } | null,
    ) {
      if (!focus) {
        lastCheckmateKey = '';
        lastSpecialMoveKey = '';
        if (cinematicPhase !== 'idle' && !prefersReducedMotion) {
          cinematicPhase = 'return';
          ensureLoopRunning();
        }
        return;
      }

      // Allow fresh replay of checkmate / special move cinematics during Highlight Reel
      lastCheckmateKey = '';
      lastSpecialMoveKey = '';

      if (stateRef.current.isTitleMode || prefersReducedMotion) return;

      // Checkmate uses the signature slow-motion orbital sweep rather than a static hover
      if (focus.isCheckmate) {
        const lm = stateRef.current.lastMove;
        const mateIsOnItsWay = activeAnims.some((a) => a.isCheckmate);
        if (lm && !mateIsOnItsWay && cinematicPhase !== 'checkmate_orbit') {
          triggerCheckmateFinisher(
            lm.to,
            lm.defeatedKingSquare ?? focus.square,
            `reel-mate-${focus.nonce}`,
          );
        }
        return;
      }

      if (cinematicPhase === 'idle') {
        _camRestPos.copy(camera.position);
        _camRestTarget.copy(controls.target);
      }
      squareToWorld(focus.square, _vec3D, 0.45);
      _camZoomTarget.copy(_camRestTarget).lerp(_vec3D, 0.52);
      _camZoomPos.copy(_camRestPos).lerp(_vec3D, 0.32);
      _camZoomPos.y = Math.max(4.1, _camZoomPos.y);

      desiredCamPos = null;
      desiredCamTarget = null;
      cinematicPhase = 'zoom_in';
      cinematicHoldRemaining = 1.25;
      ensureLoopRunning();
    }

    function syncTitleMode(titleActive: boolean) {
      syncMoodTargets(prefersReducedMotion);
      if (titleActive) {
        cinematicPhase = 'idle';
        hitStopRemaining = 0;
        checkmateSlowMoRemaining = 0;
        desiredCamPos = null;
        desiredCamTarget = null;
        applyTitleCamera(titleOrbitAngle);
        if (!isSoftwareGl && !prefersReducedMotion) {
          ensureLoopRunning();
        } else {
          requestRender();
        }
      } else {
        resetCamera(stateRef.current.orientation, prefersReducedMotion);
      }
    }

    // Cancel camera auto-glide / cinematic zoom immediately if user manually orbits
    const onControlStart = () => {
      userOrbited = true;
      desiredCamPos = null;
      desiredCamTarget = null;
      cinematicPhase = 'idle';
    };
    const onControlChange = () => {
      requestRender(false); // moving the camera leaves the shadows as they are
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
    let titleOrbitAngle = 0.42;
    let ambientOnly = false;
    let shadowsDirty = true;
    let wasAnimating = false;
    let fullRateUntil = 0;
    let paceFrames = 0;
    let paceSlowFrames = 0;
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

      const { fogOfWarEnabled: fogOn, visibleSquares: vis } = stateRef.current;
      const shroudedTarget = Boolean(fogOn && vis && lm && !vis.has(lm.to));
      if (!lm || !lm.classification || mateApproach || stateRef.current.isTitleMode || shroudedTarget) {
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

    function emitTrailSpark(anim: PieceAnim, dt: number, every: number, hex: number, gravity: number) {
      anim.dustTimer += dt;
      if (anim.dustTimer < every) return;
      anim.dustTimer = 0;
      const { x, y, z } = anim.group.position;
      spawnParticles(
        x - anim.dirX * 0.2, y + 0.12, z - anim.dirZ * 0.2,
        hex, 2, 0.5, 0.6, -anim.dirX, -anim.dirZ, 0.5, 0.42, gravity, 0.42,
      );
    }

    function stepSimulation(rawDt: number): boolean {
      let keepAnimating = false;
      let ambient = false;

      // Time Dilation: 0.35x Slow-Motion Checkmate Finisher (1.4s) or 280ms capture Hit-Stop
      let simDt = rawDt;
      if (mateApproach && activeAnims.length > 0) {
        simDt = rawDt * MATE_APPROACH_SPEED;
        keepAnimating = true;
      } else if (checkmateSlowMoRemaining > 0) {
        checkmateSlowMoRemaining = Math.max(0, checkmateSlowMoRemaining - rawDt);
        simDt = rawDt * 0.35;
        keepAnimating = true;
      } else if (hitStopRemaining > 0) {
        hitStopRemaining = Math.max(0, hitStopRemaining - rawDt);
        simDt = rawDt * 0.14;
        keepAnimating = true;
      }

      // Smooth Lighting Mood Blending (Checkmate Spotlight Dimming & Draw Twilight Mist)
      let moodChanged = false;
      if (Math.abs(checkmateMoodBlend - checkmateMoodTarget) > 0.004) {
        const rate = checkmateMoodTarget > checkmateMoodBlend ? 4.2 : 3.0;
        checkmateMoodBlend += (checkmateMoodTarget - checkmateMoodBlend) * (1 - Math.exp(-rate * rawDt));
        if (Math.abs(checkmateMoodBlend - checkmateMoodTarget) <= 0.004) {
          checkmateMoodBlend = checkmateMoodTarget;
        }
        moodChanged = true;
        keepAnimating = true;
      }
      if (Math.abs(drawMoodBlend - drawMoodTarget) > 0.004) {
        const rate = drawMoodTarget > drawMoodBlend ? 2.2 : 3.2;
        drawMoodBlend += (drawMoodTarget - drawMoodBlend) * (1 - Math.exp(-rate * rawDt));
        if (Math.abs(drawMoodBlend - drawMoodTarget) <= 0.004) {
          drawMoodBlend = drawMoodTarget;
        }
        moodChanged = true;
        keepAnimating = true;
      }
      if (moodChanged) {
        applyLightingMood();
      }

      // Subtle torch flicker & emissive piece vein pulse (disabled under prefers-reduced-motion)
      if (!prefersReducedMotion) {
        const nowSec = performance.now() * 0.001;
        const torchScaleBase = 1 - drawMoodBlend * 0.18;
        for (let i = 0; i < torchFlameMeshes.length; i++) {
          const f = torchScaleBase + Math.sin(nowSec * 6.5 + i * 1.7) * 0.14 * (1 - drawMoodBlend * 0.5);
          torchFlameMeshes[i].scale.set(f, 1.15 * f, f);
        }
        if (currentFinishBundle && currentFinishBundle.pulseSpeed > 0 && !isSoftwareGl) {
          const wave = Math.sin(nowSec * currentFinishBundle.pulseSpeed) * currentFinishBundle.pulseAmplitude;
          whiteBodyMat.emissiveIntensity = Math.max(0.15, currentFinishBundle.whiteEmissiveIntensity + wave * 0.6);
          blackBodyMat.emissiveIntensity = Math.max(0.25, currentFinishBundle.blackEmissiveIntensity + wave);
          ambient = true;
        }
      }

      // Subtle, ultra-slow ambient camera orbit on the Title Screen (pauses on match start or reduced motion)
      if (stateRef.current.isTitleMode && !isSoftwareGl && !prefersReducedMotion) {
        titleOrbitAngle += rawDt * 0.085;
        applyTitleCamera(titleOrbitAngle);
        ambient = true;
      }

      // Piece-specific & special-move animations
      for (let i = activeAnims.length - 1; i >= 0; i--) {
        const anim = activeAnims[i];
        anim.progress += simDt / anim.duration;

        if (anim.progress >= 1) {
          anim.group.position.copy(anim.to);
          anim.group.rotation.set(0, 0, 0);
          anim.group.scale.set(1, 1, 1);
          if (anim.style === 'castle_rook' && !anim.impactFired) {
            anim.impactFired = true;
            triggerStoneShieldPulse(anim.targetSquare, anim.secondarySquare ?? null);
          } else if (anim.style === 'en_passant_strike' && !anim.impactFired) {
            anim.impactFired = true;
            if (anim.secondarySquare) {
              triggerGhostSlash(anim.secondarySquare, anim.dirX, anim.dirZ);
            }
            if (anim.isCheckmate) {
              triggerCheckmateFinisher(
                anim.targetSquare,
                anim.defeatedKingSquare ?? anim.targetSquare,
                `${stateRef.current.fen}|${anim.targetSquare}`,
              );
            }
          } else if (anim.style === 'promotion_ascend' && !anim.impactFired) {
            anim.impactFired = true;
            triggerShockwave(anim.targetSquare, 0x4ff6ea, 2.55, 0.52, 0xf4cf65);
            if (anim.isCheckmate) {
              triggerCheckmateFinisher(
                anim.targetSquare,
                anim.defeatedKingSquare ?? anim.targetSquare,
                `${stateRef.current.fen}|${anim.targetSquare}`,
              );
            }
          } else if (anim.isCapture && !anim.impactFired) {
            anim.impactFired = true;
            triggerCaptureImpact(anim);
          } else if (!anim.isCapture && !anim.impactFired) {
            anim.impactFired = true;
            triggerLanding(anim);
          }
          if (anim.isCheckmate) {
            // No-op if the impact above already started it
            triggerCheckmateFinisher(
              anim.targetSquare,
              anim.defeatedKingSquare ?? anim.targetSquare,
              `${stateRef.current.fen}|${anim.targetSquare}`,
            );
          }
          trail.fading = true;
          activeAnims.splice(i, 1);
          if (activeAnims.length === 0) {
            mateApproach = false;
            if (queuedGrade) triggerGradeEffect(queuedGrade);
          }
          continue;
        }

        keepAnimating = true;
        const t = anim.progress;

        if (anim.style === 'castle_king') {
          // Firm grounded two-square King glide
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          anim.group.position.lerpVectors(anim.from, anim.to, ease);
          anim.group.position.y += Math.sin(t * Math.PI) * anim.arcHeight;
        } else if (anim.style === 'castle_rook') {
          // Rook rises smoothly in an arc, vaults over the King, and slams down
          const ease = 1 - Math.pow(1 - t, 2.35);
          anim.group.position.lerpVectors(anim.from, anim.to, ease);
          const vaultArc = Math.sin(Math.pow(t, 0.88) * Math.PI) * anim.arcHeight;
          anim.group.position.y += vaultArc;
          const bankTilt = Math.sin(t * Math.PI * 2) * 0.14;
          anim.group.rotation.z = -anim.dirX * bankTilt;
          if (t >= 0.9 && !anim.impactFired) {
            anim.impactFired = true;
            triggerStoneShieldPulse(anim.targetSquare, anim.secondarySquare ?? null);
          }
        } else if (anim.style === 'promotion_ascend') {
          // Wait briefly while pawn dissolves upward, then materialize with subtle hover drop
          if (t < 0.24) {
            anim.group.scale.setScalar(0.01);
            anim.group.position.set(anim.to.x, 1.38, anim.to.z);
          } else {
            const u = (t - 0.24) / 0.76;
            const scaleEase = Math.min(1, u / 0.32);
            const sc = 0.25 + (1 - Math.pow(1 - scaleEase, 3)) * 0.75;
            anim.group.scale.setScalar(sc);
            // Smooth hover drop with gentle cushion settle
            const dropEase = 1 - Math.pow(1 - u, 3);
            const hoverSettle = u > 0.78 ? Math.sin(((u - 0.78) / 0.22) * Math.PI) * 0.08 : 0;
            anim.group.position.set(anim.to.x, (1 - dropEase) * 1.38 + hoverSettle, anim.to.z);
            anim.group.rotation.y = (1 - dropEase) * Math.PI * 0.55;
            if (u >= 0.84 && !anim.impactFired) {
              anim.impactFired = true;
              triggerShockwave(anim.targetSquare, 0x4ff6ea, 2.55, 0.52, 0xf4cf65);
              if (anim.isCheckmate) {
                triggerCheckmateFinisher(
                  anim.targetSquare,
                  anim.defeatedKingSquare ?? anim.targetSquare,
                  `${stateRef.current.fen}|${anim.targetSquare}`,
                );
              }
            }
          }
        } else if (anim.style === 'en_passant_strike') {
          // Swift diagonal slide across the adjacent enemy pawn + translucent ghost slash mid-pass
          const ease = 1 - Math.pow(1 - t, 2.6);
          anim.group.position.lerpVectors(anim.from, anim.to, ease);
          anim.group.position.y += Math.sin(t * Math.PI) * anim.arcHeight;
          const lunge = Math.sin(t * Math.PI) * 0.16;
          anim.group.rotation.x = anim.dirZ * lunge;
          anim.group.rotation.z = -anim.dirX * lunge;
          if (t >= 0.48 && !anim.impactFired) {
            anim.impactFired = true;
            if (anim.secondarySquare) {
              triggerGhostSlash(anim.secondarySquare, anim.dirX, anim.dirZ);
            }
            if (anim.isCheckmate) {
              triggerCheckmateFinisher(
                anim.targetSquare,
                anim.defeatedKingSquare ?? anim.targetSquare,
                `${stateRef.current.fen}|${anim.targetSquare}`,
              );
            }
          }
        } else if (anim.style === 'knight_leap') {
          const ease = t < 0.72 ? t / 0.72 : 1;
          const smoothX = 1 - Math.pow(1 - ease, 2.2);
          anim.group.position.lerpVectors(anim.from, anim.to, Math.min(1, smoothX));
          const yArc = Math.sin(Math.pow(t, 0.85) * Math.PI) * anim.arcHeight;
          anim.group.position.y += yArc;
          const tilt = Math.sin(t * Math.PI * 2) * 0.22;
          anim.group.rotation.x = anim.dirZ * tilt;
          anim.group.rotation.z = -anim.dirX * tilt;
          if (t >= 0.88 && !anim.impactFired) {
            anim.impactFired = true;
            triggerCaptureImpact(anim);
          }
        } else if (anim.style === 'rook_charge') {
          const ease = t < 0.16 ? (t / 0.16) * 0.04 : 0.04 + Math.pow((t - 0.16) / 0.84, 2.15) * 0.96;
          anim.group.position.lerpVectors(anim.from, anim.to, Math.min(1, ease));
          anim.group.position.y += Math.sin(t * Math.PI) * anim.arcHeight;
          const ramLean = Math.sin(t * Math.PI) * 0.16;
          anim.group.rotation.x = anim.dirZ * ramLean;
          anim.group.rotation.z = -anim.dirX * ramLean;

          anim.dustTimer += simDt;
          if (anim.dustTimer >= 0.045 && t > 0.18 && t < 0.92) {
            anim.dustTimer = 0;
            spawnParticles(
              anim.group.position.x - anim.dirX * 0.25,
              0.08,
              anim.group.position.z - anim.dirZ * 0.25,
              Math.random() > 0.45 ? 0xd99652 : 0x8b867d,
              3,
              0.85,
              0.65,
              -anim.dirX,
              -anim.dirZ,
              0.9,
              0.46,
              4.2,
              0.38,
            );
          }
          if (t >= 0.92 && !anim.impactFired) {
            anim.impactFired = true;
            triggerCaptureImpact(anim);
          }
        } else if (anim.style === 'beam_strike') {
          const ease = 1 - Math.pow(1 - t, 3);
          anim.group.position.lerpVectors(anim.from, anim.to, ease);
          anim.group.position.y += Math.sin(t * Math.PI) * anim.arcHeight;
          if (t >= 0.72 && !anim.impactFired) {
            anim.impactFired = true;
            triggerCaptureImpact(anim);
          }
        } else if (anim.style === 'heavy_strike') {
          const ease = t < 0.22 ? -(t / 0.22) * 0.08 : -0.08 + Math.pow((t - 0.22) / 0.78, 1.8) * 1.08;
          anim.group.position.lerpVectors(anim.from, anim.to, Math.max(-0.08, Math.min(1, ease)));
          anim.group.position.y += Math.sin(t * Math.PI) * anim.arcHeight;
          const lungeTilt = Math.sin(t * Math.PI) * 0.22;
          anim.group.rotation.x = anim.dirZ * lungeTilt;
          anim.group.rotation.z = -anim.dirX * lungeTilt;
          if (t >= 0.85 && !anim.impactFired) {
            anim.impactFired = true;
            triggerCaptureImpact(anim);
          }
        } else if (anim.style === 'knight_hop') {
          // Crouch, leap over anything in the way, land with weight
          const crouch = 0.18;
          if (t < crouch) {
            const u = t / crouch;
            anim.group.position.copy(anim.from);
            anim.group.scale.set(1 + u * 0.08, 1 - u * 0.16, 1 + u * 0.08);
          } else {
            const u = (t - crouch) / (1 - crouch);
            anim.group.position.lerpVectors(anim.from, anim.to, u);
            anim.group.position.y += Math.sin(u * Math.PI) * anim.arcHeight;
            const stretch = Math.sin(u * Math.PI) * 0.1;
            anim.group.scale.set(1 - stretch * 0.5, 1 + stretch, 1 - stretch * 0.5);
            // Rear up on the way out, dip on the way in
            const pitch = -Math.cos(u * Math.PI) * 0.34 * Math.sin(u * Math.PI);
            anim.group.rotation.set(anim.dirZ * pitch, 0, -anim.dirX * pitch);
          }
        } else if (anim.style === 'bishop_glide') {
          // Weightless diagonal glide, leaning into the line
          const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          anim.group.position.lerpVectors(anim.from, anim.to, ease);
          anim.group.position.y += Math.sin(t * Math.PI) * anim.arcHeight;
          const lean = Math.sin(t * Math.PI) * 0.24;
          anim.group.rotation.set(anim.dirZ * lean, 0, -anim.dirX * lean);
          emitTrailSpark(anim, simDt, 0.03, 0x7ff5ec, -0.5);
        } else if (anim.style === 'rook_roll') {
          // Heavy stone: slow to start, unstoppable, stops dead
          anim.group.position.lerpVectors(anim.from, anim.to, Math.pow(t, 1.9));
          const grind = Math.sin(t * 58) * 0.018;
          anim.group.rotation.set(anim.dirZ * 0.07 + grind, 0, -anim.dirX * 0.07 + grind);
          emitTrailSpark(anim, simDt, 0.028, Math.random() > 0.5 ? 0xb0997c : 0xe08a3c, 4.5);
        } else if (anim.style === 'queen_sweep') {
          // Rises, turns once, and descends trailing gold and violet
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          anim.group.position.lerpVectors(anim.from, anim.to, ease);
          anim.group.position.y += Math.sin(t * Math.PI) * anim.arcHeight;
          anim.group.rotation.y = ease * Math.PI * 2;
          emitTrailSpark(anim, simDt, 0.022, Math.random() > 0.45 ? 0xf6d365 : 0xb58cff, 0.6);
        } else if (anim.style === 'king_march') {
          // Two measured, swaying steps
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          anim.group.position.lerpVectors(anim.from, anim.to, ease);
          anim.group.position.y += Math.abs(Math.sin(t * Math.PI * 2)) * anim.arcHeight;
          anim.group.rotation.z = Math.sin(t * Math.PI * 2) * 0.09;
        } else {
          // Pawn: a short, brisk hop
          const ease = 1 - Math.pow(1 - t, 2);
          anim.group.position.lerpVectors(anim.from, anim.to, ease);
          anim.group.position.y += Math.sin(t * Math.PI) * anim.arcHeight;
          const nod = Math.sin(t * Math.PI) * 0.12;
          anim.group.rotation.set(anim.dirZ * nod, 0, -anim.dirX * nod);
        }
        if (trailMesh.visible && !trail.fading) stretchTrail(anim.group.position);
      }

      if (stepFallingPieces(simDt)) keepAnimating = true;

      if (mateBursts.length > 0) {
        mateClock += simDt;
        keepAnimating = true;
        if (mateClock >= mateBursts[0].at) {
          const { sq } = mateBursts.shift()!;
          const { x, z } = squareToWorld(sq, _vec3A, 0);
          const winner = mateBursts.length === 1;
          triggerShockwave(sq, winner ? 0xffd75e : 0xe0432e, winner ? 5.2 : 6.4, 1.1, 0xffe9a8);
          spawnParticles(x, 0.3, z, winner ? 0xffd75e : 0xff7a3c, 26, 3.4, 4.2, 0, 0, 0, 0.7, 2.4, 1.6);
          if (winner) triggerEnergyBeam(sq, 0xd4af37, 0xfff5cf, 0xf6d365, 1.1);
          cameraTrauma = Math.max(cameraTrauma, 0.5);
        }
      }

      if (gradeLift) {
        gradeLift.life += simDt;
        const u = Math.min(1, gradeLift.life / gradeLift.duration);
        const { group, height, turns } = gradeLift;
        group.position.y = Math.sin(u * Math.PI) * height;
        group.rotation.y = (1 - Math.pow(1 - u, 3)) * Math.PI * 2 * turns;
        if (u >= 1) {
          group.position.y = 0;
          group.rotation.y = 0;
          gradeLift = null;
        } else {
          keepAnimating = true;
        }
      }

      if (trailMesh.visible && trail.fading) {
        trailMat.opacity -= simDt * 2.6;
        if (trailMat.opacity <= 0) trailMesh.visible = false;
        else keepAnimating = true;
      }

      // Pooled Shockwave Ring animation
      if (shockwave.active) {
        shockwave.life += simDt;
        const u = Math.min(1, shockwave.life / shockwave.maxLife);
        if (u >= 1) {
          shockwave.active = false;
          shockOuterMesh.visible = false;
          shockInnerMesh.visible = false;
        } else {
          const easeOut = 1 - Math.pow(1 - u, 3);
          const scOuter = 0.35 + easeOut * shockwave.maxScale;
          const scInner = 0.2 + easeOut * (shockwave.maxScale * 0.74);
          shockOuterMesh.scale.set(scOuter, 1, scOuter);
          shockInnerMesh.scale.set(scInner, 1, scInner);
          shockOuterMat.opacity = (1 - u) * 0.92;
          shockInnerMat.opacity = Math.max(0, (1 - u * 1.15) * 0.88);
          keepAnimating = true;
        }
      }

      // Pooled Energy Beam + Rune Flash animation (Bishop/Queen & Pawn Promotion Ascension)
      if (energyBeam.active) {
        energyBeam.life += simDt;
        const u = Math.min(1, energyBeam.life / energyBeam.maxLife);
        if (u >= 1) {
          energyBeam.active = false;
          beamOuterMesh.visible = false;
          beamCoreMesh.visible = false;
          runeFlashMesh.visible = false;
        } else {
          const flash = u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8;
          const radiusScale = 0.45 + (1 - u) * 0.9;
          beamOuterMesh.scale.set(radiusScale, 1, radiusScale);
          beamCoreMesh.scale.set(radiusScale * 0.85, 1, radiusScale * 0.85);
          beamOuterMat.opacity = flash * 0.65;
          beamCoreMat.opacity = flash * 0.95;

          const runeScale = 0.75 + u * 1.35;
          runeFlashMesh.scale.set(runeScale, 1, runeScale);
          runeFlashMesh.rotation.z = u * Math.PI * 0.65;
          runeFlashMat.opacity = (1 - u) * 0.95;
          keepAnimating = true;
        }
      }

      // Pooled Castling Stone-Shield Rune Pulse (both squares)
      if (stoneShieldPulse.active) {
        stoneShieldPulse.life += simDt;
        const u = Math.min(1, stoneShieldPulse.life / stoneShieldPulse.maxLife);
        if (u >= 1) {
          stoneShieldPulse.active = false;
          castleRuneMeshA.visible = false;
          castleRuneMeshB.visible = false;
        } else {
          const easeOut = 1 - Math.pow(1 - u, 2.4);
          const sc = 0.72 + easeOut * 1.25;
          castleRuneMeshA.scale.set(sc, 1, sc);
          castleRuneMeshA.rotation.z = u * Math.PI * 0.5;
          castleRuneMeshB.scale.set(sc, 1, sc);
          castleRuneMeshB.rotation.z = Math.PI / 6 - u * Math.PI * 0.5;
          castleRuneMat.opacity = (1 - u) * 0.92;
          keepAnimating = true;
        }
      }

      // Pooled Wizard Voice Command Arcane Gold Confirmation Ring
      if (voiceConfirmPulse.active) {
        voiceConfirmPulse.life += simDt;
        const u = Math.min(1, voiceConfirmPulse.life / voiceConfirmPulse.maxLife);
        if (u >= 1) {
          voiceConfirmPulse.active = false;
          voiceConfirmMesh.visible = false;
        } else {
          const easeOut = 1 - Math.pow(1 - u, 2.6);
          const sc = 0.65 + easeOut * 1.35;
          voiceConfirmMesh.scale.set(sc, 1, sc);
          voiceConfirmMesh.rotation.z = u * Math.PI * 0.55;
          voiceConfirmMat.opacity = (1 - u) * 0.95;
          keepAnimating = true;
        }
      }

      // Pooled En Passant Ghost Slash Crescent
      if (ghostSlash.active) {
        ghostSlash.life += simDt;
        const u = Math.min(1, ghostSlash.life / ghostSlash.maxLife);
        if (u >= 1) {
          ghostSlash.active = false;
          ghostSlashMesh.visible = false;
        } else {
          const easeOut = 1 - Math.pow(1 - u, 2.2);
          const sc = 0.55 + easeOut * 1.25;
          ghostSlashMesh.scale.set(sc, sc, sc);
          ghostSlashMesh.rotation.y = ghostSlash.baseAngle + easeOut * 2.45;
          ghostSlashMat.opacity = (u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75) * 0.92;
          keepAnimating = true;
        }
      }

      // Pooled Promotion Dissolving Pawn Silhouette ascending upward
      if (promoDissolve.active) {
        promoDissolve.life += simDt;
        const u = Math.min(1, promoDissolve.life / promoDissolve.maxLife);
        if (u >= 1) {
          promoDissolve.active = false;
          promoDissolveGroup.visible = false;
        } else {
          const ease = 1 - Math.pow(1 - u, 2);
          promoDissolveGroup.position.set(promoDissolve.x, 0.04 + ease * 2.1, promoDissolve.z);
          const sc = Math.max(0.05, 1 - u * 0.82);
          promoDissolveGroup.scale.set(sc, sc * (1 + u * 0.55), sc);
          promoDissolveGroup.rotation.y = u * Math.PI * 1.6;
          promoDissolveMat.opacity = (1 - u) * 0.95;
          keepAnimating = true;
        }
      }

      // Pooled Checkmate Shattered-Crown Ring Burst
      if (crownBurst.active) {
        crownBurst.life += simDt;
        const u = Math.min(1, crownBurst.life / crownBurst.maxLife);
        if (u >= 1) {
          crownBurst.active = false;
          crownRingMesh.visible = false;
        } else {
          const easeOut = 1 - Math.pow(1 - u, 2.5);
          const sc = 0.65 + easeOut * 4.2;
          crownRingMesh.scale.set(sc, sc, sc);
          crownRingMesh.position.y = 1.05 + easeOut * 0.85;
          crownRingMat.opacity = (1 - u) * 0.95;
          keepAnimating = true;
        }
      }

      // Pooled Tactical Motif 3D Spell Overlays (Fork Lightning / 1.4s Pin-Skewer Crimson Laser / Discovered Check Flash)
      if (motifFx.active) {
        motifFx.life += simDt;
        const u = Math.min(1, motifFx.life / motifFx.maxLife);
        if (u >= 1) {
          hideAllMotifFx();
        } else {
          if (motifFx.kind === 'fork') {
            if (!prefersReducedMotion) {
              motifFx.jitterTimer += simDt;
              if (motifFx.jitterTimer >= 0.048) {
                motifFx.jitterTimer = 0;
                const amp = 0.16 * (1 - u * 0.5);
                updateForkArcPositions(forkGeoA, motifFx.origin, motifFx.targetA, amp);
                updateForkArcPositions(forkGeoB, motifFx.origin, motifFx.targetB, amp);
              }
            }
            const env = u < 0.12 ? u / 0.12 : 1 - (u - 0.12) / 0.88;
            const flicker = prefersReducedMotion ? 1 : 0.78 + 0.22 * Math.sin(motifFx.life * 48);
            forkArcMatCyan.opacity = env * flicker * 0.96;
            forkArcMatGold.opacity = env * flicker * 0.82;
            const rScale = 0.78 + (1 - Math.pow(1 - u, 2)) * 0.68;
            forkRingA.scale.set(rScale, rScale, 1);
            forkRingB.scale.set(rScale, rScale, 1);
            forkRingMat.opacity = env * 0.85;
          } else if (motifFx.kind === 'pin') {
            const env = u < 0.1 ? u / 0.1 : u > 0.76 ? (1 - u) / 0.24 : 1;
            const pulse = prefersReducedMotion ? 1 : 0.86 + 0.14 * Math.sin(motifFx.life * 16);
            pinLaserCoreMat.opacity = env * 0.92 * pulse;
            pinLaserGlowMat.opacity = env * 0.46 * pulse;
            pinLaserGlowMesh.scale.set(motifFx.rayDist, 1, 0.85 + 0.3 * pulse);
            const retScale = 0.88 + (prefersReducedMotion ? 0 : Math.sin(motifFx.life * 10) * 0.12);
            pinReticleMid.scale.set(retScale, retScale, 1);
            pinReticleRear.scale.set(retScale, retScale, 1);
            pinReticleMat.opacity = env * 0.86;
          } else if (motifFx.kind === 'discovered') {
            const env = u < 0.14 ? u / 0.14 : Math.pow(1 - (u - 0.14) / 0.86, 1.5);
            const widthPulse = 1.6 - u * 0.95;
            discBeamCoreMat.opacity = env * 0.96;
            discBeamGlowMat.opacity = env * 0.62;
            discBeamGlowMesh.scale.set(motifFx.rayDist, 1, Math.max(0.5, widthPulse));
            const oScale = 0.65 + u * 1.35;
            discOriginRing.scale.set(oScale, oScale, 1);
            discOriginRingMat.opacity = env * 0.9;
          }
          keepAnimating = true;
        }
      }

      // Pooled multi-color instanced particles
      if (activeParticleCount > 0) {
        let stillAlive = 0;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const p = particles[i];
          if (!p.active) continue;
          p.life += simDt;
          if (p.life >= p.maxLife) {
            p.active = false;
            _scaleVec.set(0, 0, 0);
            _mat4.compose(_vec3B.set(0, -10, 0), _quat.identity(), _scaleVec);
            particleMesh.setMatrixAt(i, _mat4);
            continue;
          }
          stillAlive++;
          p.vel.y -= p.gravity * simDt;
          p.pos.addScaledVector(p.vel, simDt);
          if (p.pos.y < 0.05) {
            p.pos.y = 0.05;
            p.vel.y *= -0.32;
            p.vel.x *= 0.72;
            p.vel.z *= 0.72;
          }
          p.rot.addScaledVector(p.rotVel, simDt);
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

      // Cinematic Camera Zoom, Checkmate Orbital Glide & Return
      if (cinematicPhase !== 'idle') {
        if (cinematicPhase === 'checkmate_orbit') {
          cinematicOrbitElapsed += rawDt;
          // Close on the king first, then up and back to watch the rest of the army fall
          const reveal = Math.min(1, Math.max(0, (cinematicOrbitElapsed - 1.1) / 1.6));
          const angle = cinematicOrbitBaseAngle + cinematicOrbitElapsed * 0.24;
          _camZoomPos.set(
            _camZoomTarget.x + Math.sin(angle) * cinematicOrbitRadius * (1 + reveal * 0.55),
            cinematicOrbitY * (1 + reveal * 0.75),
            _camZoomTarget.z + Math.cos(angle) * cinematicOrbitRadius * (1 + reveal * 0.55),
          );
          const dampAlpha = 1 - Math.exp(-3.4 * rawDt);
          camera.position.lerp(_camZoomPos, dampAlpha);
          controls.target.lerp(_camZoomTarget, dampAlpha);
          if (cinematicOrbitElapsed >= 4.4) {
            cinematicPhase = 'return';
          }
          keepAnimating = true;
        } else if (cinematicPhase === 'mate_approach') {
          const dampAlpha = 1 - Math.exp(-1.9 * rawDt);
          camera.position.lerp(_camZoomPos, dampAlpha);
          controls.target.lerp(_camZoomTarget, dampAlpha);
          keepAnimating = true;
        } else if (cinematicPhase === 'zoom_in') {
          const dampAlpha = 1 - Math.exp(-5.8 * rawDt);
          camera.position.lerp(_camZoomPos, dampAlpha);
          controls.target.lerp(_camZoomTarget, dampAlpha);
          if (camera.position.distanceTo(_camZoomPos) < 0.08) {
            cinematicPhase = 'hold';
          }
          keepAnimating = true;
        } else if (cinematicPhase === 'hold') {
          cinematicHoldRemaining -= rawDt;
          if (cinematicHoldRemaining <= 0) {
            cinematicPhase = 'return';
          }
          keepAnimating = true;
        } else if (cinematicPhase === 'return') {
          const dampAlpha = 1 - Math.exp(-3.8 * rawDt);
          camera.position.lerp(_camRestPos, dampAlpha);
          controls.target.lerp(_camRestTarget, dampAlpha);
          if (camera.position.distanceTo(_camRestPos) < 0.05) {
            camera.position.copy(_camRestPos);
            controls.target.copy(_camRestTarget);
            cinematicPhase = 'idle';
          } else {
            keepAnimating = true;
          }
        }
      } else if (desiredCamPos && desiredCamTarget) {
        const dampAlpha = 1 - Math.exp(-7.5 * rawDt);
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

      // Subtle trauma * trauma camera shake on Impact / Check / Checkmate
      let shakeX = 0;
      let shakeY = 0;
      if (cameraTrauma > 0.01 && !prefersReducedMotion) {
        cameraTrauma = Math.max(0, cameraTrauma - rawDt * 2.1);
        const mag = cameraTrauma * cameraTrauma * 0.22;
        shakeX = (Math.random() - 0.5) * mag;
        shakeY = (Math.random() - 0.5) * mag;
        keepAnimating = true;
      } else if (prefersReducedMotion) {
        cameraTrauma = 0;
      }

      controls.update();

      if (keepAnimating || wasAnimating || shadowsDirty) renderer.shadowMap.needsUpdate = true;
      wasAnimating = keepAnimating;
      shadowsDirty = false;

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
      ambientOnly = ambient && !keepAnimating;
      return keepAnimating || ambient;
    }

    // Lowers the drawing resolution on devices that cannot keep up, but never so far that edges look grainy
    const minPixelRatio = Math.min(1.5, window.devicePixelRatio || 1);
    function trackPace(gapMs: number, slowMs: number) {
      if (isSoftwareGl || pixelRatio <= minPixelRatio || gapMs > 1000) return;
      paceFrames++;
      if (gapMs > slowMs) paceSlowFrames++;
      if (paceFrames < PACE_WINDOW_FRAMES) return;
      if (paceSlowFrames > PACE_WINDOW_FRAMES / 2) {
        pixelRatio = Math.max(minPixelRatio, pixelRatio * 0.8);
        renderer.setPixelRatio(pixelRatio);
      }
      paceFrames = 0;
      paceSlowFrames = 0;
    }

    function requestRender(boardChanged = true) {
      if (disposed) return;
      if (boardChanged) shadowsDirty = true;
      if (loopActive) {
        // Camera drags must stay smooth; the title orbit also lands here but stays at the ambient rate
        if (!stateRef.current.isTitleMode) fullRateUntil = performance.now() + FULL_RATE_HOLD_MS;
        return;
      }
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTickMs) / 1000, MAX_FRAME_SECONDS);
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
      const throttled = ambientOnly && now >= fullRateUntil;
      if (throttled && now - lastTickMs < AMBIENT_FRAME_MS) {
        frameId = requestAnimationFrame(tickLoop);
        return;
      }
      trackPace(now - lastTickMs, throttled ? PACE_SLOW_AMBIENT_MS : PACE_SLOW_ACTIVE_MS);
      const dt = Math.min((now - lastTickMs) / 1000, MAX_FRAME_SECONDS);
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
      if (isNowPortrait !== lastWasPortrait || stateRef.current.isTitleMode || !userOrbited) {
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
      syncFog,
      applyTheme,
      applyPieceFinish,
      resetCamera,
      triggerMoveEffects,
      triggerTacticalMotif,
      focusHighlightSquare,
      triggerVoiceConfirm,
      syncMoodTargets,
      syncTitleMode,
      requestRender,
    };

    applyTheme(stateRef.current.themeId);
    resetCamera(stateRef.current.orientation, true);
    syncBoard();
    syncHighlights();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
      if (stateRef.current.isTitleMode && !prefersReducedMotion) {
        ensureLoopRunning();
      }
    }

    return () => {
      disposed = true;
      motionQuery?.removeEventListener?.('change', onMotionPrefChange);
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
      if (currentFinishBundle) currentFinishBundle.dispose();
      fogMistTex.dispose();
      lightTiles.dispose();
      darkTiles.dispose();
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
  }, [themeId, boardColor]);

  useEffect(() => {
    controllerRef.current?.applyPieceFinish(pieceFinish);
  }, [pieceFinish]);

  useEffect(() => {
    controllerRef.current?.syncBoard();
  }, [fen]);

  useEffect(() => {
    controllerRef.current?.syncFog();
    controllerRef.current?.syncHighlights();
  }, [fogOfWarEnabled, fogViewerColor, visibleSquares, isTitleMode]);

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
    premoveOrigin,
    queuedPremove,
    touchMoveLockedSquare,
    dojoGuide,
    voiceAmbiguousSquares,
    guidedAuraSquare,
  ]);

  useEffect(() => {
    if (lastMove) {
      controllerRef.current?.triggerMoveEffects(lastMove);
    } else {
      controllerRef.current?.syncMoodTargets();
    }
  }, [lastMove?.nonce, Boolean(lastMove)]);

  useEffect(() => {
    controllerRef.current?.triggerTacticalMotif(tacticalMotif ?? null);
  }, [tacticalMotif?.nonce, Boolean(tacticalMotif)]);

  useEffect(() => {
    controllerRef.current?.focusHighlightSquare(highlightFocus ?? null);
  }, [highlightFocus?.nonce, Boolean(highlightFocus)]);

  useEffect(() => {
    controllerRef.current?.triggerVoiceConfirm(voiceConfirmSquare ?? null);
  }, [voiceConfirmSquare?.nonce, Boolean(voiceConfirmSquare)]);

  useEffect(() => {
    controllerRef.current?.syncTitleMode(isTitleMode);
  }, [isTitleMode]);

  useEffect(() => {
    if (!isTitleMode) {
      controllerRef.current?.resetCamera(orientation, false);
    }
  }, [orientation, resetCameraNonce]);

  const activeBadgeMeta =
    lastMove?.classification && !isTitleMode
      ? CLASSIFICATION_META[lastMove.classification]
      : null;

  // Trigger interruptible CSS transition on badge reveal (scale 0.95 -> 1, zero keyframes)
  useEffect(() => {
    if (!activeBadgeMeta || !badgeScreenPos.visible) {
      setBadgeShown(false);
      return;
    }
    setBadgeShown(false);
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setBadgeShown(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [lastMove?.nonce, Boolean(activeBadgeMeta), badgeScreenPos.visible]);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0B132B] text-[#A9B1C2] p-6 text-center">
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

      {/* Floating 3D-projected Move Classification Badge positioned purely via GPU translate3d */}
      {activeBadgeMeta && badgeScreenPos.visible && (
        <div
          key={lastMove?.nonce}
          className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform"
          style={{
            transform: `translate3d(${badgeScreenPos.x}px, ${badgeScreenPos.y}px, 0) translate(-50%, -50%)`,
          }}
        >
          <div
            data-state={badgeShown ? 'open' : 'closed'}
            className="ui-badge-enter relative"
          >
            {activeBadgeMeta.id === 'brilliant' && (
              <div
                aria-hidden="true"
                className="ui-particle-burst pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border-2 transition-[transform,opacity] duration-[380ms] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  borderColor: activeBadgeMeta.color,
                  transform: badgeShown ? 'scale(1.65)' : 'scale(0.95)',
                  opacity: badgeShown ? 0 : 0.9,
                }}
              />
            )}
            <div
              className="flex items-center justify-center w-8 h-8 rounded-full font-mono-chess font-bold text-xs shadow-lg border-2 border-[#0B132B]"
              style={{
                backgroundColor: activeBadgeMeta.bgColor,
                color: activeBadgeMeta.textColor,
              }}
              aria-label={`Move classified as ${activeBadgeMeta.label}`}
            >
              {activeBadgeMeta.symbol}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
