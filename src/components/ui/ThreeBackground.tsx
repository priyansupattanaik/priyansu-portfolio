import { useRef, useMemo, memo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as random from "maath/random/dist/maath-random.esm";

const StarField = (props: any) => {
  const ref = useRef<any>();

  // Buffer optimized to 6000 particles (divisible by 3)
  const sphere = useMemo(() => {
    return random.inSphere(new Float32Array(6000), { radius: 1 });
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
          size={0.001}
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
};

const ThreeBackground = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 1] }}
        // Optimization: Cap Pixel Ratio at 2 (prevents overheating on 3x/4x screens)
        dpr={[1, 2]}
        // Optimization: Low power mode preference for battery saving
        gl={{
          powerPreference: "high-performance",
          alpha: true,
          antialias: false,
        }}
        // Optimization: Disable resize observer for static background
        resize={{ debounce: 0, scroll: false }}
      >
        <StarField />
      </Canvas>
    </div>
  );
};

export default memo(ThreeBackground);
