import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as random from "maath/random/dist/maath-random.esm";

const ParticleField = (props: any) => {
  const ref = useRef<any>();

  // OPTIMIZATION: Reduced particle count from 5000 to 3000
  // This reduces vertex calculations per frame while maintaining the visual density
  const sphere = useMemo(() => {
    return random.inSphere(new Float32Array(3000), {
      radius: 1.5,
    }) as Float32Array;
  }, []);

  useFrame((state, delta) => {
    if (ref.current) {
      // Delta-based animation ensures smooth motion regardless of frame rate
      ref.current.rotation.x -= delta / 10;
      ref.current.rotation.y -= delta / 15;
    }
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points
        ref={ref}
        positions={sphere}
        stride={3}
        frustumCulled={false}
        {...props}
      >
        <PointMaterial
          transparent
          color="#3b82f6"
          size={0.002}
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
};

const ThreeBackground = () => {
  return (
    <div className="absolute inset-0 z-0 opacity-40">
      {/* OPTIMIZATIONS:
        1. dpr={[1, 1.5]}: Caps resolution on Retina/High-DPI screens. 
           (Rendering at 3x resolution is wasteful for a blurry background).
        2. gl={{ antialias: false }}: Disables edge smoothing (expensive & unnecessary for dots).
        3. camera position fixed to reduce matrix recalculations.
      */}
      <Canvas
        camera={{ position: [0, 0, 1] }}
        dpr={[1, 1.5]}
        gl={{ antialias: false }}
      >
        <ParticleField />
      </Canvas>
    </div>
  );
};

export default ThreeBackground;
