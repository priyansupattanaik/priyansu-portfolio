import { useRef, useMemo, memo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as random from "maath/random/dist/maath-random.esm";

const StarField = (props: any) => {
  const ref = useRef<any>();

  // OPTIMIZATION: Reduced particles to 1500 (500 points).
  // This is significantly lighter for mobile GPUs than the previous 6000.
  const sphere = useMemo(() => {
    return random.inSphere(new Float32Array(1500), { radius: 1.2 });
  }, []);

  useFrame((state, delta) => {
    if (ref.current) {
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
          size={0.003} // Slightly larger since there are fewer stars
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
};

const ThreeBackground = () => {
  return (
    // FIX: Changed 'fixed' to 'absolute' so it stays ONLY in the Hero section.
    // FIX: Added 'opacity-30' for a very subtle, low-load effect.
    <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 1] }}
        // OPTIMIZATION: Cap pixel ratio at 1.5 to prevent lag on high-res screens
        dpr={[1, 1.5]}
        // OPTIMIZATION: Disable antialiasing for raw performance
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <StarField />
      </Canvas>
    </div>
  );
};

export default memo(ThreeBackground);
