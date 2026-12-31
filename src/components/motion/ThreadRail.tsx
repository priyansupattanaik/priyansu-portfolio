"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/** Hairline rail in Background that draws downward with scroll progress. */
export function ThreadRail() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 82%", "end 55%"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 1 });

  return (
    <div ref={ref} className="exp-thread" aria-hidden="true">
      <motion.span
        className="exp-thread-line"
        style={{ scaleY: reduce ? 1 : progress }}
      />
    </div>
  );
}
