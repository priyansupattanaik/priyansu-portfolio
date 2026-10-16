"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { EASE_ENTRANCE, DUR } from "./ease";
import { cn } from "@/lib/utils";

interface ImageRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/**
 * ImageReveal primitive with inset clip-path entrance.
 * Reveals image by animating clip-path from inset(100% 0% 0% 0%) to inset(0% 0% 0% 0%).
 */
export function ImageReveal({
  children,
  delay = 0,
  className = "",
}: ImageRevealProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  if (reducedMotion) {
    return <div className={cn("h-full w-full", className)}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: DUR.entrance,
        ease: EASE_ENTRANCE,
        delay,
      }}
      className={cn("h-full w-full overflow-hidden", className)}
    >
      {children}
    </motion.div>
  );
}
