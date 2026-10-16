"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { EASE_ENTRANCE, DUR } from "./ease";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "article" | "header" | "footer" | "span";
}

/**
 * Universal Reveal primitive.
 * Standard entrance across the entire portfolio:
 * Translate 24px + blur(8px) + opacity 0 -> 1 with EASE_ENTRANCE (700ms).
 * Reduced motion fallback: 150ms opacity fade.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as = "div",
}: RevealProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  const MotionComponent = motion[as] as typeof motion.div;

  if (reducedMotion) {
    return (
      <MotionComponent
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: DUR.instant, delay }}
        className={cn(className)}
      >
        {children}
      </MotionComponent>
    );
  }

  return (
    <MotionComponent
      initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: DUR.slow,
        ease: EASE_ENTRANCE,
        delay,
      }}
      className={cn(className)}
    >
      {children}
    </MotionComponent>
  );
}
