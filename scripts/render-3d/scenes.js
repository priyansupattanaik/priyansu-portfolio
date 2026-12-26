import * as THREE from "three";
import { PALETTE, createVolumetricCone } from "./studio.js";

const TAU = Math.PI * 2;

export function buildCareerCopilot(studio) {
  const { scene, camera, materials } = studio;
  camera.position.set(0.2, 3.25, 8.6);
  camera.lookAt(0, 1.05, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Left: Frosted acrylic 3D resume slab + glowing horizontal scan beam + section bars
  const resumeGroup = new THREE.Group();
  resumeGroup.position.set(-2.9, 1.25, 0.2);
  resumeGroup.rotation.y = 0.28;
  root.add(resumeGroup);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.1, 0.08), materials.acrylic);
  resumeGroup.add(slab);

  const slabFrame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.17, 0.04), materials.aluminum);
  slabFrame.position.z = -0.04;
  resumeGroup.add(slabFrame);

  const barCount = 10;
  const resumeBars = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.0, 0.085, 0.03),
    new THREE.MeshStandardMaterial({ color: PALETTE.ice, emissive: PALETTE.cobalt, emissiveIntensity: 0.9, roughness: 0.3 }),
    barCount,
  );
  const barDummy = new THREE.Object3D();
  const barWidths = [0.68, 1.05, 0.85, 0.96, 0.62, 1.08, 0.78, 0.92, 0.72, 0.88];
  for (let i = 0; i < barCount; i += 1) {
    barDummy.position.set(-0.55 + barWidths[i] * 0.5, 0.72 - i * 0.16, 0.055);
    barDummy.scale.set(barWidths[i], 1, 1);
    barDummy.updateMatrix();
    resumeBars.setMatrixAt(i, barDummy.matrix);
    resumeBars.setColorAt(i, new THREE.Color(i % 3 === 0 ? PALETTE.mint : PALETTE.ice));
  }
  resumeGroup.add(resumeBars);

  const scanBeam = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.045, 0.12), materials.iceGlow);
  scanBeam.position.z = 0.06;
  resumeGroup.add(scanBeam);

  // Center: Machined concentric 3D ATS/Vector Scoring Core + 92%-arc ring + volumetric upward core light
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 1.28, 0);
  root.add(coreGroup);

  const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.22, 40), materials.chassis);
  basePedestal.position.y = -1.16;
  coreGroup.add(basePedestal);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.065, 20, 64), materials.aluminum);
  coreGroup.add(outerRing);

  const arc92 = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.055, 18, 64, TAU * 0.92),
    materials.iceGlow,
  );
  arc92.rotation.z = Math.PI * 0.5;
  coreGroup.add(arc92);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.04, 16, 48), materials.cobaltGlow);
  coreGroup.add(innerRing);

  const coreOcta = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), materials.mintGlow);
  coreGroup.add(coreOcta);

  const coreCone = createVolumetricCone({
    topRadius: 0.95,
    bottomRadius: 0.22,
    height: 2.5,
    color: PALETTE.cobalt,
    opacity: 0.24,
  });
  coreCone.position.y = 0.35;
  coreGroup.add(coreCone);

  // Right: Instanced 3D sculpted audio-waveform columns in Mint
  const waveGroup = new THREE.Group();
  waveGroup.position.set(2.9, 1.15, 0.2);
  waveGroup.rotation.y = -0.28;
  root.add(waveGroup);

  const waveBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.72), materials.chassis);
  waveBase.position.y = -0.82;
  waveGroup.add(waveBase);

  const waveCount = 15;
  const waveMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.075, 1, 0.18),
    new THREE.MeshStandardMaterial({ color: PALETTE.mint, emissive: PALETTE.mint, emissiveIntensity: 1.5, roughness: 0.22 }),
    waveCount,
  );
  waveGroup.add(waveMesh);

  // Circuit channels + instanced data packets Resume -> ATS Core -> Interview Stage
  const pathLeft = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.1, 1.1, 0.2),
    new THREE.Vector3(-1.3, 0.55, 0.45),
    new THREE.Vector3(-0.6, 1.1, 0.15),
  ]);
  const pathRight = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.6, 1.1, 0.15),
    new THREE.Vector3(1.35, 0.55, 0.45),
    new THREE.Vector3(2.1, 1.1, 0.2),
  ]);

  for (const curve of [pathLeft, pathRight]) {
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.025, 8, false),
      materials.aluminum,
    );
    root.add(tube);
  }

  const packetCount = 16;
  const packetMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.11, 0.07, 0.07),
    new THREE.MeshStandardMaterial({ color: PALETTE.ice, emissive: PALETTE.cobalt, emissiveIntensity: 2.0, roughness: 0.18 }),
    packetCount,
  );
  root.add(packetMesh);

  const dummy = new THREE.Object3D();

  return (t) => {
    const angle = TAU * t;
    camera.position.x = 0.2 + Math.sin(angle) * 0.22;
    camera.position.y = 3.25 + Math.cos(angle) * 0.08;
    camera.lookAt(0, 1.05, 0);

    // Scan beam sweeps smoothly up & down
    scanBeam.position.y = Math.sin(angle) * 0.82;

    // Core rotation
    outerRing.rotation.y = angle;
    outerRing.rotation.x = Math.sin(angle) * 0.22;
    arc92.rotation.z = Math.PI * 0.5 + angle;
    innerRing.rotation.y = -angle * 2;
    innerRing.rotation.x = Math.cos(angle) * 0.35;
    coreOcta.rotation.y = angle * 2;
    coreOcta.position.y = Math.sin(angle * 2) * 0.08;

    // Waveform columns
    for (let i = 0; i < waveCount; i += 1) {
      const h = 0.28 + 0.58 * (0.5 + 0.5 * Math.sin(angle * 2 + i * 0.55));
      dummy.position.set(-0.7 + i * 0.1, -0.74 + h * 0.5, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      waveMesh.setMatrixAt(i, dummy.matrix);
    }
    waveMesh.instanceMatrix.needsUpdate = true;

    // Circuit packets
    for (let i = 0; i < packetCount; i += 1) {
      const isRight = i >= packetCount / 2;
      const curve = isRight ? pathRight : pathLeft;
      const localU = ((t * 2 + (i % (packetCount / 2)) / (packetCount / 2)) % 1 + 1) % 1;
      const pos = curve.getPointAt(localU);
      const tan = curve.getTangentAt(localU);
      dummy.position.copy(pos);
      dummy.lookAt(pos.clone().add(tan));
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      packetMesh.setMatrixAt(i, dummy.matrix);
    }
    packetMesh.instanceMatrix.needsUpdate = true;
  };
}

export function buildVisionGuard(studio) {
  const { scene, camera, materials } = studio;
  camera.position.set(-0.3, 3.4, 8.7);
  camera.lookAt(0, 1.1, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Top-left: Machined isometric CCTV camera on dark gantry + volumetric light frustum
  const gantry = new THREE.Group();
  gantry.position.set(-2.75, 2.75, -0.4);
  root.add(gantry);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.8, 16), materials.chassis);
  post.position.set(-0.45, -1.35, 0);
  gantry.add(post);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.08), materials.aluminum);
  arm.position.set(-0.15, 0, 0);
  gantry.add(arm);

  const camPivot = new THREE.Group();
  camPivot.position.set(0.18, -0.05, 0);
  gantry.add(camPivot);

  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 0.32), materials.aluminum);
  camBody.rotation.z = -0.45;
  camBody.rotation.y = 0.25;
  camPivot.add(camBody);

  const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 24), materials.iceGlow);
  lensRing.rotation.z = Math.PI / 2 - 0.45;
  lensRing.position.set(0.32, -0.15, 0.08);
  camPivot.add(lensRing);

  const frustum = createVolumetricCone({
    topRadius: 0.12,
    bottomRadius: 1.55,
    height: 3.4,
    color: PALETTE.ice,
    opacity: 0.2,
  });
  frustum.position.set(1.35, -1.25, 0.28);
  frustum.rotation.z = 0.68;
  frustum.rotation.y = 0.12;
  camPivot.add(frustum);

  // Center: 4 stacked translucent 3D video frame slabs with luminous Ice bounding-box wireframes
  const framesGroup = new THREE.Group();
  framesGroup.position.set(-0.15, 1.45, 0);
  root.add(framesGroup);

  const frameSlabs = [];
  const bboxMeshes = [];
  for (let i = 0; i < 4; i += 1) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 0.045), materials.acrylic);
    slab.position.set((i - 1.5) * 0.38, (1.5 - i) * 0.14, (i - 1.5) * -0.42);
    slab.rotation.y = -0.24;
    framesGroup.add(slab);
    frameSlabs.push(slab);

    const bbox = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.46, 0.56, 0.06)),
      new THREE.LineBasicMaterial({ color: i === 2 ? PALETTE.mint : PALETTE.ice }),
    );
    bbox.position.set(-0.15 + i * 0.14, 0, 0.04);
    slab.add(bbox);
    bboxMeshes.push(bbox);
  }

  // Bottom: Procedural instanced 3D spatio-temporal event-graph node lattice + verified clip module
  const nodePositions = [
    new THREE.Vector3(-1.8, 0.32, 0.8),
    new THREE.Vector3(-0.9, 0.38, 0.35),
    new THREE.Vector3(-0.1, 0.32, 0.95),
    new THREE.Vector3(0.7, 0.36, 0.25),
    new THREE.Vector3(1.5, 0.34, 0.75),
    new THREE.Vector3(-1.2, 0.3, 1.3),
    new THREE.Vector3(0.3, 0.34, 1.35),
    new THREE.Vector3(1.9, 0.42, 0.2),
  ];

  const nodeMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.11, 20, 20),
    new THREE.MeshStandardMaterial({ color: PALETTE.cobalt, emissive: PALETTE.ice, emissiveIntensity: 1.6, roughness: 0.2 }),
    nodePositions.length,
  );
  root.add(nodeMesh);

  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 2], [2, 6], [6, 4], [4, 7], [3, 7],
  ];
  for (const [a, b] of edges) {
    const curve = new THREE.LineCurve3(nodePositions[a], nodePositions[b]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 4, 0.018, 6, false),
      materials.cobaltGlow,
    );
    root.add(tube);
  }

  // Verified timestamped clip module at front-right
  const clipModule = new THREE.Group();
  clipModule.position.set(2.45, 0.85, 0.35);
  clipModule.rotation.y = -0.32;
  root.add(clipModule);

  const clipBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.82, 0.22), materials.chassis);
  clipModule.add(clipBox);

  const clipTrim = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.14, 0.24), materials.mintGlow);
  clipTrim.position.y = 0.24;
  clipModule.add(clipTrim);

  const dummy = new THREE.Object3D();

  return (t) => {
    const angle = TAU * t;
    camera.position.x = -0.3 + Math.sin(angle) * 0.2;
    camera.lookAt(0, 1.1, 0);

    camPivot.rotation.y = Math.sin(angle) * 0.18;

    for (let i = 0; i < frameSlabs.length; i += 1) {
      const pulse = 0.88 + 0.14 * Math.sin(angle * 2 - i * 0.9);
      bboxMeshes[i].scale.set(pulse, pulse, 1);
      bboxMeshes[i].position.x = -0.22 + 0.38 * (0.5 + 0.5 * Math.sin(angle + i * 0.7));
    }

    for (let i = 0; i < nodePositions.length; i += 1) {
      const s = 0.85 + 0.35 * (0.5 + 0.5 * Math.sin(angle * 2 - i * 0.65));
      dummy.position.copy(nodePositions[i]);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      nodeMesh.setMatrixAt(i, dummy.matrix);
    }
    nodeMesh.instanceMatrix.needsUpdate = true;

    clipModule.position.y = 0.85 + Math.sin(angle) * 0.08;
  };
}

export function buildAegisNode(studio) {
  const { scene, camera, materials } = studio;
  camera.position.set(0.15, 3.35, 8.6);
  camera.lookAt(0, 1.0, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Back-left: Compact isometric developer terminal monolith
  const terminal = new THREE.Group();
  terminal.position.set(-3.1, 1.15, -0.5);
  terminal.rotation.y = 0.4;
  root.add(terminal);

  const termBody = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.75, 0.72), materials.chassis);
  terminal.add(termBody);
  const termScreen = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.78, 0.04), materials.cobaltGlow);
  termScreen.position.set(0, 0.3, 0.37);
  terminal.add(termScreen);

  // Conveyor rail from terminal to vault
  const rail = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.12, 0.56), materials.aluminum);
  rail.position.set(0, 0.28, 0.1);
  root.add(rail);

  // Center: Hexagonal Royal Cobalt + Mint pre-fetch firewall shield
  const shieldGroup = new THREE.Group();
  shieldGroup.position.set(0, 1.22, 0.1);
  root.add(shieldGroup);

  const hexFrame = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.075, 6, 6), materials.cobaltGlow);
  hexFrame.rotation.y = Math.PI / 2;
  shieldGroup.add(hexFrame);

  const innerSecRing = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.04, 16, 48), materials.mintGlow);
  innerSecRing.rotation.y = Math.PI / 2;
  shieldGroup.add(innerSecRing);

  const barrierPlane = new THREE.Mesh(
    new THREE.CircleGeometry(1.12, 6),
    new THREE.MeshBasicMaterial({
      color: PALETTE.cobalt,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    }),
  );
  barrierPlane.rotation.y = Math.PI / 2;
  shieldGroup.add(barrierPlane);

  const shieldCone = createVolumetricCone({
    topRadius: 0.15,
    bottomRadius: 1.35,
    height: 2.2,
    color: PALETTE.mint,
    opacity: 0.16,
  });
  shieldCone.rotation.z = Math.PI / 2;
  shieldCone.position.x = -0.7;
  shieldGroup.add(shieldCone);

  // Front-right: Dark machined node_modules vault
  const vault = new THREE.Group();
  vault.position.set(3.05, 0.92, 0.15);
  vault.rotation.y = -0.35;
  root.add(vault);

  const vaultBody = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 1.2), materials.chassis);
  vault.add(vaultBody);
  const vaultSlot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.72), materials.mintGlow);
  vaultSlot.position.set(-0.64, -0.05, 0);
  vault.add(vaultSlot);

  // Instanced clean npm package cubes
  const cleanCount = 10;
  const cleanCubes = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.28, 0.28, 0.28),
    new THREE.MeshStandardMaterial({ color: PALETTE.ice, emissive: PALETTE.cobalt, emissiveIntensity: 1.35, roughness: 0.25 }),
    cleanCount,
  );
  root.add(cleanCubes);

  // Flagged typosquat cube + deflection spark
  const badCube = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.32, 0.32),
    new THREE.MeshStandardMaterial({
      color: PALETTE.alert,
      emissive: PALETTE.alert,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    }),
  );
  root.add(badCube);

  const sparkRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.025, 12, 32),
    new THREE.MeshBasicMaterial({ color: PALETTE.amber, transparent: true, opacity: 0 }),
  );
  sparkRing.rotation.y = Math.PI / 2;
  sparkRing.position.set(-0.08, 0.68, 0.1);
  root.add(sparkRing);

  const dummy = new THREE.Object3D();

  return (t) => {
    const angle = TAU * t;
    camera.position.x = 0.15 + Math.sin(angle) * 0.18;
    camera.lookAt(0, 1.0, 0);

    innerSecRing.rotation.x = angle * 2;
    hexFrame.rotation.x = -angle * 0.5;

    for (let i = 0; i < cleanCount; i += 1) {
      const u = (t + i / cleanCount) % 1;
      const x = -2.65 + u * 5.25;
      const scaleFade = u < 0.08 ? u / 0.08 : u > 0.92 ? (1 - u) / 0.08 : 1;
      dummy.position.set(x, 0.56 + Math.sin(angle * 2 + i) * 0.04, 0.1);
      dummy.rotation.set(0, angle + i * 0.4, 0);
      dummy.scale.setScalar(Math.max(0.01, scaleFade));
      dummy.updateMatrix();
      cleanCubes.setMatrixAt(i, dummy.matrix);
    }
    cleanCubes.instanceMatrix.needsUpdate = true;

    // Periodic typosquat cube deflection loop (hits shield at t = 0.48)
    if (t < 0.48) {
      const u = t / 0.48;
      badCube.position.set(-2.65 + u * 2.45, 0.64, 0.18);
      badCube.rotation.set(angle * 2, angle * 3, 0);
      badCube.scale.setScalar(u < 0.1 ? u / 0.1 : 1);
      sparkRing.material.opacity = 0;
    } else {
      const u = (t - 0.48) / 0.52;
      badCube.position.set(-0.2 - u * 1.9, 0.64 + Math.sin(u * Math.PI) * 1.4, 0.18 + u * 1.2);
      badCube.rotation.set(angle * 4, angle * 5, u * 4);
      badCube.scale.setScalar(Math.max(0.01, 1 - u));
      sparkRing.material.opacity = u < 0.35 ? (1 - u / 0.35) * 0.9 : 0;
      sparkRing.scale.setScalar(0.6 + u * 2.4);
    }
  };
}

export function buildPromptLab(studio) {
  const { scene, camera, materials } = studio;
  camera.position.set(0, 3.25, 8.6);
  camera.lookAt(0, 1.15, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Left: Instanced 3D cluster of staggered repo file/symbol blocks + scattered noisy prompt particles
  const repoCount = 18;
  const repoBlocks = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.42, 0.24, 0.28),
    materials.aluminum,
    repoCount,
  );
  root.add(repoBlocks);

  const noiseCount = 24;
  const noiseMesh = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(0.065, 0),
    new THREE.MeshStandardMaterial({ color: PALETTE.amber, emissive: PALETTE.amber, emissiveIntensity: 0.9, roughness: 0.4 }),
    noiseCount,
  );
  root.add(noiseMesh);

  // Center: Sculpted optical glass/anodized-metal rewriter prism + volumetric Cobalt light beam
  const prismGroup = new THREE.Group();
  prismGroup.position.set(0, 1.35, 0);
  root.add(prismGroup);

  const prismBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.12, 0.2, 6), materials.chassis);
  prismBase.position.y = -1.24;
  prismGroup.add(prismBase);

  const prismBody = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.7, 3), materials.acrylic);
  prismBody.position.y = 0.05;
  prismGroup.add(prismBody);

  const prismEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.ConeGeometry(0.94, 1.72, 3)),
    new THREE.LineBasicMaterial({ color: PALETTE.ice }),
  );
  prismEdges.position.y = 0.05;
  prismGroup.add(prismEdges);

  const beam = createVolumetricCone({
    topRadius: 0.14,
    bottomRadius: 0.95,
    height: 4.2,
    color: PALETTE.cobalt,
    opacity: 0.24,
  });
  beam.rotation.z = -Math.PI / 2;
  beam.position.set(0.9, 0.05, 0);
  prismGroup.add(beam);

  // Right: Razor-sharp Mint structured prompt beam + aligned symbol tiles
  const outCount = 12;
  const outTiles = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.55, 0.16, 0.08),
    new THREE.MeshStandardMaterial({ color: PALETTE.mint, emissive: PALETTE.mint, emissiveIntensity: 1.55, roughness: 0.2 }),
    outCount,
  );
  root.add(outTiles);

  const dummy = new THREE.Object3D();

  return (t) => {
    const angle = TAU * t;
    camera.position.x = Math.sin(angle) * 0.2;
    camera.lookAt(0, 1.15, 0);

    prismBody.rotation.y = angle;
    prismEdges.rotation.y = angle;

    for (let i = 0; i < repoCount; i += 1) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const bob = Math.sin(angle + i * 0.45) * 0.08;
      dummy.position.set(-3.4 + col * 0.56, 0.45 + row * 0.34 + bob, -0.35 + (i % 2) * 0.35);
      dummy.rotation.set(0, 0.2, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      repoBlocks.setMatrixAt(i, dummy.matrix);
    }
    repoBlocks.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < noiseCount; i += 1) {
      const u = (t + i / noiseCount) % 1;
      const x = -2.6 + u * 2.55;
      const spread = (1 - u) * 0.75;
      const y = 1.35 + Math.sin(angle * 2 + i * 1.1) * spread;
      const z = Math.cos(angle * 2 + i * 1.3) * spread * 0.6;
      dummy.position.set(x, y, z);
      dummy.rotation.set(angle * 2, angle + i, 0);
      dummy.scale.setScalar(u > 0.9 ? (1 - u) * 10 : 1);
      dummy.updateMatrix();
      noiseMesh.setMatrixAt(i, dummy.matrix);
    }
    noiseMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < outCount; i += 1) {
      const u = (t + i / outCount) % 1;
      const x = 0.65 + u * 3.1;
      const lane = (i % 3) - 1;
      dummy.position.set(x, 1.35 + lane * 0.34, 0);
      dummy.rotation.set(0, 0, 0);
      const fade = u < 0.1 ? u / 0.1 : u > 0.85 ? (1 - u) / 0.15 : 1;
      dummy.scale.set(fade, fade, fade);
      dummy.updateMatrix();
      outTiles.setMatrixAt(i, dummy.matrix);
    }
    outTiles.instanceMatrix.needsUpdate = true;
  };
}

export function buildStockwise(studio) {
  const { scene, camera, materials } = studio;
  camera.position.set(0.25, 3.3, 8.7);
  camera.lookAt(0, 1.05, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Left/Center: Instanced 3D candlestick bar matrix
  const chartDeck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 2.2), materials.chassis);
  chartDeck.position.set(-1.1, 0.15, 0);
  root.add(chartDeck);

  const barCount = 18;
  const candles = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.16, 1, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: PALETTE.cobalt, emissiveIntensity: 1.0, roughness: 0.28 }),
    barCount,
  );
  root.add(candles);

  const baseHeights = [0.6, 0.9, 0.72, 1.15, 1.35, 0.95, 1.48, 1.72, 1.3, 1.85, 2.1, 1.68, 2.25, 2.05, 2.45, 2.2, 2.65, 2.5];
  for (let i = 0; i < barCount; i += 1) {
    const isUp = i === 0 || baseHeights[i] >= baseHeights[i - 1];
    candles.setColorAt(i, new THREE.Color(isUp ? PALETTE.cobalt : 0x3b4863));
  }
  candles.instanceColor.needsUpdate = true;

  // Sweeping translucent Mint volumetric Monte-Carlo probability fan
  const fanGroup = new THREE.Group();
  fanGroup.position.set(-1.1, 1.25, 0.15);
  root.add(fanGroup);

  const fanPaths = [-0.45, 0, 0.45].map((slope, idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, -0.35, 0),
      new THREE.Vector3(-0.7, 0.15 + slope * 0.35, 0.1),
      new THREE.Vector3(0.8, 0.55 + slope * 0.8, 0.15),
      new THREE.Vector3(2.2, 0.9 + slope * 1.25, 0),
    ]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, idx === 1 ? 0.032 : 0.018, 8, false),
      idx === 1 ? materials.mintGlow : materials.iceGlow,
    );
    fanGroup.add(tube);
    return curve;
  });

  // Right: Machined deterministic risk-computation core (floating VaR/Sharpe rings) + query output node
  const riskGroup = new THREE.Group();
  riskGroup.position.set(2.75, 1.35, 0.1);
  root.add(riskGroup);

  const riskRingA = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 16, 48), materials.cobaltGlow);
  const riskRingB = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.038, 16, 48), materials.mintGlow);
  const riskNode = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), materials.iceGlow);
  riskGroup.add(riskRingA, riskRingB, riskNode);

  const riskCone = createVolumetricCone({
    topRadius: 0.78,
    bottomRadius: 0.25,
    height: 2.2,
    color: PALETTE.mint,
    opacity: 0.16,
  });
  riskCone.position.y = -0.15;
  riskGroup.add(riskCone);

  const pulseMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.06, 12, 12),
    materials.mintGlow,
    9,
  );
  fanGroup.add(pulseMesh);

  const dummy = new THREE.Object3D();

  return (t) => {
    const angle = TAU * t;
    camera.position.x = 0.25 + Math.sin(angle) * 0.2;
    camera.lookAt(0, 1.05, 0);

    for (let i = 0; i < barCount; i += 1) {
      const h = baseHeights[i] * (0.86 + 0.14 * Math.sin(angle + i * 0.35));
      dummy.position.set(-3.2 + i * 0.245, 0.22 + h * 0.5, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      candles.setMatrixAt(i, dummy.matrix);
    }
    candles.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < 9; i += 1) {
      const curve = fanPaths[i % 3];
      const u = (t + Math.floor(i / 3) * 0.33) % 1;
      dummy.position.copy(curve.getPointAt(u));
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      pulseMesh.setMatrixAt(i, dummy.matrix);
    }
    pulseMesh.instanceMatrix.needsUpdate = true;

    riskRingA.rotation.y = angle;
    riskRingA.rotation.x = Math.sin(angle) * 0.35;
    riskRingB.rotation.y = -angle * 2;
    riskRingB.rotation.z = Math.cos(angle) * 0.4;
    riskNode.rotation.y = angle * 2;
  };
}
