import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Color, PieceSymbol } from 'chess.js';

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

function makeLathe(pts: [number, number][], segments = 24): THREE.LatheGeometry {
  const vecs = pts.map(([x, y]) => new THREE.Vector2(x, y));
  const geo = new THREE.LatheGeometry(vecs, segments);
  geo.computeVertexNormals();
  return geo;
}

function createKnightHeadGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Carved Staunton Knight side silhouette (bottom-centered around neck base)
  shape.moveTo(-0.18, 0.0);
  shape.lineTo(0.19, 0.0);
  shape.quadraticCurveTo(0.24, 0.14, 0.20, 0.34);
  shape.quadraticCurveTo(0.16, 0.52, 0.06, 0.68);
  // Ears & crest
  shape.lineTo(0.08, 0.80);
  shape.lineTo(0.0, 0.72);
  shape.lineTo(-0.07, 0.79);
  shape.lineTo(-0.09, 0.67);
  // Forehead & snout
  shape.quadraticCurveTo(-0.20, 0.60, -0.28, 0.44);
  shape.quadraticCurveTo(-0.31, 0.37, -0.23, 0.33);
  // Jaw & throat curve
  shape.lineTo(-0.11, 0.36);
  shape.quadraticCurveTo(-0.12, 0.22, -0.18, 0.0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 10,
  });
  // Center extrusion depth on Z and rotate so snout faces forward (-Z for White)
  geo.translate(0, 0, -0.11);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Shared procedural Staunton 3D geometry library.
 * Every piece is a composite THREE.Group grounded flush at y = 0 with distinct body + metallic trim parts.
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

  // Shared base metallic trim ring
  const baseRingGeo = track(new THREE.TorusGeometry(0.315, 0.028, 10, 28));
  baseRingGeo.rotateX(Math.PI / 2);

  // 1. PAWN
  const pawnBodyGeo = track(
    makeLathe([
      [0.0, 0.0],
      [0.32, 0.0],
      [0.32, 0.07],
      [0.27, 0.12],
      [0.23, 0.16],
      [0.16, 0.34],
      [0.11, 0.56],
      [0.18, 0.61],
      [0.12, 0.65],
      [0.0, 0.65],
    ]),
  );
  const pawnCollarGeo = track(new THREE.TorusGeometry(0.145, 0.026, 8, 22));
  pawnCollarGeo.rotateX(Math.PI / 2);
  const pawnOrbGeo = track(new THREE.SphereGeometry(0.165, 20, 16));

  // 2. ROOK
  const rookBodyGeo = track(
    makeLathe([
      [0.0, 0.0],
      [0.36, 0.0],
      [0.36, 0.08],
      [0.30, 0.14],
      [0.24, 0.22],
      [0.20, 0.72],
      [0.27, 0.80],
      [0.27, 0.94],
      [0.19, 0.94],
      [0.19, 0.86],
      [0.0, 0.86],
    ]),
  );
  const rookTrimRingGeo = track(new THREE.TorusGeometry(0.245, 0.026, 8, 24));
  rookTrimRingGeo.rotateX(Math.PI / 2);
  const rookMerlonGeo = track(new THREE.BoxGeometry(0.105, 0.13, 0.09));

  // 3. KNIGHT
  const knightBaseGeo = track(
    makeLathe([
      [0.0, 0.0],
      [0.36, 0.0],
      [0.36, 0.08],
      [0.30, 0.15],
      [0.25, 0.24],
      [0.22, 0.34],
      [0.0, 0.34],
    ]),
  );
  const knightCollarGeo = track(new THREE.TorusGeometry(0.235, 0.028, 8, 24));
  knightCollarGeo.rotateX(Math.PI / 2);
  const knightHeadGeo = track(createKnightHeadGeometry());

  // 4. BISHOP
  const bishopBodyGeo = track(
    makeLathe([
      [0.0, 0.0],
      [0.35, 0.0],
      [0.35, 0.08],
      [0.29, 0.15],
      [0.21, 0.25],
      [0.14, 0.72],
      [0.21, 0.78],
      [0.15, 0.84],
      [0.21, 0.98],
      [0.16, 1.15],
      [0.06, 1.26],
      [0.0, 1.28],
    ]),
  );
  const bishopCollarGeo = track(new THREE.TorusGeometry(0.195, 0.025, 8, 24));
  bishopCollarGeo.rotateX(Math.PI / 2);
  const bishopSashGeo = track(new THREE.TorusGeometry(0.165, 0.02, 8, 20));
  const bishopFinialGeo = track(new THREE.SphereGeometry(0.075, 16, 12));

  // 5. QUEEN
  const queenBodyGeo = track(
    makeLathe([
      [0.0, 0.0],
      [0.38, 0.0],
      [0.38, 0.09],
      [0.32, 0.17],
      [0.23, 0.28],
      [0.16, 0.86],
      [0.25, 0.94],
      [0.19, 1.00],
      [0.28, 1.24],
      [0.21, 1.27],
      [0.15, 1.18],
      [0.0, 1.18],
    ]),
  );
  const queenCollarGeo = track(new THREE.TorusGeometry(0.235, 0.028, 8, 26));
  queenCollarGeo.rotateX(Math.PI / 2);
  const queenCoronetRingGeo = track(new THREE.TorusGeometry(0.245, 0.024, 8, 26));
  queenCoronetRingGeo.rotateX(Math.PI / 2);
  const queenSpikeGeo = track(new THREE.ConeGeometry(0.036, 0.15, 8));
  const queenOrbGeo = track(new THREE.SphereGeometry(0.09, 16, 12));

  // 6. KING
  const kingBodyGeo = track(
    makeLathe([
      [0.0, 0.0],
      [0.40, 0.0],
      [0.40, 0.09],
      [0.33, 0.18],
      [0.24, 0.30],
      [0.17, 0.96],
      [0.27, 1.05],
      [0.20, 1.12],
      [0.29, 1.36],
      [0.23, 1.44],
      [0.0, 1.45],
    ]),
  );
  const kingCollarGeo = track(new THREE.TorusGeometry(0.255, 0.03, 10, 26));
  kingCollarGeo.rotateX(Math.PI / 2);
  const kingCrownBandGeo = track(new THREE.TorusGeometry(0.27, 0.026, 8, 26));
  kingCrownBandGeo.rotateX(Math.PI / 2);
  const kingCrossVertGeo = track(new THREE.BoxGeometry(0.068, 0.29, 0.068));
  const kingCrossHorizGeo = track(new THREE.BoxGeometry(0.21, 0.065, 0.068));

  // Placeholders that mark which parts end up in the body and which in the trim
  const bodySlot = new THREE.MeshBasicMaterial();
  const trimSlot = new THREE.MeshBasicMaterial();

  function buildParts(type: PieceSymbol, color: Color): THREE.Group {
    const bodyMat = bodySlot;
    const trimMat = trimSlot;
    const group = new THREE.Group();

    // Weighted base accent ring
    const baseRing = new THREE.Mesh(baseRingGeo, trimMat);
    baseRing.position.y = 0.085;
    baseRing.scale.setScalar(type === 'p' ? 0.95 : type === 'k' ? 1.18 : 1.08);
    group.add(baseRing);

    const enableShadow = (m: THREE.Mesh) => {
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    if (type === 'p') {
      group.add(enableShadow(new THREE.Mesh(pawnBodyGeo, bodyMat)));
      const collar = enableShadow(new THREE.Mesh(pawnCollarGeo, trimMat));
      collar.position.y = 0.61;
      group.add(collar);
      const orb = enableShadow(new THREE.Mesh(pawnOrbGeo, bodyMat));
      orb.position.y = 0.78;
      group.add(orb);
    } else if (type === 'r') {
      group.add(enableShadow(new THREE.Mesh(rookBodyGeo, bodyMat)));
      const ring = enableShadow(new THREE.Mesh(rookTrimRingGeo, trimMat));
      ring.position.y = 0.77;
      group.add(ring);
      // 6 carved crenellations around turret
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const merlon = enableShadow(new THREE.Mesh(rookMerlonGeo, bodyMat));
        merlon.position.set(Math.cos(angle) * 0.22, 0.99, Math.sin(angle) * 0.22);
        merlon.rotation.y = -angle;
        group.add(merlon);
      }
    } else if (type === 'n') {
      group.add(enableShadow(new THREE.Mesh(knightBaseGeo, bodyMat)));
      const collar = enableShadow(new THREE.Mesh(knightCollarGeo, trimMat));
      collar.position.y = 0.34;
      group.add(collar);
      const head = enableShadow(new THREE.Mesh(knightHeadGeo, bodyMat));
      head.position.y = 0.32;
      // White knights face toward rank 8 (-Z), Black knights face rank 1 (+Z)
      head.rotation.y = color === 'w' ? 0 : Math.PI;
      group.add(head);
    } else if (type === 'b') {
      group.add(enableShadow(new THREE.Mesh(bishopBodyGeo, bodyMat)));
      const collar = enableShadow(new THREE.Mesh(bishopCollarGeo, trimMat));
      collar.position.y = 0.78;
      group.add(collar);
      const sash = enableShadow(new THREE.Mesh(bishopSashGeo, trimMat));
      sash.position.y = 1.03;
      sash.rotation.x = Math.PI / 2.5;
      sash.rotation.z = 0.4;
      group.add(sash);
      const finial = enableShadow(new THREE.Mesh(bishopFinialGeo, trimMat));
      finial.position.y = 1.33;
      group.add(finial);
    } else if (type === 'q') {
      group.add(enableShadow(new THREE.Mesh(queenBodyGeo, bodyMat)));
      const collar = enableShadow(new THREE.Mesh(queenCollarGeo, trimMat));
      collar.position.y = 0.94;
      group.add(collar);
      const crownRing = enableShadow(new THREE.Mesh(queenCoronetRingGeo, trimMat));
      crownRing.position.y = 1.24;
      group.add(crownRing);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const spike = enableShadow(new THREE.Mesh(queenSpikeGeo, trimMat));
        spike.position.set(Math.cos(ang) * 0.23, 1.33, Math.sin(ang) * 0.23);
        spike.rotation.z = -Math.cos(ang) * 0.18;
        spike.rotation.x = Math.sin(ang) * 0.18;
        group.add(spike);
      }
      const orb = enableShadow(new THREE.Mesh(queenOrbGeo, trimMat));
      orb.position.y = 1.31;
      group.add(orb);
    } else {
      // KING
      group.add(enableShadow(new THREE.Mesh(kingBodyGeo, bodyMat)));
      const collar = enableShadow(new THREE.Mesh(kingCollarGeo, trimMat));
      collar.position.y = 1.05;
      group.add(collar);
      const crownBand = enableShadow(new THREE.Mesh(kingCrownBandGeo, trimMat));
      crownBand.position.y = 1.36;
      group.add(crownBand);
      const crossV = enableShadow(new THREE.Mesh(kingCrossVertGeo, trimMat));
      crossV.position.y = 1.58;
      group.add(crossV);
      const crossH = enableShadow(new THREE.Mesh(kingCrossHorizGeo, trimMat));
      crossH.position.y = 1.63;
      group.add(crossH);
    }

    return group;
  }

  function mergeSlot(parts: THREE.Group, slot: THREE.Material): THREE.BufferGeometry {
    const baked = (parts.children as THREE.Mesh[])
      .filter((mesh) => mesh.material === slot)
      .map((mesh) => {
        mesh.updateMatrix();
        const geo = mesh.geometry.clone().applyMatrix4(mesh.matrix);
        // Merging needs every part indexed, and extruded shapes are not
        if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()]);
        return geo;
      });
    const merged = mergeGeometries(baked);
    for (const geo of baked) geo.dispose();
    return track(merged);
  }

  // Each piece draws as one body and one trim mesh instead of up to a dozen parts
  const mergedPieces = new Map<string, { body: THREE.BufferGeometry; trim: THREE.BufferGeometry }>();

  function getMergedPiece(type: PieceSymbol, color: Color) {
    const key = type === 'n' ? type + color : type; // only the knight faces a direction
    let merged = mergedPieces.get(key);
    if (!merged) {
      const parts = buildParts(type, color);
      merged = { body: mergeSlot(parts, bodySlot), trim: mergeSlot(parts, trimSlot) };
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
