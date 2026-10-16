"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { EASE_ENTRANCE, DUR, STAGGER } from "./ease";
import { cn } from "@/lib/utils";

interface TextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  staggerDelay?: number;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
}

/**
 * TextReveal primitive with clip mask.
 * Splits text into words with overflow-hidden wrappers; inner word translates y 110% -> 0.
 */
export function TextReveal({
  text,
  className = "",
  delay = 0,
  duration = DUR.slow,
  staggerDelay = STAGGER.word,
  as = "h2",
}: TextRevealProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  const words = text.split(" ");
  const Component = as;

  if (reducedMotion) {
    return <Component className={className}>{text}</Component>;
  }

  return (
    <Component className={cn("inline-block", className)}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="inline-block overflow-hidden align-top mr-[0.25em] last:mr-0">
          <motion.span
            initial={{ y: "110%" }}
            whileInView={{ y: "0%" }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{
              duration,
              ease: EASE_ENTRANCE,
              delay: delay + i * staggerDelay,
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Component>
  );
}
