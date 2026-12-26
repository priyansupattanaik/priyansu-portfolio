"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from "@react-three/rapier";
import * as THREE from "three";
import { createBadgeTextures, type BadgeTheme } from "./badgeTextures";

const CARD_W = 1.44;
const CARD_H = 2.16;
const CARD_R = 0.11;
const CARD_DEPTH = 0.03;
const CARD_BEVEL = 0.008;
const RIBBON_SEGMENTS = 36;
const RIBBON_HALF_W = 0.105;

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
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
  return shape;
}

function createNormalizedFaceGeometry(w: number, h: number, r: number): THREE.ShapeGeometry {
  const shape = createRoundedRectShape(w, h, r);
  const geom = new THREE.ShapeGeometry(shape, 18);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + w / 2) / w;
    uvs[i * 2 + 1] = (y + h / 2) / h;
  }
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geom;
}

function createRibbonGeometry(segments: number): THREE.BufferGeometry {
  const vertCount = (segments + 1) * 2;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    uvs[i * 4] = 0;
    uvs[i * 4 + 1] = t;
    uvs[i * 4 + 2] = 1;
    uvs[i * 4 + 3] = t;

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return geom;
}

type BandProps = {
  flipped: boolean;
  onToggleFlip?: () => void;
  onDraggingChange: (dragging: boolean) => void;
  onFirstFrame: () => void;
  theme: BadgeTheme;
};

function Band({
  flipped,
  onToggleFlip,
  onDraggingChange,
  onFirstFrame,
  theme,
}: BandProps) {
  const fixedRef = useRef<RapierRigidBody>(null!);
  const j1Ref = useRef<RapierRigidBody>(null!);
  const j2Ref = useRef<RapierRigidBody>(null!);
  const j3Ref = useRef<RapierRigidBody>(null!);
  const cardRef = useRef<RapierRigidBody>(null!);

  const ribbonMeshRef = useRef<THREE.Mesh>(null);
  const dragOffset = useRef(new THREE.Vector3());
  const dragTarget = useRef(new THREE.Vector3());
  const prevDragPos = useRef(new THREE.Vector3());
  const dragVelocity = useRef(new THREE.Vector3());
  const isDragged = useRef(false);
  const paintedOnce = useRef(false);
  const prevFlipped = useRef(flipped);

  // Smoothed curve control points
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 3.2, 0),
        new THREE.Vector3(0, 2.4, 0),
        new THREE.Vector3(0, 1.6, 0),
        new THREE.Vector3(0, 0.85, 0),
        new THREE.Vector3(0, 0.45, 0),
      ]),
    [],
  );

  const smoothPts = useMemo(
    () => Array.from({ length: 5 }, () => new THREE.Vector3()),
    [],
  );
  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpDir = useMemo(() => new THREE.Vector3(), []);
  const tmpTan = useMemo(() => new THREE.Vector3(), []);
  const tmpSide = useMemo(() => new THREE.Vector3(), []);
  const tmpNorm = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const targetQuat = useMemo(() => new THREE.Quaternion(), []);
  const deltaQuat = useMemo(() => new THREE.Quaternion(), []);
  const yAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const cardForward = useMemo(() => new THREE.Vector3(0, 0, 1), []);
  const claspWorld = useMemo(() => new THREE.Vector3(), []);

  const { size, viewport } = useThree();

  const textures = useMemo(() => createBadgeTextures(theme), [theme]);
  useEffect(() => () => textures.dispose(), [textures]);

  const cardBodyGeometry = useMemo(() => {
    const shape = createRoundedRectShape(CARD_W, CARD_H, CARD_R);
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: CARD_DEPTH,
      bevelEnabled: true,
      bevelThickness: CARD_BEVEL,
      bevelSize: CARD_BEVEL,
      bevelSegments: 3,
      curveSegments: 16,
    });
    geom.center();
    return geom;
  }, []);

  const faceGeometry = useMemo(
    () => createNormalizedFaceGeometry(CARD_W - 0.01, CARD_H - 0.01, CARD_R - 0.005),
    [],
  );

  const ribbonGeometry = useMemo(() => createRibbonGeometry(RIBBON_SEGMENTS), []);

  useEffect(() => {
    return () => {
      cardBodyGeometry.dispose();
      faceGeometry.dispose();
      ribbonGeometry.dispose();
    };
  }, [cardBodyGeometry, faceGeometry, ribbonGeometry]);

  // Rapier rope chain + spherical clasp joint
  useRopeJoint(fixedRef as RefObject<RapierRigidBody>, j1Ref as RefObject<RapierRigidBody>, [
    [0, 0, 0],
    [0, 0, 0],
    0.6,
  ]);
  useRopeJoint(j1Ref as RefObject<RapierRigidBody>, j2Ref as RefObject<RapierRigidBody>, [
    [0, 0, 0],
    [0, 0, 0],
    0.6,
  ]);
  useRopeJoint(j2Ref as RefObject<RapierRigidBody>, j3Ref as RefObject<RapierRigidBody>, [
    [0, 0, 0],
    [0, 0, 0],
    0.6,
  ]);
  useSphericalJoint(j3Ref as RefObject<RapierRigidBody>, cardRef as RefObject<RapierRigidBody>, [
    [0, 0, 0],
    [0, 1.24, 0],
  ]);

  // Apply crisp twist impulse when flip state toggles
  useEffect(() => {
    if (prevFlipped.current === flipped) return;
    prevFlipped.current = flipped;
    const card = cardRef.current;
    if (!card) return;
    card.wakeUp();
    card.applyTorqueImpulse({ x: 0, y: flipped ? 0.65 : -0.65, z: 0.03 }, true);
  }, [flipped]);

  useFrame((state, delta) => {
    if (!paintedOnce.current) {
      paintedOnce.current = true;
      onFirstFrame();
    }

    const fixed = fixedRef.current;
    const j1 = j1Ref.current;
    const j2 = j2Ref.current;
    const j3 = j3Ref.current;
    const card = cardRef.current;
    if (!fixed || !j1 || !j2 || !j3 || !card) return;

    const dt = Math.min(delta, 0.05);

    if (isDragged.current) {
      tmpVec.set(
        (state.pointer.x * viewport.width) / 2,
        (state.pointer.y * viewport.height) / 2,
        0,
      );
      dragTarget.current.copy(tmpVec).add(dragOffset.current);
      dragTarget.current.x = THREE.MathUtils.clamp(dragTarget.current.x, -2.2, 2.2);
      dragTarget.current.y = THREE.MathUtils.clamp(dragTarget.current.y, -2.2, 2.4);

      const cur = card.translation();
      prevDragPos.current.set(cur.x, cur.y, cur.z);
      card.setNextKinematicTranslation({
        x: dragTarget.current.x,
        y: dragTarget.current.y,
        z: Math.min(0.45, Math.max(-0.2, dragTarget.current.z)),
      });

      if (dt > 0) {
        dragVelocity.current
          .copy(dragTarget.current)
          .sub(prevDragPos.current)
          .divideScalar(dt)
          .multiplyScalar(0.35);
      }
    } else {
      // Mass-independent quaternion PD angular velocity controller (0° front / 180° back)
      const rot = card.rotation();
      tmpQuat.set(rot.x, rot.y, rot.z, rot.w);
      targetQuat.setFromAxisAngle(yAxis, flipped ? Math.PI : 0);
      deltaQuat.copy(targetQuat).multiply(tmpQuat.clone().invert());
      if (deltaQuat.w < 0) {
        deltaQuat.set(-deltaQuat.x, -deltaQuat.y, -deltaQuat.z, -deltaQuat.w);
      }
      const sinHalf = Math.sqrt(Math.max(0, 1 - deltaQuat.w * deltaQuat.w));
      const angle = 2 * Math.atan2(sinHalf, deltaQuat.w);
      const angVel = card.angvel();
      let goalX = 0;
      let goalY = 0;
      let goalZ = 0;
      if (sinHalf > 1e-4) {
        goalX = (deltaQuat.x / sinHalf) * angle * 7.5;
        goalY = (deltaQuat.y / sinHalf) * angle * 7.5;
        goalZ = (deltaQuat.z / sinHalf) * angle * 7.5;
      }
      const blend = 1 - Math.exp(-14 * dt);
      card.setAngvel(
        {
          x: THREE.MathUtils.lerp(angVel.x, goalX, blend),
          y: THREE.MathUtils.lerp(angVel.y, goalY, blend),
          z: THREE.MathUtils.lerp(angVel.z, goalZ, blend),
        },
        true,
      );
    }

    // Update 3D Catmull-Rom ribbon geometry
    const fT = fixed.translation();
    const j1T = j1.translation();
    const j2T = j2.translation();
    const j3T = j3.translation();
    const cT = card.translation();
    const cR = card.rotation();

    tmpQuat.set(cR.x, cR.y, cR.z, cR.w);
    claspWorld.set(0, 1.21, 0).applyQuaternion(tmpQuat).add(tmpVec.set(cT.x, cT.y, cT.z));

    const lerpAmt = 1 - Math.exp(-24 * dt);
    if (smoothPts[0].lengthSq() === 0) {
      smoothPts[0].set(fT.x, fT.y, fT.z);
      smoothPts[1].set(j1T.x, j1T.y, j1T.z);
      smoothPts[2].set(j2T.x, j2T.y, j2T.z);
      smoothPts[3].set(j3T.x, j3T.y, j3T.z);
      smoothPts[4].copy(claspWorld);
    } else {
      smoothPts[0].set(fT.x, fT.y, fT.z);
      smoothPts[1].lerp(tmpVec.set(j1T.x, j1T.y, j1T.z), lerpAmt);
      smoothPts[2].lerp(tmpVec.set(j2T.x, j2T.y, j2T.z), lerpAmt);
      smoothPts[3].lerp(tmpVec.set(j3T.x, j3T.y, j3T.z), lerpAmt);
      smoothPts[4].lerp(claspWorld, Math.min(1, lerpAmt * 1.4));
    }

    curve.points[0].copy(smoothPts[0]);
    curve.points[1].copy(smoothPts[1]);
    curve.points[2].copy(smoothPts[2]);
    curve.points[3].copy(smoothPts[3]);
    curve.points[4].copy(smoothPts[4]);

    // Card normal guides the lower-ribbon twist so the strap twists naturally with the clasp
    cardForward.set(0, 0, 1).applyQuaternion(tmpQuat).normalize();
    const camDir = tmpDir.set(0, 0, 1);

    const geom = ribbonMeshRef.current?.geometry;
    if (!geom) return;
    const posAttr = geom.attributes.position as THREE.BufferAttribute;
    const normAttr = geom.attributes.normal as THREE.BufferAttribute;

    for (let i = 0; i <= RIBBON_SEGMENTS; i += 1) {
      const t = i / RIBBON_SEGMENTS;
      const pt = curve.getPoint(t, tmpVec);
      curve.getTangent(t, tmpTan).normalize();

      // Blend ribbon facing from camera-facing at top anchor to card-facing at clasp
      const twistBlend = THREE.MathUtils.smoothstep(t, 0.25, 1.0);
      tmpNorm.copy(camDir).lerp(cardForward, twistBlend).normalize();
      tmpSide.crossVectors(tmpTan, tmpNorm).normalize();
      if (tmpSide.lengthSq() < 0.001) {
        tmpSide.set(1, 0, 0);
      }

      const idx0 = i * 2;
      const idx1 = idx0 + 1;
      posAttr.setXYZ(
        idx0,
        pt.x - tmpSide.x * RIBBON_HALF_W,
        pt.y - tmpSide.y * RIBBON_HALF_W,
        pt.z - tmpSide.z * RIBBON_HALF_W,
      );
      posAttr.setXYZ(
        idx1,
        pt.x + tmpSide.x * RIBBON_HALF_W,
        pt.y + tmpSide.y * RIBBON_HALF_W,
        pt.z + tmpSide.z * RIBBON_HALF_W,
      );

      normAttr.setXYZ(idx0, tmpNorm.x, tmpNorm.y, tmpNorm.z);
      normAttr.setXYZ(idx1, tmpNorm.x, tmpNorm.y, tmpNorm.z);
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const card = cardRef.current;
    if (!card) return;
    (e.target as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
    const t = card.translation();
    const ptrX = ((e.clientX / size.width) * 2 - 1) * (viewport.width / 2);
    const ptrY = (-(e.clientY / size.height) * 2 + 1) * (viewport.height / 2);
    dragOffset.current.set(t.x - ptrX, t.y - ptrY, t.z);
    dragVelocity.current.set(0, 0, 0);
    card.setBodyType(2, true); // 2 = kinematicPositionBased
    isDragged.current = true;
    onDraggingChange(true);
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!isDragged.current) return;
    e.stopPropagation();
    (e.target as HTMLElement | null)?.releasePointerCapture?.(e.pointerId);
    const card = cardRef.current;
    if (card) {
      card.setBodyType(0, true); // 0 = dynamic
      card.wakeUp();
      card.setLinvel(
        {
          x: THREE.MathUtils.clamp(dragVelocity.current.x, -8, 8),
          y: THREE.MathUtils.clamp(dragVelocity.current.y, -8, 8),
          z: 0,
        },
        true,
      );
      card.applyTorqueImpulse(
        {
          x: 0,
          y: THREE.MathUtils.clamp(dragVelocity.current.x * 0.04, -0.3, 0.3),
          z: THREE.MathUtils.clamp(-dragVelocity.current.x * 0.02, -0.15, 0.15),
        },
        true,
      );
    }
    isDragged.current = false;
    onDraggingChange(false);
  };

  const rimColor = theme === "dark" ? "#1c2436" : "#d0dae8";

  return (
    <>
      <group>
        <RigidBody ref={fixedRef} type="fixed" position={[0, 3.05, 0]} />
        <RigidBody
          ref={j1Ref}
          position={[0, 2.45, 0]}
          linearDamping={2}
          angularDamping={2}
          colliders={false}
        >
          <BallCollider args={[0.06]} />
        </RigidBody>
        <RigidBody
          ref={j2Ref}
          position={[0, 1.85, 0]}
          linearDamping={2}
          angularDamping={2}
          colliders={false}
        >
          <BallCollider args={[0.06]} />
        </RigidBody>
        <RigidBody
          ref={j3Ref}
          position={[0, 1.25, 0]}
          linearDamping={2}
          angularDamping={2}
          colliders={false}
        >
          <BallCollider args={[0.06]} />
        </RigidBody>

        <RigidBody
          ref={cardRef}
          position={[0, 0.01, 0]}
          linearDamping={2}
          angularDamping={2}
          colliders={false}
        >
          <CuboidCollider args={[CARD_W / 2, CARD_H / 2, 0.05]} />
          <group
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onToggleFlip?.();
            }}
            onPointerOver={() => {
              document.body.style.cursor = "grab";
            }}
            onPointerOut={() => {
              if (!isDragged.current) document.body.style.cursor = "";
            }}
          >
            {/* Extruded beveled card body */}
            <mesh geometry={cardBodyGeometry} castShadow receiveShadow>
              <meshStandardMaterial
                color={rimColor}
                roughness={0.35}
                metalness={0.2}
              />
            </mesh>

            {/* Front face: PBR clearcoat */}
            <mesh
              geometry={faceGeometry}
              position={[0, 0, CARD_DEPTH / 2 + CARD_BEVEL + 0.001]}
            >
              <meshPhysicalMaterial
                map={textures.frontMap}
                clearcoat={1}
                clearcoatRoughness={0.14}
                roughness={0.26}
                metalness={0.05}
              />
            </mesh>

            {/* Back face: Iridescent hologram sheen + roughness mask */}
            <mesh
              geometry={faceGeometry}
              position={[0, 0, -(CARD_DEPTH / 2 + CARD_BEVEL + 0.001)]}
              rotation={[0, Math.PI, 0]}
            >
              <meshPhysicalMaterial
                map={textures.backMap}
                roughnessMap={textures.backRoughnessMap}
                clearcoat={1}
                clearcoatRoughness={0.1}
                iridescence={1}
                iridescenceIOR={1.35}
                iridescenceThicknessRange={[180, 420]}
              />
            </mesh>

            {/* Brushed metal swivel clasp + ring + strap crimp */}
            <group position={[0, CARD_H / 2 + 0.08, 0]}>
              {/* Swivel ring */}
              <mesh position={[0, 0.14, 0]}>
                <torusGeometry args={[0.085, 0.016, 12, 24]} />
                <meshStandardMaterial
                  color="#c8d0dc"
                  metalness={0.92}
                  roughness={0.22}
                />
              </mesh>
              {/* Flat strap crimp */}
              <mesh position={[0, 0.24, 0]}>
                <boxGeometry args={[0.24, 0.075, 0.042]} />
                <meshStandardMaterial
                  color="#c8d0dc"
                  metalness={0.92}
                  roughness={0.22}
                />
              </mesh>
              {/* Swivel pin */}
              <mesh position={[0, 0.04, 0]}>
                <cylinderGeometry args={[0.028, 0.028, 0.09, 14]} />
                <meshStandardMaterial
                  color="#c8d0dc"
                  metalness={0.92}
                  roughness={0.22}
                />
              </mesh>
              {/* Card slot clip jaw */}
              <mesh position={[0, -0.05, 0]}>
                <boxGeometry args={[0.19, 0.12, 0.068]} />
                <meshStandardMaterial
                  color="#c8d0dc"
                  metalness={0.92}
                  roughness={0.22}
                />
              </mesh>
            </group>
          </group>
        </RigidBody>
      </group>

      {/* Woven cobalt twill 3D ribbon */}
      <mesh ref={ribbonMeshRef} geometry={ribbonGeometry} frustumCulled={false}>
        <meshStandardMaterial
          map={textures.strapMap}
          bumpMap={textures.strapBumpMap}
          bumpScale={0.018}
          roughness={0.72}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  );
}

export type Lanyard3DProps = {
  flipped: boolean;
  onToggleFlip?: () => void;
  onReady?: () => void;
  onContextLost?: () => void;
};

export function Lanyard3D({
  flipped,
  onToggleFlip,
  onReady,
  onContextLost,
}: Lanyard3DProps) {
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(true);
  const [theme, setTheme] = useState<BadgeTheme>(() =>
    typeof document !== "undefined" && document.documentElement.dataset.theme === "light"
      ? "light"
      : "dark",
  );
  const readySent = useRef(false);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const hero = document.getElementById("hero");
    let inView = true;
    let tabVisible = !document.hidden;
    const sync = () => setVisible(inView && tabVisible);

    const io = hero
      ? new IntersectionObserver(
          (entries) => {
            inView = entries[0]?.isIntersecting ?? true;
            sync();
          },
          { threshold: 0.01 },
        )
      : null;
    if (hero && io) io.observe(hero);

    const onVis = () => {
      tabVisible = !document.hidden;
      sync();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    if (!dragging) {
      document.body.style.cursor = "";
    }
  }, [dragging]);

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={visible ? "always" : "never"}
      camera={{ position: [0, 0.3, 5.6], fov: 38 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      }}
      style={{
        width: "100%",
        height: "100%",
        touchAction: dragging ? "none" : "pan-y",
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onContextLost?.();
          },
          false,
        );
      }}
    >
      <ambientLight intensity={theme === "dark" ? 0.55 : 0.85} />
      <directionalLight position={[2.5, 4, 3]} intensity={0.9} color="#f7f9fc" />

      {/* 100% procedural studio lighting — zero external HDRI CDN fetches */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#f7f9fc"
          position={[0, 4, 3]}
          scale={[6, 2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#2f4bff"
          position={[-3.5, 1.5, 2]}
          scale={[2, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#d8e6ff"
          position={[3.5, -1, 2.5]}
          scale={[3, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#ffffff"
          position={[0, 2, -4]}
          scale={[5, 3, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      <Suspense fallback={null}>
        <Physics gravity={[0, -32, 0]} interpolate>
          <Band
            flipped={flipped}
            onToggleFlip={onToggleFlip}
            onDraggingChange={setDragging}
            theme={theme}
            onFirstFrame={() => {
              if (!readySent.current) {
                readySent.current = true;
                onReady?.();
              }
            }}
          />
        </Physics>
      </Suspense>
    </Canvas>
  );
}
