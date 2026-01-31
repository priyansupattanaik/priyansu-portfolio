import { useRef, useMemo, memo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as random from "maath/random/dist/maath-random.esm";

const StarField = (props: any) => {
  const ref = useRef<any>();

  // OPTIMIZATION: Reduced from 6000 to 1500.
  // Mobile devices struggle with high particle counts. 1500 is plenty for a visual effect.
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
          size={0.002} // Slightly larger to compensate for fewer particles
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
};

const ThreeBackground = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-1000 ease-in-out opacity-100">
      <Canvas
        camera={{ position: [0, 0, 1] }}
        dpr={[1, 2]} // Cap pixel ratio for performance
        gl={{
          antialias: false, // OFF: Crisp edges not needed for stars, saves GPU
          stencil: false, // OFF: Saves memory
          depth: false, // OFF: Not needed for simple 2D layering
          powerPreference: "default", // Balanced power mode (prevents throttling)
        }}
        resize={{ debounce: 0, scroll: false }}
      >
        <StarField />
      </Canvas>
    </div>
  );
};

export default memo(ThreeBackground);
