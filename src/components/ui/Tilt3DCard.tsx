import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  scale?: number;
}

export const Tilt3DCard: React.FC<Tilt3DCardProps> = ({
  children,
  className = "",
  maxTilt = 7,
  glare = true,
  scale = 1.015,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  React.useEffect(() => {
    const checkTouch = () => {
      setIsTouchDevice(
        (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches) ||
        (typeof window !== "undefined" && window.innerWidth < 768)
      );
    };
    checkTouch();
    window.addEventListener("resize", checkTouch, { passive: true });
    return () => window.removeEventListener("resize", checkTouch);
  }, []);

  // Normalized mouse coordinates (-0.5 to 0.5)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth spring physics for natural 3D feel
  const springConfig = { damping: 22, stiffness: 180, mass: 0.6 };
  const rotateX = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]),
    springConfig
  );
  const rotateY = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]),
    springConfig
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchDevice || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const x = (e.clientX - rect.left) / width - 0.5;
    const y = (e.clientY - rect.top) / height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      style={{ perspective: 1200 }}
      className={`relative ${className}`}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: isTouchDevice ? 0 : rotateX,
          rotateY: isTouchDevice ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
        animate={{
          scale: isHovered ? scale : 1,
        }}
        transition={{ scale: { duration: 0.25, ease: [0.32, 0.72, 0, 1] } }}
        className="w-full h-full relative [transform-style:preserve-3d]"
      >
        {children}

        {/* Dynamic 3D specular light glare */}
        {glare && (
          <motion.div
            style={{
              transform: "translateZ(30px)",
            }}
            animate={{
              opacity: isHovered ? 0.08 : 0,
            }}
            transition={{ opacity: { duration: 0.3 } }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-tr from-transparent via-white to-transparent"
          />
        )}
      </motion.div>
    </div>
  );
};

export default Tilt3DCard;
