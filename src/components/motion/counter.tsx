"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";

interface CounterProps {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
}

/**
 * Animated Counter primitive.
 * Animates from 0 to target value on first inView (1.2s duration with ease-out physics).
 * Rendered with Geist Mono font; supports suffixes.
 * Reduced-motion renders immediate target value.
 */
export function Counter({
  value,
  suffix = "",
  duration = 1.2,
  className = "",
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const isDecimal = !Number.isInteger(value);
  const [displayValue, setDisplayValue] = useState<number | string>(isDecimal ? (0).toFixed(1) : 0);

  useEffect(() => {
    if (!isInView) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setDisplayValue(isDecimal ? value.toFixed(1) : value);
      return;
    }

    const start = 0;
    const startTime = performance.now();
    const durationMs = duration * 1000;

    const update = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Ease out cubic (0.16, 1, 0.3, 1) approximation
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (value - start) * eased;

      if (isDecimal) {
        setDisplayValue(current.toFixed(1));
      } else {
        setDisplayValue(Math.round(current));
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        setDisplayValue(isDecimal ? value.toFixed(1) : value);
      }
    };

    requestAnimationFrame(update);
  }, [isInView, value, duration, isDecimal]);

  return (
    <span ref={ref} className={cn("inline-flex items-baseline font-mono font-medium tracking-tight", className)}>
      <span>{displayValue}</span>
      {suffix && <span className="ml-0.5 text-[0.8em] font-normal text-[var(--text-faint)]">{suffix}</span>}
    </span>
  );
}
