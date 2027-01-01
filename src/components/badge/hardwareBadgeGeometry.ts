import * as THREE from "three";

export const NODE_COUNT = 14;
export const ANCHOR_POS = new THREE.Vector3(0, 3.15, 0);
export const TOTAL_ROPE_LEN = 1.82;
export const SEG_LEN = TOTAL_ROPE_LEN / (NODE_COUNT - 1);

export const CARD_W = 2.16;
export const CARD_H = 3.42;
export const CARD_D = 0.042;
export const CARD_RADIUS = 0.14;
export const HOLE_R = 0.105;
export const HOLE_Y = CARD_H / 2 - 0.24; // 1.47 above card center

export interface VerletRope {
  pos: THREE.Vector3[];
  prev: THREE.Vector3[];
  step: (dt: number, dragTarget: THREE.Vector3 | null) => void;
  reset: () => void;
}

/**
 * 14-node Verlet rope chain:
 * - 2 substeps per frame
 * - Gravity: -24, air damping: 0.986
 * - 18 distance-constraint iterations (i <-> i+1)
 * - Soft bending-stiffness constraint (i <-> i+2, weight 0.18)
 */
export function createVerletRope(): VerletRope {
  const pos: THREE.Vector3[] = [];
  const prev: THREE.Vector3[] = [];

  for (let i = 0; i < NODE_COUNT; i++) {
    const p = new THREE.Vector3(ANCHOR_POS.x, ANCHOR_POS.y - i * SEG_LEN, ANCHOR_POS.z);
    pos.push(p.clone());
    prev.push(p.clone());
  }

  const delta = new THREE.Vector3();
  const vel = new THREE.Vector3();
  const GRAVITY = -24;
  const DAMPING = 0.986;
  const SUBSTEPS = 2;
  const DIST_ITERS = 18;
  const BEND_WEIGHT = 0.18;
  const BEND_REST = SEG_LEN * 2;

  const step = (dt: number, dragTarget: THREE.Vector3 | null) => {
    const subDt = THREE.MathUtils.clamp(dt, 0, 1 / 30) / SUBSTEPS;
    const gStep = GRAVITY * subDt * subDt;

    for (let s = 0; s < SUBSTEPS; s++) {
      // Verlet integration
      for (let i = 1; i < NODE_COUNT; i++) {
        const p = pos[i];
        const o = prev[i];
        vel.subVectors(p, o).multiplyScalar(DAMPING);
        o.copy(p);
        p.add(vel);
        p.y += gStep;
      }

      if (dragTarget) {
        pos[NODE_COUNT - 1].lerp(dragTarget, 0.72);
      }

      // Distance + soft bending-stiffness constraints
      for (let iter = 0; iter < DIST_ITERS; iter++) {
        pos[0].copy(ANCHOR_POS);

        // Adjacent distance constraints (i <-> i+1)
        for (let i = 0; i < NODE_COUNT - 1; i++) {
          const a = pos[i];
          const b = pos[i + 1];
          delta.subVectors(b, a);
          const dist = delta.length() || 1e-6;
          const diff = (dist - SEG_LEN) / dist;

          if (i === 0) {
            b.addScaledVector(delta, -diff);
          } else {
            a.addScaledVector(delta, diff * 0.5);
            b.addScaledVector(delta, -diff * 0.5);
          }
        }

        // Soft bending-stiffness constraint (i <-> i+2, weight 0.18)
        for (let i = 0; i < NODE_COUNT - 2; i++) {
          const a = pos[i];
          const b = pos[i + 2];
          delta.subVectors(b, a);
          const dist = delta.length() || 1e-6;
          if (dist < BEND_REST) {
            const diff = ((dist - BEND_REST) / dist) * BEND_WEIGHT;
            if (i === 0) {
              b.addScaledVector(delta, -diff);
            } else {
              a.addScaledVector(delta, diff * 0.5);
              b.addScaledVector(delta, -diff * 0.5);
            }
          }
        }

        if (dragTarget) {
          pos[NODE_COUNT - 1].lerp(dragTarget, 0.55);
        }
      }
    }
  };

  const reset = () => {
    for (let i = 0; i < NODE_COUNT; i++) {
      pos[i].set(ANCHOR_POS.x, ANCHOR_POS.y - i * SEG_LEN, ANCHOR_POS.z);
      prev[i].copy(pos[i]);
    }
  };

  return { pos, prev, step, reset };
}

/**
 * Builds and updates a volumetric 3D thick ribbon mesh (depth = 0.036)
 * with:
 * - Parallel-transport (Bishop) frame along CatmullRomCurve3
 * - True V-folded double-strap geometry for top 60% (±8° convergence)
 * - 24% taper over final 18% (u: 0.82 -> 1.0) into crimp collar
 * - 45% of card Y-axis yaw distributed smoothly along strap (u * u * yaw * 0.45)
 */
export interface VolumetricLanyardRibbon {
  group: THREE.Group;
  update: (nodes: THREE.Vector3[], cardYaw: number) => void;
  dispose: () => void;
}

const RIBBON_DEPTH = 0.036;
const RIBBON_WIDTH = 0.34;

function createRibbonBoxGeometry(segments: number): THREE.BufferGeometry {
  // Each cross-section ring has 8 vertices (4 faces x 2 vertices per face for crisp normals/UVs)
  // Actually: 4 quads per segment = 8 vertices per ring? Even simpler:
  // 4 separate faces (front, back, left, right), each a strip of (segments + 1) * 2 vertices.
  const vertsPerFace = (segments + 1) * 2;
  const totalVerts = vertsPerFace * 4;
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices: number[] = [];

  for (let face = 0; face < 4; face++) {
    const base = face * vertsPerFace;
    for (let i = 0; i < segments; i++) {
      const a = base + i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function writeRibbonStrip(
  geo: THREE.BufferGeometry,
  centers: THREE.Vector3[],
  binormals: THREE.Vector3[],
  normals: THREE.Vector3[],
  halfWidths: number[],
  halfDepth: number,
  uValues: number[],
) {
  const count = centers.length;
  const vertsPerFace = count * 2;
  const posAttr = geo.getAttribute("position") as THREE.BufferAttribute;
  const normAttr = geo.getAttribute("normal") as THREE.BufferAttribute;
  const uvAttr = geo.getAttribute("uv") as THREE.BufferAttribute;

  const pArr = posAttr.array as Float32Array;
  const nArr = normAttr.array as Float32Array;
  const uArr = uvAttr.array as Float32Array;

  for (let i = 0; i < count; i++) {
    const c = centers[i];
    const B = binormals[i];
    const N = normals[i];
    const hw = halfWidths[i];
    const u = uValues[i];

    // 4 corners of cross section:
    // fl = c - B*hw + N*hd, fr = c + B*hw + N*hd
    // bl = c - B*hw - N*hd, br = c + B*hw - N*hd
    const flx = c.x - B.x * hw + N.x * halfDepth;
    const fly = c.y - B.y * hw + N.y * halfDepth;
    const flz = c.z - B.z * hw + N.z * halfDepth;

    const frx = c.x + B.x * hw + N.x * halfDepth;
    const fry = c.y + B.y * hw + N.y * halfDepth;
    const frz = c.z + B.z * hw + N.z * halfDepth;

    const blx = c.x - B.x * hw - N.x * halfDepth;
    const bly = c.y - B.y * hw - N.y * halfDepth;
    const blz = c.z - B.z * hw - N.z * halfDepth;

    const brx = c.x + B.x * hw - N.x * halfDepth;
    const bry = c.y + B.y * hw - N.y * halfDepth;
    const brz = c.z + B.z * hw - N.z * halfDepth;

    // Face 0: Front (+N) -> fl, fr
    let v = i * 2;
    pArr.set([flx, fly, flz, frx, fry, frz], v * 3);
    nArr.set([N.x, N.y, N.z, N.x, N.y, N.z], v * 3);
    uArr.set([0, u, 1, u], v * 2);

    // Face 1: Back (-N) -> br, bl
    v = vertsPerFace + i * 2;
    pArr.set([brx, bry, brz, blx, bly, blz], v * 3);
    nArr.set([-N.x, -N.y, -N.z, -N.x, -N.y, -N.z], v * 3);
    uArr.set([0, u, 1, u], v * 2);

    // Face 2: Left (-B) -> bl, fl
    v = vertsPerFace * 2 + i * 2;
    pArr.set([blx, bly, blz, flx, fly, flz], v * 3);
    nArr.set([-B.x, -B.y, -B.z, -B.x, -B.y, -B.z], v * 3);
    uArr.set([0.02, u, 0.08, u], v * 2);

    // Face 3: Right (+B) -> fr, br
    v = vertsPerFace * 3 + i * 2;
    pArr.set([frx, fry, frz, brx, bry, brz], v * 3);
    nArr.set([B.x, B.y, B.z, B.x, B.y, B.z], v * 3);
    uArr.set([0.92, u, 0.98, u], v * 2);
  }

  posAttr.needsUpdate = true;
  normAttr.needsUpdate = true;
  uvAttr.needsUpdate = true;
}

export function createVolumetricLanyardRibbon(
  material: THREE.Material,
): VolumetricLanyardRibbon {
  const group = new THREE.Group();

  const LOWER_SEGS = 28;
  const BRANCH_SEGS = 24;

  const lowerGeo = createRibbonBoxGeometry(LOWER_SEGS);
  const leftBranchGeo = createRibbonBoxGeometry(BRANCH_SEGS);
  const rightBranchGeo = createRibbonBoxGeometry(BRANCH_SEGS);

  const lowerMesh = new THREE.Mesh(lowerGeo, material);
  const leftMesh = new THREE.Mesh(leftBranchGeo, material);
  const rightMesh = new THREE.Mesh(rightBranchGeo, material);

  lowerMesh.castShadow = true;
  leftMesh.castShadow = true;
  rightMesh.castShadow = true;

  // Box-X bartack reinforcement stitch mesh on the lower segment just above crimp
  const bartackGroup = new THREE.Group();
  const stitchMat = new THREE.MeshStandardMaterial({
    color: 0x9eb4ff,
    roughness: 0.55,
    metalness: 0.05,
  });
  const barW = 0.22;
  const barH = 0.012;
  const barD = 0.044;
  const horizGeo = new THREE.BoxGeometry(barW, barH, barD);
  const diagLen = Math.hypot(barW * 0.85, 0.14);
  const diagGeo = new THREE.BoxGeometry(diagLen, barH * 0.9, barD);

  const topBar = new THREE.Mesh(horizGeo, stitchMat);
  topBar.position.y = 0.07;
  const botBar = new THREE.Mesh(horizGeo, stitchMat);
  botBar.position.y = -0.07;
  const diagA = new THREE.Mesh(diagGeo, stitchMat);
  diagA.rotation.z = Math.atan2(0.14, barW * 0.85);
  const diagB = new THREE.Mesh(diagGeo, stitchMat);
  diagB.rotation.z = -Math.atan2(0.14, barW * 0.85);
  bartackGroup.add(topBar, botBar, diagA, diagB);

  group.add(lowerMesh, leftMesh, rightMesh, bartackGroup);

  const TOTAL_SAMPLES = 56;
  const curve = new THREE.CatmullRomCurve3(
    Array.from({ length: NODE_COUNT }, () => new THREE.Vector3()),
    false,
    "centripetal",
  );

  // Reusable scratch arrays
  const pts = Array.from({ length: TOTAL_SAMPLES }, () => new THREE.Vector3());
  const tans = Array.from({ length: TOTAL_SAMPLES }, () => new THREE.Vector3());
  const bFrames = Array.from({ length: TOTAL_SAMPLES }, () => new THREE.Vector3());
  const nFrames = Array.from({ length: TOTAL_SAMPLES }, () => new THREE.Vector3());

  const lowerC = Array.from({ length: LOWER_SEGS + 1 }, () => new THREE.Vector3());
  const lowerB = Array.from({ length: LOWER_SEGS + 1 }, () => new THREE.Vector3());
  const lowerN = Array.from({ length: LOWER_SEGS + 1 }, () => new THREE.Vector3());
  const lowerHW = new Array<number>(LOWER_SEGS + 1).fill(RIBBON_WIDTH * 0.5);
  const lowerU = new Array<number>(LOWER_SEGS + 1).fill(0);

  const leftC = Array.from({ length: BRANCH_SEGS + 1 }, () => new THREE.Vector3());
  const leftB = Array.from({ length: BRANCH_SEGS + 1 }, () => new THREE.Vector3());
  const leftN = Array.from({ length: BRANCH_SEGS + 1 }, () => new THREE.Vector3());
  const leftHW = new Array<number>(BRANCH_SEGS + 1).fill(RIBBON_WIDTH * 0.48);
  const leftU = new Array<number>(BRANCH_SEGS + 1).fill(0);

  const rightC = Array.from({ length: BRANCH_SEGS + 1 }, () => new THREE.Vector3());
  const rightB = Array.from({ length: BRANCH_SEGS + 1 }, () => new THREE.Vector3());
  const rightN = Array.from({ length: BRANCH_SEGS + 1 }, () => new THREE.Vector3());
  const rightHW = new Array<number>(BRANCH_SEGS + 1).fill(RIBBON_WIDTH * 0.48);
  const rightU = new Array<number>(BRANCH_SEGS + 1).fill(0);

  const axis = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const worldX = new THREE.Vector3(1, 0, 0);
  const btBasis = new THREE.Matrix4();

  const update = (nodes: THREE.Vector3[], cardYaw: number) => {
    for (let i = 0; i < NODE_COUNT; i++) {
      curve.points[i].copy(nodes[i]);
    }

    // 1. Sample curve & compute parallel-transport (Bishop) frame
    for (let i = 0; i < TOTAL_SAMPLES; i++) {
      const u = i / (TOTAL_SAMPLES - 1);
      curve.getPoint(u, pts[i]);
      curve.getTangent(u, tans[i]).normalize();
    }

    // Initialize B[0] orthogonal to T[0]
    bFrames[0].copy(worldX).addScaledVector(tans[0], -worldX.dot(tans[0])).normalize();
    nFrames[0].crossVectors(tans[0], bFrames[0]).normalize();

    for (let i = 1; i < TOTAL_SAMPLES; i++) {
      const tPrev = tans[i - 1];
      const tCurr = tans[i];
      axis.crossVectors(tPrev, tCurr);
      const axisLen = axis.length();
      if (axisLen > 1e-6) {
        axis.divideScalar(axisLen);
        const angle = Math.acos(THREE.MathUtils.clamp(tPrev.dot(tCurr), -1, 1));
        quat.setFromAxisAngle(axis, angle);
        bFrames[i].copy(bFrames[i - 1]).applyQuaternion(quat).normalize();
      } else {
        bFrames[i].copy(bFrames[i - 1]);
      }
      nFrames[i].crossVectors(tCurr, bFrames[i]).normalize();
    }

    // Distribute 45% of card Y-axis yaw smoothly along strap (u * u * cardYaw * 0.45)
    for (let i = 0; i < TOTAL_SAMPLES; i++) {
      const u = i / (TOTAL_SAMPLES - 1);
      const twist = u * u * cardYaw * 0.45;
      if (Math.abs(twist) > 1e-5) {
        quat.setFromAxisAngle(tans[i], twist);
        bFrames[i].applyQuaternion(quat).normalize();
        nFrames[i].applyQuaternion(quat).normalize();
      }
    }

    // Helper to sample Bishop frame at arbitrary u in [0, 1]
    const sampleFrame = (
      u: number,
      outC: THREE.Vector3,
      outB: THREE.Vector3,
      outN: THREE.Vector3,
      outT?: THREE.Vector3,
    ) => {
      const f = THREE.MathUtils.clamp(u, 0, 1) * (TOTAL_SAMPLES - 1);
      const i0 = Math.min(TOTAL_SAMPLES - 2, Math.floor(f));
      const a = f - i0;
      outC.lerpVectors(pts[i0], pts[i0 + 1], a);
      outB.lerpVectors(bFrames[i0], bFrames[i0 + 1], a).normalize();
      outN.lerpVectors(nFrames[i0], nFrames[i0 + 1], a).normalize();
      if (outT) outT.lerpVectors(tans[i0], tans[i0 + 1], a).normalize();
    };

    // 2. Top 60% V-folded double-strap branches converging at ±8° into u = 0.60
    const V_ANGLE = THREE.MathUtils.degToRad(8);
    const MAX_SPREAD = Math.tan(V_ANGLE) * (TOTAL_ROPE_LEN * 0.6);

    for (let i = 0; i <= BRANCH_SEGS; i++) {
      const localU = i / BRANCH_SEGS;
      const u = localU * 0.6;
      const spread = (1 - localU) * MAX_SPREAD;

      sampleFrame(u, leftC[i], leftB[i], leftN[i]);
      rightC[i].copy(leftC[i]);
      rightB[i].copy(leftB[i]);
      rightN[i].copy(leftN[i]);

      // Offset left & right straps in opposite B directions + slight Z layering
      leftC[i].addScaledVector(leftB[i], -spread).addScaledVector(leftN[i], 0.007);
      rightC[i].addScaledVector(rightB[i], spread).addScaledVector(rightN[i], -0.007);

      // Rotate each branch's binormal slightly by ±8° * (1 - localU) around N
      const tilt = V_ANGLE * (1 - localU);
      quat.setFromAxisAngle(leftN[i], tilt);
      leftB[i].applyQuaternion(quat).normalize();
      quat.setFromAxisAngle(rightN[i], -tilt);
      rightB[i].applyQuaternion(quat).normalize();

      leftHW[i] = RIBBON_WIDTH * 0.48;
      rightHW[i] = RIBBON_WIDTH * 0.48;
      leftU[i] = u;
      rightU[i] = u;
    }

    writeRibbonStrip(
      leftBranchGeo,
      leftC,
      leftB,
      leftN,
      leftHW,
      RIBBON_DEPTH * 0.46,
      leftU,
    );
    writeRibbonStrip(
      rightBranchGeo,
      rightC,
      rightB,
      rightN,
      rightHW,
      RIBBON_DEPTH * 0.46,
      rightU,
    );

    // 3. Lower overlapped segment (u: 0.56 -> 1.0) with 24% taper over final 18% (0.82 -> 1.0)
    for (let i = 0; i <= LOWER_SEGS; i++) {
      const localU = i / LOWER_SEGS;
      const u = 0.56 + localU * 0.44;
      sampleFrame(u, lowerC[i], lowerB[i], lowerN[i]);

      let taper = 1;
      if (u > 0.82) {
        const tNorm = (u - 0.82) / 0.18;
        taper = 1 - 0.24 * tNorm * tNorm;
      }
      lowerHW[i] = RIBBON_WIDTH * 0.5 * taper;
      lowerU[i] = u;
    }

    writeRibbonStrip(
      lowerGeo,
      lowerC,
      lowerB,
      lowerN,
      lowerHW,
      RIBBON_DEPTH * 0.5,
      lowerU,
    );

    // 4. Position Box-X bartack seam at u = 0.72 (just above the crimp collar)
    const btPos = new THREE.Vector3();
    const btB = new THREE.Vector3();
    const btN = new THREE.Vector3();
    const btT = new THREE.Vector3();
    sampleFrame(0.72, btPos, btB, btN, btT);
    // Align Y-axis along -btT (downward along strap), X-axis along btB, Z-axis along btN
    const btY = btT.clone().negate();
    btBasis.makeBasis(btB, btY, btN);
    bartackGroup.position.copy(btPos);
    bartackGroup.quaternion.setFromRotationMatrix(btBasis);
  };

  const dispose = () => {
    lowerGeo.dispose();
    leftBranchGeo.dispose();
    rightBranchGeo.dispose();
    horizGeo.dispose();
    diagGeo.dispose();
    stitchMat.dispose();
  };

  return { group, update, dispose };
}

function createRoundedCardShape(
  w: number,
  h: number,
  r: number,
  holeR: number,
  holeY: number,
): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const hole = new THREE.Path();
  hole.absarc(0, holeY, holeR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  return shape;
}

function normalizeFaceUVs(geo: THREE.ShapeGeometry, w: number, h: number, flipU = false) {
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = (x + w / 2) / w;
    const v = (y + h / 2) / h;
    uv.setXY(i, flipU ? 1 - u : u, v);
  }
  uv.needsUpdate = true;
}

export interface HardwareRigAssembly {
  hardwareRig: THREE.Group;
  cardPivot: THREE.Group;
  raycastTargets: THREE.Object3D[];
  pvcMaterial: THREE.MeshPhysicalMaterial;
  frontFaceMaterial: THREE.MeshPhysicalMaterial;
  backFaceMaterial: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

/**
 * Builds the 4-piece brushed-steel clasp + real punched-hole CR80 PVC card
 * with stainless eyelet grommets and raised 3D EMV smart-card chip.
 * Origin of `hardwareRig` is the lanyard tip attachment point (inside crimp collar).
 */
export function createHardwareRig(
  frontMap: THREE.CanvasTexture,
  backMap: THREE.CanvasTexture,
  chipMap: THREE.CanvasTexture,
): HardwareRigAssembly {
  const hardwareRig = new THREE.Group();
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const steelMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce2ec,
    metalness: 0.94,
    roughness: 0.2,
    clearcoat: 0.45,
    clearcoatRoughness: 0.18,
  });
  const darkSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b4454,
    metalness: 0.9,
    roughness: 0.28,
    clearcoat: 0.3,
  });
  disposableMats.push(steelMat, darkSteelMat);

  // 1. Beveled crimped metal collar gripping pinched lanyard end (at y = 0 .. -0.14)
  const collarGeo = new THREE.BoxGeometry(0.32, 0.14, 0.082);
  const teethGeo = new THREE.BoxGeometry(0.28, 0.032, 0.088);
  const collar = new THREE.Mesh(collarGeo, steelMat);
  collar.position.set(0, -0.05, 0);
  collar.castShadow = true;
  const gripTeeth = new THREE.Mesh(teethGeo, darkSteelMat);
  gripTeeth.position.set(0, -0.05, 0);
  hardwareRig.add(collar, gripTeeth);
  disposableGeos.push(collarGeo, teethGeo);

  // 2. Swivel D-ring (TorusGeometry)
  const dRingGeo = new THREE.TorusGeometry(0.068, 0.017, 14, 32);
  const dRing = new THREE.Mesh(dRingGeo, steelMat);
  dRing.position.set(0, -0.165, 0);
  dRing.scale.set(1.25, 0.85, 1);
  dRing.castShadow = true;
  hardwareRig.add(dRing);
  disposableGeos.push(dRingGeo);

  // 3. Machined swivel barrel neck
  const barrelGeo = new THREE.CylinderGeometry(0.034, 0.038, 0.095, 20);
  const barrelRingGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.022, 20);
  const barrel = new THREE.Mesh(barrelGeo, darkSteelMat);
  barrel.position.set(0, -0.255, 0);
  const barrelCap = new THREE.Mesh(barrelRingGeo, steelMat);
  barrelCap.position.set(0, -0.23, 0);
  hardwareRig.add(barrel, barrelCap);
  disposableGeos.push(barrelGeo, barrelRingGeo);

  // 4. Perpendicular lobster-clasp hook (TorusGeometry rotated 90° on Y) + thumb stud
  const hookGeo = new THREE.TorusGeometry(0.082, 0.018, 16, 36, Math.PI * 1.72);
  const hook = new THREE.Mesh(hookGeo, steelMat);
  hook.position.set(0, -0.375, 0);
  hook.rotation.y = Math.PI / 2;
  hook.rotation.z = -Math.PI * 0.36;
  hook.castShadow = true;

  const studGeo = new THREE.BoxGeometry(0.022, 0.042, 0.036);
  const thumbStud = new THREE.Mesh(studGeo, darkSteelMat);
  thumbStud.position.set(0, -0.335, 0.078);
  hardwareRig.add(hook, thumbStud);
  disposableGeos.push(hookGeo, studGeo);

  // Card Pivot positioned so the punched hole centers cleanly on the bottom of the lobster hook
  const cardPivot = new THREE.Group();
  const holeWorldOffsetY = -0.42;
  cardPivot.position.set(0, holeWorldOffsetY, 0);
  hardwareRig.add(cardPivot);

  const cardGroup = new THREE.Group();
  cardGroup.position.set(0, -HOLE_Y, 0);
  cardPivot.add(cardGroup);

  const cardShape = createRoundedCardShape(
    CARD_W,
    CARD_H,
    CARD_RADIUS,
    HOLE_R,
    HOLE_Y,
  );

  // Extruded PVC card body with real circular hole cutout
  const extrudeGeo = new THREE.ExtrudeGeometry(cardShape, {
    depth: CARD_D - 0.008,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 3,
    curveSegments: 24,
  });
  extrudeGeo.translate(0, 0, -(CARD_D - 0.008) / 2);

  const pvcMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf0f3f8,
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.62,
    clearcoatRoughness: 0.22,
  });
  const cardBody = new THREE.Mesh(extrudeGeo, pvcMaterial);
  cardBody.castShadow = true;
  cardBody.receiveShadow = true;
  cardGroup.add(cardBody);
  disposableGeos.push(extrudeGeo);
  disposableMats.push(pvcMaterial);

  // Front & Back high-DPI ShapeGeometry faces (with identical punched hole)
  const faceGeo = new THREE.ShapeGeometry(cardShape, 24);
  normalizeFaceUVs(faceGeo, CARD_W, CARD_H, false);

  const backFaceGeo = new THREE.ShapeGeometry(cardShape, 24);
  normalizeFaceUVs(backFaceGeo, CARD_W, CARD_H, true);

  const frontFaceMaterial = new THREE.MeshPhysicalMaterial({
    map: frontMap,
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.62,
    clearcoatRoughness: 0.22,
  });
  const backFaceMaterial = new THREE.MeshPhysicalMaterial({
    map: backMap,
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.62,
    clearcoatRoughness: 0.22,
    side: THREE.BackSide,
  });

  const faceZ = CARD_D / 2 + 0.0012;
  const frontMesh = new THREE.Mesh(faceGeo, frontFaceMaterial);
  frontMesh.position.z = faceZ;

  const backMesh = new THREE.Mesh(backFaceGeo, backFaceMaterial);
  backMesh.position.z = -faceZ;

  cardGroup.add(frontMesh, backMesh);
  disposableGeos.push(faceGeo, backFaceGeo);
  disposableMats.push(frontFaceMaterial, backFaceMaterial);

  // Front & Back stainless steel eyelet grommet rings framing the punched hole
  const grommetGeo = new THREE.TorusGeometry(HOLE_R + 0.012, 0.013, 14, 32);
  const frontGrommet = new THREE.Mesh(grommetGeo, steelMat);
  frontGrommet.position.set(0, HOLE_Y, CARD_D / 2 + 0.004);
  const backGrommet = new THREE.Mesh(grommetGeo, steelMat);
  backGrommet.position.set(0, HOLE_Y, -(CARD_D / 2 + 0.004));
  cardGroup.add(frontGrommet, backGrommet);
  disposableGeos.push(grommetGeo);

  // Raised 3D Metallic EMV Smart-Card Chip right of the barcode
  const chipGeo = new THREE.BoxGeometry(0.38, 0.3, 0.013);
  const chipMat = new THREE.MeshPhysicalMaterial({
    map: chipMap,
    metalness: 0.9,
    roughness: 0.2,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
  });
  const emvChip = new THREE.Mesh(chipGeo, chipMat);
  // Positioned right of the barcode in the lower-right card quadrant
  emvChip.position.set(0.56, -0.92, CARD_D / 2 + 0.0075);
  emvChip.castShadow = true;
  cardGroup.add(emvChip);
  disposableGeos.push(chipGeo);
  disposableMats.push(chipMat);

  return {
    hardwareRig,
    cardPivot,
    raycastTargets: [cardBody, frontMesh, backMesh, emvChip, collar, hook],
    pvcMaterial,
    frontFaceMaterial,
    backFaceMaterial,
    dispose: () => {
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
    },
  };
}
