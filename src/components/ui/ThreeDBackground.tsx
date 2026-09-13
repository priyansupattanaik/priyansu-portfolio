import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export const ThreeDBackground: React.FC = () => {
  const { scrollYProgress } = useScroll();

  // Scroll-driven 3D transformations for background geometry
  const cubeRotateX = useTransform(scrollYProgress, [0, 1], [15, 735]);
  const cubeRotateY = useTransform(scrollYProgress, [0, 1], [25, 745]);
  const cubeY = useTransform(scrollYProgress, [0, 1], [0, 250]);

  const diamondRotate = useTransform(scrollYProgress, [0, 1], [45, 585]);
  const diamondY = useTransform(scrollYProgress, [0, 1], [0, 350]);

  const ringRotateZ = useTransform(scrollYProgress, [0, 1], [0, 480]);
  const ringY = useTransform(scrollYProgress, [0, 1], [0, -300]);

  const pyramidRotateY = useTransform(scrollYProgress, [0, 1], [0, 360]);
  const pyramidY = useTransform(scrollYProgress, [0, 1], [0, 200]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none [perspective:1400px]">
      {/* ── Scroll-Responsive 3D Floating Cube (Top Right) ── */}
      <div
        className="absolute top-28 right-[8%] hidden lg:block opacity-45 dark:opacity-35 [perspective:1000px]"
        aria-hidden="true"
      >
        <motion.div
          style={{
            rotateX: cubeRotateX,
            rotateY: cubeRotateY,
            y: cubeY,
          }}
          className="relative h-20 w-20 [transform-style:preserve-3d]"
        >
          <div className="absolute inset-0 rounded-lg border border-primary/35 bg-primary/5 [transform:translateZ(40px)]" />
          <div className="absolute inset-0 rounded-lg border border-primary/35 bg-primary/5 [transform:rotateY(180deg)_translateZ(40px)]" />
          <div className="absolute inset-0 rounded-lg border border-primary/35 bg-primary/5 [transform:rotateY(90deg)_translateZ(40px)]" />
          <div className="absolute inset-0 rounded-lg border border-primary/35 bg-primary/5 [transform:rotateY(-90deg)_translateZ(40px)]" />
          <div className="absolute inset-0 rounded-lg border border-primary/35 bg-primary/5 [transform:rotateX(90deg)_translateZ(40px)]" />
          <div className="absolute inset-0 rounded-lg border border-primary/35 bg-primary/5 [transform:rotateX(-90deg)_translateZ(40px)]" />
        </motion.div>
      </div>

      {/* ── Scroll-Responsive 3D Diamond / Octahedron (Mid Left) ── */}
      <div
        className="absolute top-[48%] left-[5%] hidden lg:block opacity-40 dark:opacity-30 [perspective:1000px]"
        aria-hidden="true"
      >
        <motion.div
          style={{
            rotateX: diamondRotate,
            rotateY: diamondRotate,
            y: diamondY,
          }}
          className="relative h-16 w-16 [transform-style:preserve-3d]"
        >
          <div className="absolute inset-0 rounded-md border border-primary/40 bg-primary/5 [transform:translateZ(32px)_rotate(45deg)]" />
          <div className="absolute inset-0 rounded-md border border-primary/40 bg-primary/5 [transform:rotateY(180deg)_translateZ(32px)_rotate(45deg)]" />
          <div className="absolute inset-0 rounded-md border border-primary/40 bg-primary/5 [transform:rotateY(90deg)_translateZ(32px)_rotate(45deg)]" />
          <div className="absolute inset-0 rounded-md border border-primary/40 bg-primary/5 [transform:rotateY(-90deg)_translateZ(32px)_rotate(45deg)]" />
        </motion.div>
      </div>

      {/* ── Scroll-Responsive 3D Floating Ring (Bottom Right) ── */}
      <div
        className="absolute bottom-40 right-[7%] hidden lg:block opacity-35 dark:opacity-25 [perspective:1000px]"
        aria-hidden="true"
      >
        <motion.div
          style={{
            rotateZ: ringRotateZ,
            y: ringY,
          }}
          animate={{
            rotateX: [65, 75, 65],
          }}
          transition={{
            rotateX: { duration: 9, repeat: Infinity, ease: "easeInOut" },
          }}
          className="h-32 w-32 rounded-full border-2 border-dashed border-primary/30 [transform-style:preserve-3d]"
        />
      </div>

      {/* ── Scroll-Responsive 3D Floating Prism (Mid-Bottom Left) ── */}
      <div
        className="absolute top-[75%] left-[8%] hidden lg:block opacity-35 dark:opacity-25 [perspective:1000px]"
        aria-hidden="true"
      >
        <motion.div
          style={{
            rotateY: pyramidRotateY,
            y: pyramidY,
          }}
          animate={{
            rotateX: [20, -20, 20],
          }}
          transition={{
            rotateX: { duration: 11, repeat: Infinity, ease: "easeInOut" },
          }}
          className="relative h-14 w-14 [transform-style:preserve-3d]"
        >
          <div className="absolute inset-0 rounded-sm border border-accent/40 bg-accent/5 [transform:translateZ(24px)_rotateX(25deg)]" />
          <div className="absolute inset-0 rounded-sm border border-accent/40 bg-accent/5 [transform:rotateY(120deg)_translateZ(24px)_rotateX(25deg)]" />
          <div className="absolute inset-0 rounded-sm border border-accent/40 bg-accent/5 [transform:rotateY(240deg)_translateZ(24px)_rotateX(25deg)]" />
        </motion.div>
      </div>

      {/* ── 3D Floating Ambient Dust Particles ── */}
      <div className="absolute inset-0 hidden sm:block pointer-events-none">
        {[
          { top: "15%", left: "20%", size: 3, delay: 0 },
          { top: "35%", left: "80%", size: 4, delay: 1 },
          { top: "55%", left: "15%", size: 3, delay: 2 },
          { top: "70%", left: "85%", size: 4, delay: 0.5 },
          { top: "85%", left: "30%", size: 3, delay: 1.5 },
          { top: "25%", left: "65%", size: 2, delay: 3 },
          { top: "92%", left: "60%", size: 3, delay: 2.5 },
        ].map((particle, i) => (
          <motion.div
            key={i}
            style={{
              top: particle.top,
              left: particle.left,
              width: particle.size,
              height: particle.size,
            }}
            animate={{
              y: [0, -18, 0],
              opacity: [0.2, 0.7, 0.2],
              scale: [1, 1.3, 1],
            }}
            transition={{
              duration: 5 + (i % 3) * 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: particle.delay,
            }}
            className="absolute rounded-full bg-primary/30"
          />
        ))}
      </div>

      {/* ── Perspective Ground Grid Mesh ── */}
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.055] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 30%, black 40%, transparent 85%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 30%, black 40%, transparent 85%)",
        }}
      />
    </div>
  );
};

export default ThreeDBackground;
