// Interactive WebGL night-street simulation for Vision Guard AI
// Pure WebGL1 with two-pass depth-tested clothed figures, directional shading, and zero external dependencies.

export interface VisionGuardTimelineEvent {
  readonly time: number;
  readonly label: string;
  readonly detail: string;
}

export interface VisionGuardBeat {
  readonly id: "read" | "detect" | "track" | "evidence" | "ask" | "refuse";
  readonly index: number;
  readonly num: string;
  readonly label: string;
  readonly stageLabel: string;
  readonly stageSummary: string;
  readonly range: readonly [number, number];
  readonly time: number;
  readonly title: string;
  readonly body: string;
  readonly route?: string | null;
  readonly query?: string | null;
  readonly answer?: string | null;
  readonly unverifiedNote?: string | null;
  readonly refused?: boolean;
  readonly matchTime?: number;
}

export interface VisionGuardProjectedBox {
  id: number;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  depth: number;
  tracked: boolean;
  visible: boolean;
}

export interface VisionGuardCarBox {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface VisionGuardZoneLabelPos {
  x: number;
  y: number;
}

export interface VisionGuardFrameUpdate {
  simTime: number;
  duration: number;
  beatIdx: number;
  beat: VisionGuardBeat;
  playing: boolean;
  activeTrackId: number;
  boxes: VisionGuardProjectedBox[];
  carBoxes: VisionGuardCarBox[];
  zoneLabelPos: VisionGuardZoneLabelPos | null;
  stageWidth: number;
  stageHeight: number;
}

export interface VisionGuardSceneOptions {
  initialReducedMotion?: boolean;
  /** Closer camera for the smaller Work switcher media area. */
  stageFraming?: boolean;
  onFallback?: () => void;
  onFrameUpdate?: (update: VisionGuardFrameUpdate) => void;
}

export interface VisionGuardSceneHandle {
  setPlaying: (v: boolean) => void;
  setTime: (t: number) => void;
  setBeat: (idx: number, pauseOnSelect?: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  setVisible: (v: boolean) => void;
  setPointer: (clientX: number, clientY: number, isTouch?: boolean) => void;
  triggerTap: (clientX: number, clientY: number) => void;
  destroy: () => void;
  getDebugState: () => {
    webgl: boolean;
    renderer: string;
    simTime: number;
    beatIdx: number;
    playing: boolean;
    activeTrackId: number;
    streetPoints: number;
    figureSolidPoints: number;
    projected: VisionGuardProjectedBox[];
  };
}

// Vision Guard AI — v3 Interactive WebGL Showcase Scene
// Clothed depth-tested, backface-culled, directional-lit point cloud figures + 6-beat visual story
// Zero external dependencies.

const NUM_FIGURES = 5;
const SIM_DURATION = 24.0;

export const TIMELINE_EVENTS: readonly VisionGuardTimelineEvent[] = [
  { time: 2.0, label: "First seen", detail: "Track 01 enters on right sidewalk" },
  { time: 8.4, label: "Shelter pass", detail: "Track 01 passes behind bus shelter" },
  { time: 15.4, label: "Crosswalk zone", detail: "Track 01 enters foreground crosswalk" },
];

export const BEATS: readonly VisionGuardBeat[] = [
  {
    id: "read",
    index: 0,
    num: "01",
    label: "Read",
    stageLabel: "Decode & deduplicate",
    stageSummary: "Drop exact duplicates",
    time: 2.0,
    range: [0, 3.6],
    title: "Read every frame, drop exact duplicates",
    body: "Vision Guard decodes the video frame by frame instead of skipping fixed seconds. When two consecutive frames are identical pixel for pixel, the duplicate is discarded.",
    route: null,
    query: null,
    answer: null,
    unverifiedNote: null,
    refused: false,
  },
  {
    id: "detect",
    index: 1,
    num: "02",
    label: "Detect",
    stageLabel: "YOLO11 detection",
    stageSummary: "People & parked cars",
    time: 4.8,
    range: [3.6, 8.0],
    title: "Find people and vehicles in every frame",
    body: "YOLO11 scans each retained frame, storing bounding boxes, object classes, and appearance tags for every person and parked car on the street.",
    route: null,
    query: null,
    answer: null,
    unverifiedNote: null,
    refused: false,
  },
  {
    id: "track",
    index: 2,
    num: "03",
    label: "Track",
    stageLabel: "BoT-SORT tracking",
    stageSummary: "Hold ID past shelter",
    time: 10.6,
    range: [8.0, 12.0],
    title: "Keep one identity past the bus shelter",
    body: "BoT-SORT links detections across movement and brief occlusion behind the roadside shelter, holding Track 01 along a continuous ground path.",
    route: null,
    query: null,
    answer: null,
    unverifiedNote: null,
    refused: false,
  },
  {
    id: "evidence",
    index: 3,
    num: "04",
    label: "Evidence",
    stageLabel: "Event graph & index",
    stageSummary: "Events & crosswalk zone",
    time: 13.0,
    range: [12.0, 14.4],
    title: "Turn tracks into timestamped events",
    body: "The event graph records first appearance, movement, pauses, and entries into the crosswalk zone on the timeline—while SigLIP indexes frames for semantic search.",
    route: null,
    query: null,
    answer: null,
    unverifiedNote: null,
    refused: false,
  },
  {
    id: "ask",
    index: 4,
    num: "05",
    label: "Ask & Match",
    stageLabel: "LangGraph query router",
    stageSummary: "Route & jump to proof",
    time: 15.4,
    range: [14.4, 19.2],
    title: "Route a plain-English question to its proof",
    body: "LangGraph routes the question to stored detector, appearance, and zone records—jumping straight to the matching frame and clip window.",
    route: "Routed to: detector appearance + crosswalk zone evidence",
    query: "When did the person carrying a bag enter the crosswalk zone?",
    answer: "Matched at 00:15.4 — Track 01 (with shoulder bag) enters the foreground crosswalk. Supporting clip window: 00:14.0 – 00:17.0.",
    unverifiedNote: "Scene note (unverified): pedestrian crossing a wet street at night. Kept separate from verified detector facts.",
    matchTime: 15.4,
    refused: false,
  },
  {
    id: "refuse",
    index: 5,
    num: "06",
    label: "Refuse",
    stageLabel: "Abstain on missing proof",
    stageSummary: "Abstain if absent",
    time: 21.2,
    range: [19.2, 24.0],
    title: "Refuse when the clip has no evidence",
    body: "When stored detector and event records contain no support for a question, Vision Guard declines instead of guessing or falling back to an unverified description.",
    route: "Routed to: abstention (no matching object or event stored)",
    query: "Did a cyclist run a red light?",
    answer: "No stored evidence. Neither a cyclist nor a traffic signal appears anywhere in this clip.",
    unverifiedNote: null,
    refused: true,
  },
];

// Parked cars world bounds for Beat 2 (Detect) 2D projection
const PARKED_CARS = [
  { id: "Car 01", x: -3.25, z: -12.6, w: 1.72, h: 1.36, l: 4.1 },
  { id: "Car 02", x: 3.25, z: -19.8, w: 1.72, h: 1.36, l: 4.1 },
  { id: "Car 03", x: -3.55, z: -26.8, w: 1.72, h: 1.36, l: 4.1 },
];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function createMat4Perspective(fovY: number, aspect: number, near: number, far: number, shiftX = 0, shiftY = 0) {
  const f = 1.0 / Math.tan(fovY * 0.5);
  const nf = 1.0 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[8] = -shiftX;
  m[9] = -shiftY;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function createMat4LookAt(eye: readonly number[], target: readonly number[], up: readonly number[]) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const m = new Float32Array(16);
  m[0] = xx; m[1] = yx; m[2] = zx; m[3] = 0;
  m[4] = xy; m[5] = yy; m[6] = zy; m[7] = 0;
  m[8] = xz; m[9] = yz; m[10] = zz; m[11] = 0;
  m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  m[15] = 1;
  return m;
}

function mulMat4(a: Float32Array, b: Float32Array) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function projectPoint(vp: Float32Array, x: number, y: number, z: number, width: number, height: number) {
  const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
  const cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
  const cz = vp[2] * x + vp[6] * y + vp[10] * z + vp[14];
  const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
  if (cw <= 0.15) return null;
  const nx = cx / cw;
  const ny = cy / cw;
  const nz = cz / cw;
  return {
    x: (nx * 0.5 + 0.5) * width,
    y: (1 - (ny * 0.5 + 0.5)) * height,
    depth: cw,
    visible: nz >= -1 && nz <= 1,
  };
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('Shader creation failed');
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error("Shader compile error: " + log);
  }
  return sh;
}

function createProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error("Program link error: " + log);
  }
  return prog;
}

// ============================================================================
// Rich Architectural Street Geometry (Clearer Facades, Cars, Shelter, Wet Road)
// ============================================================================
function buildStreetGeometry(isMobile: boolean) {
  const rand = mulberry32(8842);
  const density = isMobile ? 0.50 : 1.0;

  // Stride: pos(3), color(3), size(1), alpha(1), kind(1) = 9 floats
  const data: number[] = [];
  function pushPt(x: number, y: number, z: number, r: number, g: number, b: number, size: number, alpha: number, kind = 0) {
    data.push(x, y, z, r, g, b, size, alpha, kind);
  }

  // 1. Crisp converging kerbs, gutters & sidewalk edges (intimate canyon ±6.4m)
  const kerbSteps = Math.floor(540 * density);
  for (let i = 0; i < kerbSteps; i++) {
    const z = -1.0 - (i / kerbSteps) * 90;
    for (const side of [-1, 1]) {
      const kx = side * 4.25;
      pushPt(kx, 0.16, z, 0.58, 0.72, 0.94, 2.9, 0.90, 0);
      pushPt(kx - side * 0.12, 0.02, z, 0.36, 0.48, 0.70, 2.2, 0.65, 0);
      pushPt(side * 6.45, 0.18, z, 0.46, 0.58, 0.80, 2.5, 0.76, 0);
    }
  }

  // Sidewalk transverse paving joints
  for (let z = -2.5; z > -86; z -= 2.6) {
    for (const side of [-1, 1]) {
      const pts = Math.max(5, Math.floor(11 * density));
      for (let k = 0; k < pts; k++) {
        pushPt(side * (4.35 + (k / (pts - 1)) * 2.0), 0.16, z, 0.36, 0.47, 0.68, 2.1, 0.50, 0);
      }
    }
  }

  // 2. Foreground Crosswalk (z = -6.0 .. -8.3) — crisp high-readability zebra stripes
  for (let sx = -3.4; sx <= 3.45; sx += 0.85) {
    const stripePts = Math.floor(56 * density);
    for (let k = 0; k < stripePts; k++) {
      const px = sx + (rand() - 0.5) * 0.44;
      const pz = -6.0 - rand() * 2.3;
      pushPt(px, 0.025, pz, 0.76, 0.85, 1.0, 2.8, 0.86, 0);
    }
  }

  // Second distant crosswalk
  for (let sx = -3.4; sx <= 3.45; sx += 0.95) {
    const stripePts = Math.floor(14 * density);
    for (let k = 0; k < stripePts; k++) {
      pushPt(sx + (rand() - 0.5) * 0.4, 0.025, -33.0 - rand() * 1.8, 0.48, 0.60, 0.78, 2.2, 0.50, 0);
    }
  }

  // Dashed center lane
  for (let z = -10.2; z > -88; z -= 4.0) {
    const dashPts = Math.floor(18 * density);
    for (let j = 0; j < dashPts; j++) {
      pushPt((rand() - 0.5) * 0.08, 0.025, z - (j / dashPts) * 1.9, 0.60, 0.72, 0.92, 2.6, 0.76, 0);
    }
  }

  // Wet asphalt sheen
  const roadPts = Math.floor(3800 * density);
  for (let i = 0; i < roadPts; i++) {
    const z = -1.2 - Math.pow(rand(), 0.80) * 88;
    const x = (rand() - 0.5) * 8.4;
    const wet = rand();
    pushPt(x, 0.01, z, 0.21 + wet * 0.18, 0.29 + wet * 0.24, 0.48 + wet * 0.34, 1.8 + wet * 1.4, 0.30 + wet * 0.30, 0);
  }

  // 3. Structured Architectural Building Facades (NOT loose dots — crisp walls, lintels, mullions, warm shopfronts!)
  for (const side of [-1, 1]) {
    let zCursor = -2.0;
    while (zCursor > -90) {
      const depth = 5.4 + rand() * 6.4;
      const zStart = zCursor;
      const height = 11.5 + rand() * 15 + (zCursor < -35 ? rand() * 9 : 0);
      const xFace = side * (6.45 + rand() * 0.65);

      // Solid vertical structural pilasters & corners
      const numPilasters = Math.max(3, Math.floor(depth / 2.2));
      for (let v = 0; v < numPilasters; v++) {
        const ez = zStart - (v / (numPilasters - 1)) * (depth - 0.4);
        const isCorner = v === 0 || v === numPilasters - 1;
        const edgePts = Math.floor(height * (isCorner ? 6.0 : 3.4) * density);
        for (let k = 0; k < edgePts; k++) {
          pushPt(
            xFace, (k / edgePts) * height, ez,
            isCorner ? 0.48 : 0.34,
            isCorner ? 0.60 : 0.45,
            isCorner ? 0.84 : 0.66,
            isCorner ? 2.7 : 2.2,
            isCorner ? 0.86 : 0.58,
            0
          );
        }
      }

      // Roof cornice
      const roofPts = Math.floor(depth * 6.5 * density);
      for (let k = 0; k < roofPts; k++) {
        pushPt(xFace, height, zStart - (k / roofPts) * (depth - 0.4), 0.56, 0.70, 0.94, 2.8, 0.88, 0);
      }

      // Shopfront awning overhang & signage rail
      const awnPts = Math.floor(depth * 6.0 * density);
      for (let k = 0; k < awnPts; k++) {
        const z = zStart - (k / awnPts) * (depth - 0.45);
        pushPt(xFace - side * 0.52, 3.08, z, 0.52, 0.64, 0.86, 2.5, 0.78, 0);
        if (k % 2 === 0) pushPt(xFace - side * 0.18, 3.22, z, 0.40, 0.50, 0.72, 2.1, 0.55, 0);
      }

      // Structured floors & crisp rectangular window bays
      const floors = Math.floor(height / 2.90);
      const cols = Math.max(2, Math.floor((depth - 0.8) / 1.58));
      for (let fl = 0; fl < floors; fl++) {
        const yBase = fl === 0 ? 0.38 : 3.45 + (fl - 1) * 2.88;
        if (yBase > height - 1.2) break;
        const winH = fl === 0 ? 2.38 : 1.56;
        const winW = fl === 0 ? 1.28 : 0.92;

        // Crisp continuous horizontal floor slab / spandrel band
        const ledgePts = Math.floor(depth * 4.5 * density);
        for (let k = 0; k < ledgePts; k++) {
          pushPt(xFace, yBase - 0.14, zStart - (k / ledgePts) * (depth - 0.45), 0.38, 0.49, 0.70, 2.2, 0.66, 0);
        }

        for (let c = 0; c < cols; c++) {
          const zCenter = zStart - 0.75 - (c + 0.5) * ((depth - 1.5) / cols);
          const litRoll = rand();
          const isLit = fl === 0 ? litRoll < 0.82 : litRoll < 0.52;

          // Window frame perimeter (always drawn for architectural solidity!)
          for (let f = 0; f < 4; f++) {
            const frac = f / 3;
            const wz = zCenter + (frac - 0.5) * winW;
            pushPt(xFace, yBase, wz, 0.34, 0.45, 0.65, 2.1, 0.56, 0);
            pushPt(xFace, yBase + winH, wz, 0.34, 0.45, 0.65, 2.1, 0.56, 0);
          }

          if (!isLit) continue;

          const isWarm = fl === 0 ? rand() < 0.80 : rand() < 0.60;
          const r = isWarm ? 1.0 : 0.66;
          const g = isWarm ? 0.87 : 0.83;
          const b = isWarm ? 0.60 : 1.0;
          const bright = (0.82 + rand() * 0.22) * (fl === 0 ? 1.22 : 1.0);

          // Structured grid of interior window light points (reads as a real lit pane, not loose noise!)
          const rows = fl === 0 ? 5 : 3;
          const wCols = fl === 0 ? 5 : 4;
          for (let rr = 0; rr < rows; rr++) {
            for (let cc = 0; cc < wCols; cc++) {
              if (isMobile && (rr + cc) % 2 === 1) continue;
              const wy = yBase + ((rr + 0.5) / rows) * winH;
              const wz = zCenter + (((cc + 0.5) / wCols) - 0.5) * winW;
              pushPt(xFace - side * 0.04, wy, wz, r, g, b, fl === 0 ? 3.3 : 2.7, bright * 0.88, 1);
            }
          }

          // Warm sidewalk light spill + glossy wet-road reflection
          if (fl === 0) {
            const spillPts = Math.max(6, Math.floor(14 * density));
            for (let p = 0; p < spillPts; p++) {
              const distOut = rand() * 2.0;
              pushPt(xFace - side * (0.25 + distOut), 0.17, zCenter + (rand() - 0.5) * 1.3, r * 0.94, g * 0.90, b * 0.85, 2.8, bright * 0.42 * (1 - distOut / 2.2), 0);
            }
            const reflPts = Math.max(8, Math.floor(20 * density));
            for (let p = 0; p < reflPts; p++) {
              const frac = rand();
              pushPt(side * (2.5 + rand() * 2.3), -0.06 - frac * 3.1, zCenter + (rand() - 0.5) * 1.4, r * 0.92, g * 0.90, b * 0.94, 3.6, bright * 0.62 * (1 - frac * 0.60), 2);
            }
          }
        }
      }
      zCursor -= depth;
    }
  }

  // 4. Crisp Roadside Bus/Transit Shelter (x = +3.55..+4.65, z = -10.8..-13.8) with roof, mullions & bench
  const shX1 = 3.55, shX2 = 4.65, shZ1 = -10.8, shZ2 = -13.8, shH = 2.58;
  for (const px of [shX1, shX2]) {
    for (const pz of [shZ1, shZ2]) {
      const n = Math.floor(28 * density);
      for (let k = 0; k < n; k++) pushPt(px, 0.16 + (k / n) * shH, pz, 0.62, 0.74, 0.94, 2.6, 0.92, 0);
    }
  }
  const roofN = Math.floor(54 * density);
  for (let k = 0; k < roofN; k++) {
    const z = shZ1 + (k / roofN) * (shZ2 - shZ1);
    pushPt(shX1, shH, z, 0.72, 0.84, 1.0, 2.9, 0.96, 0);
    pushPt(shX2, shH, z, 0.58, 0.70, 0.90, 2.6, 0.82, 0);
    // Bench seat rail inside shelter
    if (k % 2 === 0) pushPt(shX2 - 0.25, 0.58, z, 0.50, 0.62, 0.80, 2.3, 0.66, 0);
  }
  // Structured backlit ad/map frame on near end (z = shZ1)
  const frameN = Math.floor(38 * density);
  for (let k = 0; k < frameN; k++) {
    const f = k / (frameN - 1);
    pushPt(shX1 + f * (shX2 - shX1), 0.42, shZ1, 0.68, 0.80, 0.98, 2.3, 0.86, 0);
    pushPt(shX1 + f * (shX2 - shX1), 2.40, shZ1, 0.68, 0.80, 0.98, 2.3, 0.86, 0);
    pushPt(shX1, 0.42 + f * 1.98, shZ1, 0.68, 0.80, 0.98, 2.3, 0.86, 0);
    pushPt(shX2, 0.42 + f * 1.98, shZ1, 0.68, 0.80, 0.98, 2.3, 0.86, 0);
  }
  const panelN = Math.floor(90 * density);
  for (let k = 0; k < panelN; k++) {
    const px = shX1 + 0.08 + rand() * (shX2 - shX1 - 0.16);
    const py = 0.52 + rand() * 1.78;
    pushPt(px, py, shZ1, 0.86, 0.80, 0.66, 1.9, 0.34, 1);
    if (k % 3 === 0) pushPt(px - 0.35, -0.15 - rand() * 1.8, shZ1, 0.80, 0.74, 0.62, 2.5, 0.30, 2);
  }

  // 5. Clearer, Structured Parked Sedans (explicit roof, pillars, hood, wheels, red tail-lights)
  for (const car of PARKED_CARS) {
    const cx = car.x, cz = car.z;
    // Structured body outline & surfaces
    const bodyN = Math.floor(380 * density);
    for (let i = 0; i < bodyN; i++) {
      const u = rand() * 2 - 1;
      const v = rand() * 2 - 1;
      const z = cz + u * 2.02;
      const x = cx + v * 0.84;
      const isCabin = u > -0.44 && u < 0.50;
      const slopeHood = u >= 0.50 ? 0.86 - (u - 0.50) * 0.30 : 0.88;
      const topY = isCabin ? 1.36 - Math.abs(v) * 0.16 : slopeHood - Math.abs(v) * 0.08;
      const onRim = Math.abs(v) > 0.84 || Math.abs(u) > 0.88;
      const y = onRim ? (0.28 + rand() * (topY - 0.28)) : topY;
      const shade = 0.52 + (y / 1.4) * 0.40;
      pushPt(x, y, z, 0.40 * shade, 0.54 * shade, 0.78 * shade, 2.4, 0.78, 0);
      if (i % 5 === 0) pushPt(x, -0.10 - rand() * 0.85, z, 0.28, 0.38, 0.58, 2.5, 0.28, 2);
    }
    // Crisp roof & beltline rails
    for (let k = 0; k < Math.floor(28 * density); k++) {
      const f = k / Math.max(1, Math.floor(28 * density) - 1);
      const rz = cz - 0.88 + f * 1.85;
      pushPt(cx - 0.68, 1.34, rz, 0.62, 0.74, 0.94, 2.3, 0.82, 0);
      pushPt(cx + 0.68, 1.34, rz, 0.62, 0.74, 0.94, 2.3, 0.82, 0);
      const bz = cz - 1.98 + f * 3.96;
      pushPt(cx - 0.84, 0.82, bz, 0.54, 0.66, 0.88, 2.3, 0.78, 0);
      pushPt(cx + 0.84, 0.82, bz, 0.54, 0.66, 0.88, 2.3, 0.78, 0);
    }
    // Red tail-lights + wet reflections
    const tailZ = cz + 2.02;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 12; k++) {
        pushPt(cx + s * (0.58 + (rand() - 0.5) * 0.22), 0.74 + (rand() - 0.5) * 0.08, tailZ, 1.0, 0.26, 0.24, 3.8, 0.94, 1);
      }
      for (let k = 0; k < 16; k++) {
        const frac = rand();
        pushPt(cx + s * 0.58 + (rand() - 0.5) * 0.24, -0.06 - frac * 1.7, tailZ + (rand() - 0.5) * 0.8, 0.96, 0.22, 0.22, 3.2, 0.46 * (1 - frac * 0.68), 2);
      }
    }
  }

  // 6. Streetlamps, light pools & glossy wet reflections
  for (let z = -7.2; z >= -84; z -= 12.8) {
    for (const side of [-1, 1]) {
      const lx = side * 4.45;
      const headX = side * 3.25;
      const lampH = 5.85;
      const polePts = Math.floor(28 * density);
      for (let k = 0; k < polePts; k++) pushPt(lx, 0.16 + (k / polePts) * lampH, z, 0.50, 0.62, 0.84, 2.4, 0.78, 0);
      for (let k = 0; k < 9; k++) {
        const frac = k / 8;
        pushPt(lx + (headX - lx) * frac, lampH + Math.sin(frac * Math.PI) * 0.18, z, 0.56, 0.68, 0.88, 2.4, 0.82, 0);
      }
      for (let k = 0; k < 11; k++) pushPt(headX + (rand() - 0.5) * 0.20, lampH - 0.08 + (rand() - 0.5) * 0.12, z + (rand() - 0.5) * 0.20, 1.0, 0.94, 0.80, 6.2, 1.0, 1);
      const haloPts = Math.floor(40 * density);
      for (let k = 0; k < haloPts; k++) {
        const a1 = rand() * Math.PI * 2;
        const a2 = (rand() - 0.5) * Math.PI;
        const rad = 0.25 + Math.pow(rand(), 1.55) * 2.1;
        pushPt(headX + Math.cos(a1) * Math.cos(a2) * rad, lampH - 0.12 + Math.sin(a2) * rad * 0.85, z + Math.sin(a1) * Math.cos(a2) * rad, 1.0, 0.89, 0.70, 4.4, 0.48 * (1 - rad / 2.3), 1);
      }
      const poolPts = Math.floor(40 * density);
      for (let k = 0; k < poolPts; k++) {
        const a = rand() * Math.PI * 2;
        const rad = Math.pow(rand(), 0.7) * 2.9;
        pushPt(headX + Math.cos(a) * rad * 0.9, 0.02, z + Math.sin(a) * rad * 1.45, 0.98, 0.87, 0.68, 3.0, 0.46 * (1 - rad / 3.1), 0);
      }
      const reflCount = Math.floor(82 * density);
      for (let k = 0; k < reflCount; k++) {
        const frac = Math.pow(rand(), 1.06);
        pushPt(headX + (rand() - 0.5) * (0.24 + frac * 0.56), -0.06 - frac * 6.2, z + (rand() - 0.5) * (0.55 + frac * 2.5), 1.0, 0.88, 0.68, 3.6 + frac * 2.0, 0.60 * (1 - frac * 0.72), 2);
      }
    }
  }

  // 7. Distant city skyline glow
  const horizonPts = Math.floor(800 * density);
  for (let i = 0; i < horizonPts; i++) {
    const warm = rand() < 0.48;
    pushPt((rand() - 0.5) * 24, 0.25 + Math.pow(rand(), 1.6) * 16, -85 - rand() * 14, warm ? 0.96 : 0.48, warm ? 0.82 : 0.66, warm ? 0.60 : 0.96, 3.0 + rand() * 2.2, 0.42 + rand() * 0.36, warm ? 1 : 0);
  }

  return { vertices: new Float32Array(data), count: data.length / 9 };
}

// ============================================================================
// Crosswalk Zone 3D Perimeter Geometry (lit in Beat 4 Evidence & Beat 5 Ask)
// ============================================================================
function buildZoneGeometry() {
  const data: number[] = [];
  const x1 = -3.9, x2 = 3.9, z1 = -5.85, z2 = -8.45, y = 0.055;
  const stepsX = 76, stepsZ = 28;
  for (let i = 0; i <= stepsX; i++) {
    const x = x1 + (i / stepsX) * (x2 - x1);
    data.push(x, y, z1, 0.92, 3.2);
    data.push(x, y, z2, 0.92, 3.2);
  }
  for (let i = 1; i < stepsZ; i++) {
    const z = z1 + (i / stepsZ) * (z2 - z1);
    data.push(x1, y, z, 0.92, 3.2);
    data.push(x2, y, z, 0.92, 3.2);
  }
  return { vertices: new Float32Array(data), count: data.length / 5 };
}

// ============================================================================
// Clothed Human Figures Geometry (True Surface Normals, Hair, Collar, Coat, Warm Bag, Full Trousers & Shoes)
// ============================================================================
function buildFiguresGeometry(isMobile: boolean) {
  const rand = mulberry32(55123);
  const scale = isMobile ? 0.50 : 1.0;

  // Stride: figId(1), partId(1), localPos(3), normal(3), matId(1), size(1), isRefl(1) = 11 floats
  // matId: 0 = coat/trousers (cobalt/ice when tracked), 1 = warm contrasting crossbody bag & strap (#F2B964), 2 = hair/shoes/collar accents
  const solid: number[] = [];
  const refl: number[] = [];

  function addPt(figId: number, partId: number, lx: number, ly: number, lz: number, nx: number, ny: number, nz: number, matId: number, size: number, makeRefl = false) {
    const nlen = Math.hypot(nx, ny, nz) || 1;
    solid.push(figId, partId, lx, ly, lz, nx / nlen, ny / nlen, nz / nlen, matId, size, 0);
    if (makeRefl) {
      refl.push(figId, partId, lx + (rand() - 0.5) * 0.03, ly, lz, nx / nlen, ny / nlen, nz / nlen, matId, size * 1.15, 1);
    }
  }

  // Uniform-grid + jitter surface sampler so clothed surfaces look CONTINUOUS, never sparse or ribcage-like!
  function addClothedTube(figId: number, partId: number, rings: number, segs: number, yTop: number, yBot: number, profileFn: (t: number) => { rx: number; rz: number; ox?: number; oz?: number }, matId: number, sizeBase: number, reflMod = 6) {
    const rN = Math.max(6, Math.round(rings * Math.sqrt(scale)));
    const sN = Math.max(10, Math.round(segs * Math.sqrt(scale)));
    for (let r = 0; r < rN; r++) {
      const t = (r + 0.5 + (rand() - 0.5) * 0.35) / rN;
      const y = yBot + clamp(t, 0, 1) * (yTop - yBot);
      const { rx, rz, ox = 0, oz = 0 } = profileFn(clamp(t, 0, 1));
      for (let s = 0; s < sN; s++) {
        const a = ((s + (r % 2) * 0.5 + (rand() - 0.5) * 0.25) / sN) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const lx = ox + ca * rx;
        const lz = oz + sa * rz;
        // Outward elliptical normal
        addPt(figId, partId, lx, y, lz, ca / Math.max(0.01, rx), 0.08, sa / Math.max(0.01, rz), matId, sizeBase, (r * sN + s) % reflMod === 0);
      }
    }
  }

  const figSpecs = [
    { mul: 1.55, hasLongCoat: true, hasBag: true, hasBackpack: false, shW: 0.225, waistW: 0.168, hipW: 0.195 }, // 0: Track 01 (clothed wool coat + warm crossbody bag)
    { mul: 0.90, hasLongCoat: false, hasBag: false, hasBackpack: true, shW: 0.210, waistW: 0.162, hipW: 0.175 },
    { mul: 0.90, hasLongCoat: true, hasBag: false, hasBackpack: false, shW: 0.230, waistW: 0.176, hipW: 0.198 },
    { mul: 0.85, hasLongCoat: false, hasBag: false, hasBackpack: false, shW: 0.202, waistW: 0.154, hipW: 0.178 },
    { mul: 0.85, hasLongCoat: false, hasBag: false, hasBackpack: true, shW: 0.212, waistW: 0.162, hipW: 0.175 },
  ];

  for (let f = 0; f < NUM_FIGURES; f++) {
    const sp = figSpecs[f];
    const m = sp.mul;

    // 0: Sculpted Head (face/jaw + fuller textured hair crown/sides/back — NOT a bald sphere!)
    const headPts = Math.floor(210 * m * scale);
    for (let i = 0; i < headPts; i++) {
      // Fibonacci sphere for even non-clumpy coverage
      const u = 1 - (2 * (i + 0.5)) / headPts;
      const th = i * 2.399963229728653;
      const sr = Math.sqrt(Math.max(0, 1 - u * u));
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      const jawTaper = u < 0 ? 0.78 + 0.22 * (1 + u) : 1.0;
      const isHair = u > 0.16 || sa < -0.18;
      const hairLift = isHair ? 1.13 + (u > 0.35 ? 0.05 : 0.0) : 1.0;
      const lx = sr * ca * 0.090 * jawTaper * hairLift;
      const ly = 1.65 + u * 0.114 * (u > 0 ? hairLift : 1.0);
      const lz = sr * sa * 0.104 * jawTaper * hairLift;
      addPt(f, 0, lx, ly, lz, sr * ca, u, sr * sa, isHair ? 2 : 0, isHair ? 2.55 : 2.35, i % 9 === 0);
    }

    // Upturned coat collar & scarf/lapel wrapping neck (y = 1.44 .. 1.545)
    addClothedTube(f, 0, 7 * m, 18 * m, 1.545, 1.44, (t) => ({ rx: 0.078 - t * 0.012, rz: 0.082 - t * 0.010 }), 2, 2.35, 10);

    // 1: Continuous Clothed Torso & Tailored Wool Coat (NO ribcage gaps, NO pinched waist!)
    const coatBottom = sp.hasLongCoat ? 0.65 : 0.88;
    addClothedTube(
      f, 1, 26 * m, 24 * m, 1.45, coatBottom,
      (t) => {
        const y = coatBottom + t * (1.45 - coatBottom);
        let rx, rz, oz = 0;
        if (y > 1.37) {
          const s = (y - 1.37) / 0.08;
          rx = sp.shW * (1 - s * 0.56);
          rz = 0.130 * (1 - s * 0.36);
        } else if (y > 1.06) {
          const s = (y - 1.06) / 0.31;
          rx = sp.waistW + (sp.shW - sp.waistW) * Math.pow(s, 0.82);
          rz = 0.122 + 0.020 * Math.sin(s * Math.PI * 0.7);
          oz = 0.010 * s;
        } else {
          // Smooth coat drape from waist down to hem
          const s = (1.06 - y) / (1.06 - coatBottom);
          const flare = sp.hasLongCoat ? 0.068 * s : 0.018 * s;
          rx = sp.waistW + (sp.hipW - sp.waistW) * Math.min(1, s * 1.2) + flare;
          rz = 0.124 + 0.026 * Math.min(1, s * 1.1) + flare * 0.72;
          oz = -0.016 * s;
        }
        return { rx, rz, oz };
      },
      0, 2.65, 6
    );

    // Rounded tailored shoulder caps
    const shCapN = Math.floor(84 * m * scale);
    for (let i = 0; i < shCapN; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const a = rand() * Math.PI;
      const b = (rand() - 0.5) * Math.PI;
      const lx = side * (sp.shW - 0.018 + Math.sin(a) * 0.038);
      const ly = 1.375 + Math.cos(a) * 0.048;
      const lz = Math.sin(b) * 0.095;
      addPt(f, 1, lx, ly, lz, side * Math.sin(a), Math.cos(a), Math.sin(b), 0, 2.6, false);
    }

    // Track 01 Contrasting Warm Amber-Ochre Crossbody Messenger Bag & Bold Strap (matId = 1!)
    if (sp.hasBag) {
      // Structured rectangular satchel resting cleanly outside the right hip (x = +0.20..+0.34, y = 0.74..1.03, z = -0.14..+0.15)
      const bagCols = Math.max(6, Math.round(10 * Math.sqrt(scale)));
      const bagRows = Math.max(6, Math.round(10 * Math.sqrt(scale)));
      for (let r = 0; r < bagRows; r++) {
        const ty = r / (bagRows - 1);
        const by = 0.74 + ty * 0.29;
        for (let c = 0; c < bagCols; c++) {
          const tz = c / (bagCols - 1);
          const bz = -0.14 + tz * 0.29;
          // Outer right face (+X)
          addPt(f, 1, 0.345, by, bz, 1.0, 0.12, 0.0, 1, 2.75, false);
          // Front (+Z) and back (-Z) faces of the satchel so it reads from EVERY camera angle!
          if (c === 0 || c === bagCols - 1) {
            const zFace = c === 0 ? -0.14 : 0.15;
            const nz = c === 0 ? -1.0 : 1.0;
            for (let xk = 0; xk < 5; xk++) {
              addPt(f, 1, 0.20 + (xk / 4) * 0.145, by, zFace, 0.25, 0.12, nz, 1, 2.75, false);
            }
          }
          // Top flap of bag
          if (r === bagRows - 1) {
            for (let xk = 0; xk < 5; xk++) {
              addPt(f, 1, 0.20 + (xk / 4) * 0.145, 1.03, bz, 0.2, 1.0, 0.0, 1, 2.7, false);
            }
          }
        }
      }
      // Bold continuous diagonal strap across BOTH front and back of coat from left shoulder (-0.15, 1.43) to right hip (+0.26, 0.99)
      const strapSteps = Math.max(24, Math.floor(42 * scale));
      for (let i = 0; i < strapSteps; i++) {
        const t = i / (strapSteps - 1);
        const sx = -0.15 + t * 0.41;
        const sy = 1.43 - t * 0.44;
        // Double-row strap width so it's unmistakable even on 390px mobile!
        for (const wOff of [-0.018, 0.018]) {
          addPt(f, 1, sx + wOff, sy, 0.148, 0.1, 0.15, 1.0, 1, 2.75, false);
          addPt(f, 1, sx + wOff, sy, -0.138, 0.1, 0.15, -1.0, 1, 2.75, false);
        }
      }
    }

    if (sp.hasBackpack) {
      const bpN = Math.floor(80 * scale);
      for (let i = 0; i < bpN; i++) {
        addPt(f, 1, (rand() - 0.5) * 0.28, 1.00 + rand() * 0.38, -0.13 - rand() * 0.13, 0, 0.15, -1, 2, 2.5, false);
      }
    }

    // 2 & 4: Coat Sleeves (upper arms, fuller clothed diameter)
    addClothedTube(f, 2, 11 * m, 14 * m, 0.0, -0.30, (t) => ({ rx: 0.056 + t * 0.016, rz: 0.058 + t * 0.016 }), 0, 2.35, 8);
    addClothedTube(f, 4, 11 * m, 14 * m, 0.0, -0.30, (t) => ({ rx: 0.056 + t * 0.016, rz: 0.058 + t * 0.016 }), 0, 2.35, 8);

    // 3 & 5: Lower Sleeves + distinct Hands at cuff (y = -0.25..-0.34)
    addClothedTube(f, 3, 10 * m, 13 * m, 0.0, -0.26, (t) => ({ rx: 0.048 + t * 0.008, rz: 0.050 + t * 0.008 }), 0, 2.30, 9);
    addClothedTube(f, 5, 10 * m, 13 * m, 0.0, -0.26, (t) => ({ rx: 0.048 + t * 0.008, rz: 0.050 + t * 0.008 }), 0, 2.30, 9);
    for (const hPart of [3, 5]) {
      const handN = Math.floor(22 * m * scale);
      for (let i = 0; i < handN; i++) {
        const a = rand() * Math.PI * 2;
        addPt(f, hPart, Math.cos(a) * 0.032, -0.27 - rand() * 0.08, Math.sin(a) * 0.042, Math.cos(a), -0.3, Math.sin(a), 2, 2.15, false);
      }
    }

    // 6 & 8: Full Straight-Leg Tailored Trousers — Upper Leg (NO pinched mannequin look!)
    addClothedTube(f, 6, 14 * m, 16 * m, 0.0, -0.45, (t) => ({ rx: 0.080 + t * 0.022, rz: 0.084 + t * 0.022 }), 0, 2.55, 7);
    addClothedTube(f, 8, 14 * m, 16 * m, 0.0, -0.45, (t) => ({ rx: 0.080 + t * 0.022, rz: 0.084 + t * 0.022 }), 0, 2.55, 7);

    // 7 & 9: Lower Trouser Leg (full straight drape down to cuff r = 0.068m — ZERO pinched ankles!)
    addClothedTube(f, 7, 14 * m, 16 * m, 0.0, -0.40, (t) => ({ rx: 0.068 + t * 0.012, rz: 0.072 + t * 0.012 }), 0, 2.50, 7);
    addClothedTube(f, 9, 14 * m, 16 * m, 0.0, -0.40, (t) => ({ rx: 0.068 + t * 0.012, rz: 0.072 + t * 0.012 }), 0, 2.50, 7);

    // Solid Shoes (heel + toe box resting cleanly on the wet asphalt)
    for (const sPart of [7, 9]) {
      const shoeN = Math.floor(44 * m * scale);
      for (let i = 0; i < shoeN; i++) {
        const tz = rand();
        const tx = (rand() - 0.5) * 2;
        const sx = tx * (0.050 - tz * 0.008);
        const sy = -0.46 + rand() * 0.065 * (1 - tz * 0.35);
        const sz = -0.05 + tz * 0.24;
        addPt(f, sPart, sx, sy, sz, tx * 0.6, 0.7, tz > 0.7 ? 0.8 : 0.0, 2, 2.35, i % 5 === 0);
      }
    }
  }

  return {
    solidVertices: new Float32Array(solid),
    solidCount: solid.length / 11,
    reflVertices: new Float32Array(refl),
    reflCount: refl.length / 11,
  };
}

// ============================================================================
// GLSL Shaders
// ============================================================================
const STREET_VS = `
precision highp float;
attribute vec3 aPos;
attribute vec3 aColor;
attribute float aSize;
attribute float aAlpha;
attribute float aKind;

uniform mat4 uViewProj;
uniform float uTime;
uniform float uDpr;
uniform float uHeight;

varying vec3 vColor;
varying float vAlpha;
varying float vKind;

void main() {
  vec3 pos = aPos;
  if (aKind > 1.5) pos.x += sin(uTime * 1.5 + aPos.z * 0.95 + aPos.y * 2.0) * 0.036;
  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  float dist = max(1.2, clip.w);
  float fog = exp(-pow(dist * 0.0112, 1.60));
  float shimmer = aKind > 0.5 && aKind < 1.5 ? (0.95 + 0.05 * sin(uTime * 2.0 + aPos.z * 0.7 + aPos.x * 1.2)) : 1.0;
  vColor = aColor * shimmer;
  vAlpha = aAlpha * fog;
  vKind = aKind;
  float pSize = aSize * (uHeight / 900.0) * uDpr * (21.0 / dist);
  gl_PointSize = clamp(pSize, 1.35 * uDpr, (aKind > 0.5 ? 15.5 : 8.5) * uDpr);
}
`;

const POINT_FS = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
varying float vKind;
void main() {
  vec2 uv = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(uv, uv);
  if (r2 > 1.0) discard;
  float core = exp(-r2 * (vKind > 0.5 ? 2.0 : 2.55));
  float alpha = core * vAlpha;
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(vColor * (1.06 + core * 0.20), alpha);
}
`;

// Depth-tested, backface-culled, directional-lit clothed human shader!
const FIGURE_VS = `
precision highp float;
attribute float aFigId;
attribute float aPartId;
attribute vec3 aLocalPos;
attribute vec3 aNormal;
attribute float aMatId;
attribute float aSize;
attribute float aIsRefl;

uniform mat4 uViewProj;
uniform vec3 uCamEye;
uniform vec4 uFigState[5];
uniform float uFigHeight[5];
uniform float uFigTrack[5];
uniform float uDpr;
uniform float uHeight;

varying vec3 vColor;
varying float vAlpha;
varying float vSolid;

vec3 rotX(vec3 v, float a) { float c = cos(a); float s = sin(a); return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }
vec3 rotY(vec3 v, float a) { float c = cos(a); float s = sin(a); return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }
vec3 rotZ(vec3 v, float a) { float c = cos(a); float s = sin(a); return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z); }

void main() {
  int idx = int(aFigId + 0.5);
  vec4 st = uFigState[0];
  float hScale = uFigHeight[0];
  float track = uFigTrack[0];
  for (int i = 1; i < 5; i++) {
    if (i == idx) { st = uFigState[i]; hScale = uFigHeight[i]; track = uFigTrack[i]; }
  }

  float phase = st.w;
  float bob = abs(sin(phase)) * 0.044;
  float swayX = cos(phase) * 0.038;
  float torsoTwist = -sin(phase) * 0.10;
  float pelvisRoll = sin(phase) * 0.042;
  float armSwing = sin(phase) * 0.46;
  float legSwing = -sin(phase) * 0.52;

  vec3 lp = aLocalPos;
  vec3 ln = aNormal;
  int part = int(aPartId + 0.5);

  if (part == 0) {
    lp.y += bob * 0.85;
    lp.x += swayX * 0.65;
    lp.z += 0.03;
  } else if (part == 1) {
    // Coat hem dynamic sway on lower coat points
    float hemFactor = smoothstep(1.05, 0.65, lp.y);
    lp.z -= sin(phase) * 0.045 * hemFactor;
    lp.x += cos(phase) * 0.025 * hemFactor;
    vec3 centered = lp - vec3(0.0, 1.08, 0.0);
    float tw = torsoTwist * smoothstep(0.85, 1.42, lp.y);
    centered = rotY(centered, tw);
    centered = rotZ(centered, pelvisRoll * 0.45);
    ln = rotY(rotZ(ln, pelvisRoll * 0.45), tw);
    lp = centered + vec3(swayX, 1.08 + bob, 0.035);
  } else if (part == 2) {
    lp = vec3(-0.225 + swayX, 1.375 + bob, 0.02 + sin(torsoTwist) * 0.10) + rotX(lp, -armSwing);
    ln = rotX(ln, -armSwing);
  } else if (part == 3) {
    vec3 sh = vec3(-0.225 + swayX, 1.375 + bob, 0.02 + sin(torsoTwist) * 0.10);
    vec3 el = sh + rotX(vec3(0.0, -0.30, 0.0), -armSwing);
    float ang = -armSwing - 0.28 - max(0.0, sin(phase)) * 0.38;
    lp = el + rotX(lp, ang);
    ln = rotX(ln, ang);
  } else if (part == 4) {
    lp = vec3(0.225 + swayX, 1.375 + bob, 0.02 - sin(torsoTwist) * 0.10) + rotX(lp, armSwing);
    ln = rotX(ln, armSwing);
  } else if (part == 5) {
    vec3 sh = vec3(0.225 + swayX, 1.375 + bob, 0.02 - sin(torsoTwist) * 0.10);
    vec3 el = sh + rotX(vec3(0.0, -0.30, 0.0), armSwing);
    float ang = armSwing - 0.28 - max(0.0, -sin(phase)) * 0.38;
    lp = el + rotX(lp, ang);
    ln = rotX(ln, ang);
  } else if (part == 6) {
    lp = vec3(-0.100 + swayX * 0.75, 0.90 + bob + pelvisRoll * 0.10, 0.0) + rotX(lp, legSwing);
    ln = rotX(ln, legSwing);
  } else if (part == 7) {
    vec3 hip = vec3(-0.100 + swayX * 0.75, 0.90 + bob + pelvisRoll * 0.10, 0.0);
    vec3 knee = hip + rotX(vec3(0.0, -0.45, 0.0), legSwing);
    float ang = legSwing + max(0.0, cos(phase)) * 0.62 + 0.05;
    lp = knee + rotX(lp, ang);
    ln = rotX(ln, ang);
  } else if (part == 8) {
    lp = vec3(0.100 + swayX * 0.75, 0.90 + bob - pelvisRoll * 0.10, 0.0) + rotX(lp, -legSwing);
    ln = rotX(ln, -legSwing);
  } else if (part == 9) {
    vec3 hip = vec3(0.100 + swayX * 0.75, 0.90 + bob - pelvisRoll * 0.10, 0.0);
    vec3 knee = hip + rotX(vec3(0.0, -0.45, 0.0), -legSwing);
    float ang = -legSwing + max(0.0, -cos(phase)) * 0.62 + 0.05;
    lp = knee + rotX(lp, ang);
    ln = rotX(ln, ang);
  }

  lp *= hScale;
  if (aIsRefl > 0.5) lp.y = -lp.y * 0.72 - 0.04;

  float ch = cos(st.z);
  float shh = sin(st.z);
  vec3 worldPos = vec3(st.x + lp.x * ch + lp.z * shh, lp.y, st.y + lp.x * shh - lp.z * ch);
  vec3 worldNorm = normalize(vec3(ln.x * ch + ln.z * shh, ln.y, ln.x * shh - ln.z * ch));

  vec3 toCam = normalize(uCamEye - worldPos);
  float viewDot = dot(worldNorm, toCam);

  // Backface culling for solid figures: far side never shows through!
  if (aIsRefl < 0.5 && viewDot < -0.12) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    vColor = vec3(0.0);
    vSolid = 1.0;
    return;
  }

  vec4 clip = uViewProj * vec4(worldPos, 1.0);
  gl_Position = clip;

  float dist = max(1.2, clip.w);
  float fog = exp(-pow(dist * 0.0112, 1.60));

  // Directional key streetlamp + cool rim lighting for sculpted clothed form
  vec3 keyDir = normalize(vec3(0.45, 0.72, 0.52));
  float keyDiff = max(0.0, dot(worldNorm, keyDir));
  float rim = pow(1.0 - max(0.0, viewDot), 2.1);
  float lit = 0.34 + keyDiff * 0.62 + rim * 0.38;

  // Material palette:
  // matId 0: coat & trousers (cool slate untracked -> luminous cobalt/ice when tracked)
  // matId 1: contrasting warm amber-ochre crossbody shoulder bag & strap (#F2B964 / #FFE0A8)!
  // matId 2: hair, collar, shoes (deeper rich tone with subtle rim catch)
  vec3 matColor;
  if (aMatId > 0.5 && aMatId < 1.5) {
    // Contrasting warm bag stays unmistakably amber-ochre even when coat is cobalt!
    vec3 bagDim = vec3(0.76, 0.56, 0.30);
    vec3 bagBright = vec3(0.98, 0.76, 0.42);
    matColor = mix(bagDim, bagBright, 0.35 + 0.65 * track) * (0.48 + keyDiff * 0.58 + rim * 0.28);
  } else if (aMatId > 1.5) {
    vec3 accBase = vec3(0.28, 0.35, 0.48);
    vec3 accTrack = vec3(0.20, 0.36, 0.88);
    matColor = mix(accBase, accTrack, track) * (0.38 + keyDiff * 0.50 + rim * 0.48);
  } else {
    vec3 coatBase = mix(vec3(0.32, 0.40, 0.54), vec3(0.72, 0.80, 0.90), clamp(lit - 0.15, 0.0, 1.0));
    vec3 coatTrack = mix(vec3(0.14, 0.30, 0.96), vec3(0.68, 0.88, 1.0), smoothstep(0.55, 1.15, lit));
    matColor = mix(coatBase, coatTrack, track);
  }

  vColor = matColor;
  vAlpha = (aIsRefl > 0.5 ? (0.20 + 0.18 * track) : 0.94) * fog;
  vSolid = aIsRefl > 0.5 ? 0.0 : 1.0;

  float pSize = aSize * (uHeight / 900.0) * uDpr * (14.2 / dist);
  gl_PointSize = clamp(pSize, 1.65 * uDpr, 5.4 * uDpr);
}
`;

const FIGURE_FS = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
varying float vSolid;
void main() {
  vec2 uv = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(uv, uv);
  if (r2 > 0.92) discard;
  if (vSolid > 0.5) {
    // Crisp solid surface disc for depth-tested clothed form
    float edge = smoothstep(0.92, 0.52, r2);
    gl_FragColor = vec4(vColor, vAlpha * edge);
  } else {
    // Soft luminous reflection on wet asphalt
    float core = exp(-r2 * 2.4);
    gl_FragColor = vec4(vColor, vAlpha * core);
  }
}
`;

const TRAIL_VS = `
precision highp float;
attribute vec3 aPos;
attribute float aAlpha;
attribute float aSize;
uniform mat4 uViewProj;
uniform float uDpr;
uniform float uHeight;
varying vec3 vColor;
varying float vAlpha;
varying float vKind;
void main() {
  vec4 clip = uViewProj * vec4(aPos, 1.0);
  gl_Position = clip;
  float dist = max(1.2, clip.w);
  float fog = exp(-pow(dist * 0.0112, 1.60));
  vColor = mix(vec3(0.18, 0.32, 1.0), vec3(0.68, 0.88, 1.0), pow(aAlpha, 1.25));
  vAlpha = aAlpha * 0.82 * fog;
  vKind = 1.0;
  float pSize = aSize * (uHeight / 900.0) * uDpr * (19.0 / dist);
  gl_PointSize = clamp(pSize, 1.6 * uDpr, 9.0 * uDpr);
}
`;

// ============================================================================
// Deterministic Simulation Paths (closer pedestrians so Watch view reads clearly!)
// ============================================================================
function sampleFigureAt(id: number, t: number) {
  if (id === 0) {
    // Track 01 (Hero with warm shoulder bag):
    // Enters right sidewalk, passes behind bus shelter (z=-13.8..-10.8 around t=7.2..9.8),
    // emerges onto road (t=10.6), enters foreground crosswalk zone (z=-7.1, x=+0.45 at t=15.4)!
    const z = -21.5 + t * 0.935;
    const crossT = smoothstep(9.2, 18.5, t);
    const x = 3.75 - crossT * 5.20 + Math.sin(t * 0.45) * 0.12;
    const dt = 0.05;
    const z2 = -21.5 + (t + dt) * 0.935;
    const crossT2 = smoothstep(9.2, 18.5, t + dt);
    const x2 = 3.75 - crossT2 * 5.20 + Math.sin((t + dt) * 0.45) * 0.12;
    return { x, z, heading: Math.atan2(x2 - x, -(z2 - z)), phase: t * 4.5 + 0.7, height: 1.03, label: "01" };
  }
  if (id === 1) {
    const z = -8.6 - ((t * 0.85) % 20);
    const x = -1.55 + Math.sin(t * 0.25) * 0.20;
    return { x, z, heading: 0.06, phase: t * 4.2 + 2.1, height: 0.96, label: "02" };
  }
  if (id === 2) {
    const z = -26.0 + ((t * 0.78) % 18);
    const x = 2.45;
    return { x, z, heading: Math.PI, phase: t * 3.9 + 4.0, height: 1.04, label: "03" };
  }
  if (id === 3) {
    const z = -21.0 + ((t * 0.72) % 16);
    const x = -4.55;
    return { x, z, heading: Math.PI + 0.04, phase: t * 4.0 + 1.2, height: 0.98, label: "04" };
  }
  const z = -12.8 - ((t * 0.76) % 20);
  const x = 1.35 - Math.sin(t * 0.2) * 0.22;
  return { x, z, heading: -0.06, phase: t * 4.1 + 3.4, height: 0.97, label: "05" };
}

function getBeatForTime(t: number) {
  for (let i = BEATS.length - 1; i >= 0; i--) {
    if (t >= BEATS[i].range[0]) return i;
  }
  return 0;
}

// ============================================================================
// Main Showcase Scene Factory
// ============================================================================
export function createVisionGuardScene(canvas: HTMLCanvasElement, options: VisionGuardSceneOptions = {}): VisionGuardSceneHandle {
  const {
    onFrameUpdate = null,
    onFallback = null,
    initialReducedMotion = false,
    stageFraming = false,
  } = options;

  const primaryAttrs: WebGLContextAttributes = {
    alpha: false,
    antialias: true,
    powerPreference: "default",
    failIfMajorPerformanceCaveat: false,
  };
  const fallbackAttrs: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: false,
  };
  const rawGl = (
    canvas.getContext("webgl2", primaryAttrs) ||
    canvas.getContext("webgl", primaryAttrs) ||
    canvas.getContext("webgl2", fallbackAttrs) ||
    canvas.getContext("webgl", fallbackAttrs)
  ) as WebGLRenderingContext | null;

  if (!rawGl) {
    if (onFallback) onFallback();
    return {
      destroy() {},
      setBeat() {},
      setTime() {},
      setPlaying() {},
      setPointer() {},
      triggerTap() {},
      setReducedMotion() {},
      setVisible() {},
      getDebugState() { return { webgl: false, renderer: "none", simTime: 0, beatIdx: 0, playing: false, activeTrackId: 0, streetPoints: 0, figureSolidPoints: 0, projected: [] }; },
    };
  }

  const gl: WebGLRenderingContext = rawGl;
  const dbgExt = gl.getExtension("WEBGL_debug_renderer_info");
  const glRenderer = String(dbgExt ? gl.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || "WebGL");
  let isMobile = (canvas.clientWidth || window.innerWidth) < 768;
  let reducedMotion = !!initialReducedMotion;

  const streetProg = createProgram(gl, STREET_VS, POINT_FS);
  const figureProg = createProgram(gl, FIGURE_VS, FIGURE_FS);
  const trailProg = createProgram(gl, TRAIL_VS, POINT_FS);

  let streetGeo = buildStreetGeometry(isMobile);
  let figGeo = buildFiguresGeometry(isMobile);
  const zoneGeo = buildZoneGeometry();

  const streetBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, streetBuf);
  gl.bufferData(gl.ARRAY_BUFFER, streetGeo.vertices, gl.STATIC_DRAW);

  const figSolidBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, figSolidBuf);
  gl.bufferData(gl.ARRAY_BUFFER, figGeo.solidVertices, gl.STATIC_DRAW);

  const figReflBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, figReflBuf);
  gl.bufferData(gl.ARRAY_BUFFER, figGeo.reflVertices, gl.STATIC_DRAW);

  const zoneBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, zoneBuf);
  gl.bufferData(gl.ARRAY_BUFFER, zoneGeo.vertices, gl.STATIC_DRAW);

  const TRAIL_SAMPLES = 72;
  const TRAIL_STRANDS = 3;
  const trailData = new Float32Array(TRAIL_SAMPLES * TRAIL_STRANDS * 5);
  const trailBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, trailBuf);
  gl.bufferData(gl.ARRAY_BUFFER, trailData, gl.DYNAMIC_DRAW);

  let simTime = BEATS[0].time;
  let currentBeatIdx = 0;
  let playing = !reducedMotion;
  let manualTrackId = 0;
  let width = 1;
  let height = 1;
  let dpr = 1;
  let lastTs = 0;
  let rafId = 0;
  let running = true;
  let isVisible = true;

  let pointerNdcX = 0;
  let pointerNdcY = 0;
  let pointerActive = false;
  let smoothCamX = 0;
  let smoothCamY = 0;

  let camEye = [0.0, 2.05, -1.6];
  let camTarget = [0.2, 1.35, -18.0];
  let camInit = false;

  const trackWeights = new Float32Array(NUM_FIGURES);
  const figStateArr = new Float32Array(NUM_FIGURES * 4);
  const figHeightArr = new Float32Array(NUM_FIGURES);
  let lastProjected: VisionGuardProjectedBox[] = [];
  let lastCarBoxes: VisionGuardCarBox[] = [];

  const uStreet = {
    vp: gl.getUniformLocation(streetProg, "uViewProj"),
    time: gl.getUniformLocation(streetProg, "uTime"),
    dpr: gl.getUniformLocation(streetProg, "uDpr"),
    height: gl.getUniformLocation(streetProg, "uHeight"),
  };
  const uFig = {
    vp: gl.getUniformLocation(figureProg, "uViewProj"),
    camEye: gl.getUniformLocation(figureProg, "uCamEye"),
    state: gl.getUniformLocation(figureProg, "uFigState"),
    heightScale: gl.getUniformLocation(figureProg, "uFigHeight"),
    track: gl.getUniformLocation(figureProg, "uFigTrack"),
    dpr: gl.getUniformLocation(figureProg, "uDpr"),
    height: gl.getUniformLocation(figureProg, "uHeight"),
  };
  const uTrail = {
    vp: gl.getUniformLocation(trailProg, "uViewProj"),
    dpr: gl.getUniformLocation(trailProg, "uDpr"),
    height: gl.getUniformLocation(trailProg, "uHeight"),
  };

  const aStreet = {
    pos: gl.getAttribLocation(streetProg, "aPos"),
    color: gl.getAttribLocation(streetProg, "aColor"),
    size: gl.getAttribLocation(streetProg, "aSize"),
    alpha: gl.getAttribLocation(streetProg, "aAlpha"),
    kind: gl.getAttribLocation(streetProg, "aKind"),
  };
  const aFig = {
    figId: gl.getAttribLocation(figureProg, "aFigId"),
    partId: gl.getAttribLocation(figureProg, "aPartId"),
    localPos: gl.getAttribLocation(figureProg, "aLocalPos"),
    normal: gl.getAttribLocation(figureProg, "aNormal"),
    matId: gl.getAttribLocation(figureProg, "aMatId"),
    size: gl.getAttribLocation(figureProg, "aSize"),
    isRefl: gl.getAttribLocation(figureProg, "aIsRefl"),
  };
  const aTrail = {
    pos: gl.getAttribLocation(trailProg, "aPos"),
    alpha: gl.getAttribLocation(trailProg, "aAlpha"),
    size: gl.getAttribLocation(trailProg, "aSize"),
  };

  function bindFigAttribs(buf: WebGLBuffer | null) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const fStride = 11 * 4;
    gl.enableVertexAttribArray(aFig.figId);
    gl.vertexAttribPointer(aFig.figId, 1, gl.FLOAT, false, fStride, 0);
    gl.enableVertexAttribArray(aFig.partId);
    gl.vertexAttribPointer(aFig.partId, 1, gl.FLOAT, false, fStride, 4);
    gl.enableVertexAttribArray(aFig.localPos);
    gl.vertexAttribPointer(aFig.localPos, 3, gl.FLOAT, false, fStride, 8);
    gl.enableVertexAttribArray(aFig.normal);
    gl.vertexAttribPointer(aFig.normal, 3, gl.FLOAT, false, fStride, 20);
    gl.enableVertexAttribArray(aFig.matId);
    gl.vertexAttribPointer(aFig.matId, 1, gl.FLOAT, false, fStride, 32);
    gl.enableVertexAttribArray(aFig.size);
    gl.vertexAttribPointer(aFig.size, 1, gl.FLOAT, false, fStride, 36);
    gl.enableVertexAttribArray(aFig.isRefl);
    gl.vertexAttribPointer(aFig.isRefl, 1, gl.FLOAT, false, fStride, 40);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const nextW = Math.max(1, Math.round(rect.width || window.innerWidth));
    const nextH = Math.max(1, Math.round(rect.height || 540));
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

    const nextMobile = nextW < 768;
    if (nextMobile !== isMobile) {
      isMobile = nextMobile;
      streetGeo = buildStreetGeometry(isMobile);
      figGeo = buildFiguresGeometry(isMobile);
      gl.bindBuffer(gl.ARRAY_BUFFER, streetBuf);
      gl.bufferData(gl.ARRAY_BUFFER, streetGeo.vertices, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, figSolidBuf);
      gl.bufferData(gl.ARRAY_BUFFER, figGeo.solidVertices, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, figReflBuf);
      gl.bufferData(gl.ARRAY_BUFFER, figGeo.reflVertices, gl.STATIC_DRAW);
    }

    width = nextW;
    height = nextH;
    dpr = nextDpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function setBeat(idx: number, pauseAtKey = true) {
    currentBeatIdx = clamp(idx, 0, BEATS.length - 1);
    simTime = BEATS[currentBeatIdx].time;
    if (currentBeatIdx >= 3) manualTrackId = 0;
    if (pauseAtKey || reducedMotion) playing = false;
    renderFrame(0, true);
  }

  function setTime(t: number) {
    simTime = clamp(t, 0, SIM_DURATION);
    currentBeatIdx = getBeatForTime(simTime);
    if (currentBeatIdx >= 3) manualTrackId = 0;
    renderFrame(0, true);
  }

  function setPlaying(val: boolean) {
    playing = reducedMotion ? false : !!val;
    lastTs = performance.now();
    renderFrame(0, false);
  }

  function pickFigureAt(clientX: number, clientY: number, maxDistPx: number) {
    // Allow hover/tap transfer in Detect (1) and Track (2) without fighting Evidence/Ask/Refuse
    if (currentBeatIdx !== 1 && currentBeatIdx !== 2) return;
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    let bestId = -1;
    let bestDist = maxDistPx;
    for (const p of lastProjected) {
      if (!p.visible) continue;
      const d = Math.hypot(px - p.cx, py - p.cy);
      if (d < bestDist) { bestDist = d; bestId = p.id; }
    }
    if (bestId !== -1 && bestId !== manualTrackId) {
      manualTrackId = bestId;
      if (reducedMotion || !playing) renderFrame(0, false);
    }
  }

  function setPointer(clientX: number, clientY: number, isTouch = false) {
    const rect = canvas.getBoundingClientRect();
    pointerNdcX = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointerNdcY = 1 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2;
    pointerActive = true;
    if (!isTouch) pickFigureAt(clientX, clientY, isMobile ? 65 : 95);
  }

  function triggerTap(clientX: number, clientY: number) {
    pickFigureAt(clientX, clientY, 110);
  }

  function setReducedMotion(val: boolean) {
    reducedMotion = !!val;
    if (reducedMotion) {
      playing = false;
      renderFrame(0, true);
    }
  }

  function renderFrame(dt: number, snapCamera = false) {
    if (!reducedMotion && playing && dt > 0) {
      simTime += dt;
      if (simTime >= SIM_DURATION) simTime -= SIM_DURATION;
      currentBeatIdx = getBeatForTime(simTime);
      if (currentBeatIdx >= 3) manualTrackId = 0;
    }

    const beat = BEATS[currentBeatIdx];
    const samples: ReturnType<typeof sampleFigureAt>[] = [];
    for (let i = 0; i < NUM_FIGURES; i++) {
      const s = sampleFigureAt(i, simTime);
      samples.push(s);
      figStateArr[i * 4 + 0] = s.x;
      figStateArr[i * 4 + 1] = s.z;
      figStateArr[i * 4 + 2] = s.heading;
      figStateArr[i * 4 + 3] = s.phase;
      figHeightArr[i] = s.height;
    }

    // Active cobalt tracking weight per beat:
    // 0 (Read): neutral street; 1 (Detect): subtle focus on hovered; 2 (Track) / 3 (Evidence) / 4 (Ask): strong cobalt on Track 01; 5 (Refuse): ZERO highlights!
    const activeTrackId = currentBeatIdx === 0 || currentBeatIdx === 5 ? -1 : currentBeatIdx >= 3 ? 0 : manualTrackId;
    for (let i = 0; i < NUM_FIGURES; i++) {
      let targetW = 0;
      if (currentBeatIdx === 1) targetW = i === activeTrackId ? 0.55 : 0.0;
      else if (currentBeatIdx >= 2 && currentBeatIdx <= 4) targetW = i === activeTrackId ? 1.0 : 0.0;
      trackWeights[i] = reducedMotion || snapCamera ? targetW : trackWeights[i] + (targetW - trackWeights[i]) * Math.min(1, dt * 7.5);
    }

    // Camera choreography per beat (closer Watch/Detect framing, ~48-55% hero height in Track & Ask!)
    const hero = samples[0];
    let desiredEye: number[], desiredTarget: number[];
    if (currentBeatIdx === 0) {
      // Read: crisp establishing street view
      desiredEye = [0.0, 2.05, -2.0];
      desiredTarget = [0.1, 1.38, -22.0];
    } else if (currentBeatIdx === 1) {
      // Detect: closer framing so people & parked cars are large and unmistakable!
      desiredEye = [0.1, 1.92, -3.2];
      desiredTarget = [0.0, 1.28, -19.0];
    } else if (currentBeatIdx === 2) {
      // Track: close follow as Track 01 emerges past bus shelter (~48% height)
      desiredEye = [hero.x - 1.35, 1.60, hero.z + 4.7];
      desiredTarget = [hero.x + 0.08, 1.04, hero.z - 2.4];
    } else if (currentBeatIdx === 3) {
      // Evidence: elevated 3/4 view clearly showing the lit crosswalk zone & Track 01 approaching it
      desiredEye = [-1.45, 2.55, -2.4];
      desiredTarget = [0.45, 0.85, -10.5];
    } else if (currentBeatIdx === 4) {
      // Ask & Match: hero close-up right on the lit crosswalk (~54% height), angled slightly to show warm shoulder bag clearly!
      desiredEye = [hero.x + 1.05, 1.56, hero.z + 4.15];
      desiredTarget = [hero.x - 0.05, 1.00, hero.z - 2.0];
    } else {
      // Refuse: calm detached street view, zero highlights
      desiredEye = [0.25, 2.25, -4.0];
      desiredTarget = [0.0, 1.40, -28.0];
    }

    if (stageFraming) {
      // Pull back less and aim lower so the tracked person fills more of the small stage.
      if (currentBeatIdx === 0) {
        desiredEye = [0.0, 1.95, -6.0];
        desiredTarget = [0.1, 1.2, -22.0];
      } else if (currentBeatIdx === 1) {
        desiredEye = [0.1, 1.85, -7.0];
        desiredTarget = [0.0, 1.15, -19.0];
      } else if (currentBeatIdx === 2) {
        desiredEye = [hero.x - 1.05, 1.5, hero.z + 3.7];
        desiredTarget = [hero.x + 0.05, 0.98, hero.z - 2.4];
      } else if (currentBeatIdx === 3) {
        desiredEye = [-1.2, 2.3, -4.2];
        desiredTarget = [hero.x * 0.6, 0.9, hero.z - 4.0];
      } else if (currentBeatIdx === 4) {
        desiredEye = [hero.x + 0.85, 1.48, hero.z + 3.35];
        desiredTarget = [hero.x - 0.05, 0.96, hero.z - 2.0];
      } else {
        desiredEye = [0.25, 2.1, -7.5];
        desiredTarget = [0.0, 1.25, -28.0];
      }
    }

    const pTargetX = pointerActive && !reducedMotion ? pointerNdcX * 0.36 : 0;
    const pTargetY = pointerActive && !reducedMotion ? pointerNdcY * 0.14 : 0;
    const pLerp = reducedMotion ? 1 : Math.min(1, dt * 3.5);
    smoothCamX += (pTargetX - smoothCamX) * pLerp;
    smoothCamY += (pTargetY - smoothCamY) * pLerp;

    const driftX = reducedMotion ? 0 : Math.sin(simTime * 0.32) * 0.12;
    const driftY = reducedMotion ? 0 : Math.cos(simTime * 0.25) * 0.04;

    if (!camInit || snapCamera || reducedMotion) {
      camEye = [desiredEye[0], desiredEye[1], desiredEye[2]];
      camTarget = [desiredTarget[0], desiredTarget[1], desiredTarget[2]];
      camInit = true;
    } else {
      const ck = Math.min(1, dt * 3.8);
      for (let k = 0; k < 3; k++) {
        camEye[k] += (desiredEye[k] - camEye[k]) * ck;
        camTarget[k] += (desiredTarget[k] - camTarget[k]) * ck;
      }
    }

    const eye = [camEye[0] + smoothCamX + driftX, camEye[1] + smoothCamY + driftY, camEye[2]];
    const target = [camTarget[0] + smoothCamX * 0.22, camTarget[1] + smoothCamY * 0.12, camTarget[2]];
    const aspect = width / Math.max(1, height);
    const fovY = isMobile ? (50 * Math.PI) / 180 : (40 * Math.PI) / 180;
    const vp = mulMat4(
      createMat4Perspective(fovY, aspect, 0.2, 130.0, 0, isMobile ? 0.04 : 0.0),
      createMat4LookAt(eye, target, [0, 1, 0])
    );

    gl.clearColor(0.0235, 0.0353, 0.0627, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // PASS 1: Additive Street, Wet Reflections, Ground Trail & Crosswalk Zone
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    // 1a. Street
    gl.useProgram(streetProg);
    gl.uniformMatrix4fv(uStreet.vp, false, vp);
    gl.uniform1f(uStreet.time, simTime);
    gl.uniform1f(uStreet.dpr, dpr);
    gl.uniform1f(uStreet.height, height);
    gl.bindBuffer(gl.ARRAY_BUFFER, streetBuf);
    const sStride = 9 * 4;
    gl.enableVertexAttribArray(aStreet.pos);
    gl.vertexAttribPointer(aStreet.pos, 3, gl.FLOAT, false, sStride, 0);
    gl.enableVertexAttribArray(aStreet.color);
    gl.vertexAttribPointer(aStreet.color, 3, gl.FLOAT, false, sStride, 12);
    gl.enableVertexAttribArray(aStreet.size);
    gl.vertexAttribPointer(aStreet.size, 1, gl.FLOAT, false, sStride, 24);
    gl.enableVertexAttribArray(aStreet.alpha);
    gl.vertexAttribPointer(aStreet.alpha, 1, gl.FLOAT, false, sStride, 28);
    gl.enableVertexAttribArray(aStreet.kind);
    gl.vertexAttribPointer(aStreet.kind, 1, gl.FLOAT, false, sStride, 32);
    gl.drawArrays(gl.POINTS, 0, streetGeo.count);

    // 1b. Crosswalk Zone Outline (Beat 3 Evidence & Beat 4 Ask only!)
    if (currentBeatIdx === 3 || currentBeatIdx === 4) {
      gl.useProgram(trailProg);
      gl.uniformMatrix4fv(uTrail.vp, false, vp);
      gl.uniform1f(uTrail.dpr, dpr);
      gl.uniform1f(uTrail.height, height);
      gl.bindBuffer(gl.ARRAY_BUFFER, zoneBuf);
      const tStride = 5 * 4;
      gl.enableVertexAttribArray(aTrail.pos);
      gl.vertexAttribPointer(aTrail.pos, 3, gl.FLOAT, false, tStride, 0);
      gl.enableVertexAttribArray(aTrail.alpha);
      gl.vertexAttribPointer(aTrail.alpha, 1, gl.FLOAT, false, tStride, 12);
      gl.enableVertexAttribArray(aTrail.size);
      gl.vertexAttribPointer(aTrail.size, 1, gl.FLOAT, false, tStride, 16);
      gl.drawArrays(gl.POINTS, 0, zoneGeo.count);
    }

    // 1c. Ground Trail (Track, Evidence, Ask beats only)
    let trailCount = 0;
    if (activeTrackId !== -1 && trackWeights[activeTrackId] > 0.04 && currentBeatIdx >= 2 && currentBeatIdx <= 4) {
      const tw = trackWeights[activeTrackId];
      for (let j = 0; j < TRAIL_SAMPLES; j++) {
        const frac = j / (TRAIL_SAMPLES - 1);
        const pt = sampleFigureAt(activeTrackId, Math.max(0, simTime - (1 - frac) * 7.2));
        const aBase = Math.pow(frac, 1.35) * tw;
        const stepOsc = Math.sin(pt.phase) * 0.065;
        for (let s = 0; s < TRAIL_STRANDS; s++) {
          const off = trailCount * 5;
          trailData[off + 0] = pt.x + stepOsc + (s - 1) * (0.11 + (1 - frac) * 0.09);
          trailData[off + 1] = 0.04;
          trailData[off + 2] = pt.z;
          trailData[off + 3] = aBase * (s === 1 ? 1.0 : 0.46);
          trailData[off + 4] = (s === 1 ? 3.2 : 2.1) + frac * 1.6;
          trailCount++;
        }
      }
    }
    if (trailCount > 0) {
      gl.useProgram(trailProg);
      gl.uniformMatrix4fv(uTrail.vp, false, vp);
      gl.uniform1f(uTrail.dpr, dpr);
      gl.uniform1f(uTrail.height, height);
      gl.bindBuffer(gl.ARRAY_BUFFER, trailBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, trailData.subarray(0, trailCount * 5));
      const tStride = 5 * 4;
      gl.enableVertexAttribArray(aTrail.pos);
      gl.vertexAttribPointer(aTrail.pos, 3, gl.FLOAT, false, tStride, 0);
      gl.enableVertexAttribArray(aTrail.alpha);
      gl.vertexAttribPointer(aTrail.alpha, 1, gl.FLOAT, false, tStride, 12);
      gl.enableVertexAttribArray(aTrail.size);
      gl.vertexAttribPointer(aTrail.size, 1, gl.FLOAT, false, tStride, 16);
      gl.drawArrays(gl.POINTS, 0, trailCount);
    }

    // 1d. Soft Additive Wet-Road Reflections of Figures
    gl.useProgram(figureProg);
    gl.uniformMatrix4fv(uFig.vp, false, vp);
    gl.uniform3fv(uFig.camEye, eye);
    gl.uniform4fv(uFig.state, figStateArr);
    gl.uniform1fv(uFig.heightScale, figHeightArr);
    gl.uniform1fv(uFig.track, trackWeights);
    gl.uniform1f(uFig.dpr, dpr);
    gl.uniform1f(uFig.height, height);
    bindFigAttribs(figReflBuf);
    gl.drawArrays(gl.POINTS, 0, figGeo.reflCount);

    // PASS 2: Depth-Tested, Backface-Culled, Directional-Lit Solid Clothed Figures (NO X-ray bleed-through!)
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthFunc(gl.LEQUAL);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    bindFigAttribs(figSolidBuf);
    gl.drawArrays(gl.POINTS, 0, figGeo.solidCount);

    // Project figures & parked cars to 2D
    lastProjected = [];
    for (let i = 0; i < NUM_FIGURES; i++) {
      const f = samples[i];
      const top = projectPoint(vp, f.x, 1.82 * f.height, f.z, width, height);
      const bot = projectPoint(vp, f.x, -0.02, f.z, width, height);
      const left = projectPoint(vp, f.x - 0.36 * f.height, 0.92 * f.height, f.z, width, height);
      const right = projectPoint(vp, f.x + 0.36 * f.height, 0.92 * f.height, f.z, width, height);
      if (!top || !bot || !left || !right) continue;
      const bh = Math.max(36, Math.abs(bot.y - top.y));
      const bw = Math.max(26, Math.max(Math.abs(right.x - left.x), bh * 0.44));
      const cx = (top.x + bot.x) * 0.5;
      const cy = (top.y + bot.y) * 0.5;
      lastProjected.push({
        id: i,
        label: f.label,
        x: cx - bw * 0.5,
        y: top.y - bh * 0.03,
        w: bw,
        h: bh * 1.04,
        cx,
        cy,
        depth: top.depth,
        tracked: i === activeTrackId && trackWeights[i] > 0.2,
        visible: top.visible && cx > -30 && cx < width + 30 && cy > -30 && cy < height + 30,
      });
    }

    lastCarBoxes = [];
    if (currentBeatIdx === 1) {
      for (const car of PARKED_CARS) {
        const cTop = projectPoint(vp, car.x, car.h, car.z, width, height);
        const cBot = projectPoint(vp, car.x, 0.1, car.z, width, height);
        const cL = projectPoint(vp, car.x - car.w * 0.55, 0.7, car.z, width, height);
        const cR = projectPoint(vp, car.x + car.w * 0.55, 0.7, car.z, width, height);
        if (!cTop || !cBot || !cL || !cR) continue;
        const bw = Math.max(40, Math.abs(cR.x - cL.x));
        const bh = Math.max(28, Math.abs(cBot.y - cTop.y));
        const cx = (cL.x + cR.x) * 0.5;
        const cy = (cTop.y + cBot.y) * 0.5;
        if (cTop.visible && cx > 10 && cx < width - 10 && cy > 20 && cy < height - 20) {
          lastCarBoxes.push({ label: car.id, x: cx - bw * 0.5, y: cTop.y, w: bw, h: bh });
        }
      }
    }

    // Project crosswalk zone label in Evidence & Ask beats
    const zoneCenter = projectPoint(vp, -2.6, 0.12, -7.15, width, height);

    lastProjected.sort((a, b) => (a.id === activeTrackId ? 1 : b.id === activeTrackId ? -1 : b.depth - a.depth));
    if (onFrameUpdate) {
      onFrameUpdate({
        simTime,
        duration: SIM_DURATION,
        beatIdx: currentBeatIdx,
        beat,
        playing,
        activeTrackId,
        boxes: lastProjected,
        carBoxes: lastCarBoxes,
        zoneLabelPos: (currentBeatIdx === 3 || currentBeatIdx === 4) && zoneCenter && zoneCenter.visible ? zoneCenter : null,
        stageWidth: width,
        stageHeight: height,
      });
    }
  }

  function loop(ts: number) {
    if (!running) return;
    rafId = requestAnimationFrame(loop);
    if (document.hidden || !isVisible) { lastTs = ts; return; }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (!reducedMotion) renderFrame(dt, false);
  }

  const ro = new ResizeObserver(() => { resize(); if (reducedMotion || !playing) renderFrame(0, true); });
  ro.observe(canvas);
  const io = new IntersectionObserver((entries) => {
    isVisible = entries.some((e) => e.isIntersecting);
  }, { threshold: 0.01 });
  io.observe(canvas);
  const onVis = () => { if (!document.hidden) lastTs = performance.now(); };
  document.addEventListener("visibilitychange", onVis);

  resize();
  renderFrame(0, true);
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      running = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      gl.deleteBuffer(streetBuf);
      gl.deleteBuffer(figSolidBuf);
      gl.deleteBuffer(figReflBuf);
      gl.deleteBuffer(zoneBuf);
      gl.deleteBuffer(trailBuf);
      gl.deleteProgram(streetProg);
      gl.deleteProgram(figureProg);
      gl.deleteProgram(trailProg);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.width = 0;
      canvas.height = 0;
    },
    setBeat,
    setTime,
    setPlaying,
    setPointer,
    triggerTap,
    setReducedMotion,
    setVisible(v: boolean) {
      isVisible = Boolean(v);
      if (isVisible && running && !rafId) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    },
    getDebugState() {
      return {
        webgl: true,
        renderer: glRenderer,
        simTime,
        beatIdx: currentBeatIdx,
        playing,
        activeTrackId: currentBeatIdx === 0 || currentBeatIdx === 5 ? -1 : currentBeatIdx >= 3 ? 0 : manualTrackId,
        reducedMotion,
        isMobile,
        streetPoints: streetGeo.count,
        figureSolidPoints: figGeo.solidCount,
        projected: lastProjected,
      };
    },
  };
}
