import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

export interface StackingSectionProps {
  id?: string;
  index: number;
  isFirst?: boolean;
  isLast?: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * StackingSection:
 * Implements a tactile, agency-grade stacking parallax layer.
 * Sections stack upon one another with progressive blur, scale reduction,
 * optical dimming, and elevation shadow.
 *
 * For sections taller than viewport, sticks at its bottom threshold so users can
 * read all content naturally before the subsequent section slides over it.
 *
 * Deterministic, smooth in slow motion, zero visual artifacts, full reduced-motion support.
 */
export const StackingSection: React.FC<StackingSectionProps> = ({
  id,
  index,
  isFirst = false,
  isLast = false,
  children,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [stickyTop, setStickyTop] = useState(0);

  useEffect(() => {
    const updateStickyTop = () => {
      if (!containerRef.current) return;
      const vh = window.innerHeight;
      const h = containerRef.current.offsetHeight;
      if (h > vh) {
        setStickyTop(vh - h);
      } else {
        setStickyTop(0);
      }
    };

    updateStickyTop();
    window.addEventListener("resize", updateStickyTop, { passive: true });

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateStickyTop);
      if (containerRef.current) {
        observer.observe(containerRef.current);
      }
      return () => {
        window.removeEventListener("resize", updateStickyTop);
        observer.disconnect();
      };
    }

    return () => {
      window.removeEventListener("resize", updateStickyTop);
    };
  }, []);

  // Track the scroll window when this section's bottom goes from viewport bottom to viewport top
  // During this window, the next section with higher z-index slides up and covers this section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["end end", "end start"],
  });

  // Scale down slightly as it recedes into the background z-plane
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);

  // Optical dimming to enhance physical depth
  const opacity = useTransform(scrollYProgress, [0, 0.6, 1], [1, 0.88, 0.45]);

  // Progressive blur:
  // Returns "none" when fully active (<= 0.02) to preserve crystal-clear subpixel font antialiasing,
  // then smoothly interpolates from 0px to 10px blur in slow motion.
  const blurPx = useTransform(scrollYProgress, [0, 0.5, 1], [0, 4, 10]);
  const filter = useTransform(blurPx, (val) =>
    val <= 0.15 ? "none" : `blur(${val.toFixed(2)}px)`
  );

  // Parallax downward displacement
  const y = useTransform(scrollYProgress, [0, 1], [0, 50]);

  // Darkening overlay opacity
  const overlayOpacity = useTransform(scrollYProgress, [0, 1], [0, 0.45]);

  const activeScale = isLast || shouldReduceMotion ? 1 : scale;
  const activeOpacity = isLast || shouldReduceMotion ? 1 : opacity;
  const activeFilter = isLast || shouldReduceMotion ? "none" : filter;
  const activeY = isLast || shouldReduceMotion ? 0 : y;
  const activeOverlayOpacity = isLast || shouldReduceMotion ? 0 : overlayOpacity;

  // Stacking z-index: each section is layered above previous ones
  const zIndex = 10 + index;

  return (
    <div
      ref={containerRef}
      id={id}
      style={{
        zIndex,
        position: shouldReduceMotion ? "relative" : "sticky",
        top: shouldReduceMotion ? 0 : `${stickyTop}px`,
      }}
      className={`w-full min-h-[100dvh] flex flex-col justify-center ${
        !isFirst
          ? "bg-background rounded-t-[32px] sm:rounded-t-[48px] border-t border-border/80 dark:border-white/[0.08] shadow-[0_-25px_60px_-15px_rgba(0,0,0,0.6)] dark:shadow-[0_-30px_70px_-15px_rgba(0,0,0,0.9)]"
          : ""
      } ${className}`}
    >
      {/* Top Specular Hairline Sheen (Double-bezel edge highlight for stacking cards) */}
      {!isFirst && (
        <>
          <div
            className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent pointer-events-none z-30"
            aria-hidden="true"
          />
          <div
            className="absolute inset-x-0 top-0 h-px bg-white/[0.06] dark:bg-white/[0.1] pointer-events-none z-30"
            aria-hidden="true"
          />
        </>
      )}

      {/* Receding depth overlay */}
      {!isLast && !shouldReduceMotion && (
        <motion.div
          style={{ opacity: activeOverlayOpacity }}
          className="pointer-events-none absolute inset-0 bg-background/50 z-20 transition-colors"
          aria-hidden="true"
        />
      )}

      {/* Transformed Content Wrapper */}
      <motion.div
        style={{
          scale: activeScale,
          opacity: activeOpacity,
          filter: activeFilter,
          y: activeY,
          transformOrigin: stickyTop < 0 ? "center bottom" : "center top",
          willChange: isLast || shouldReduceMotion ? "auto" : "transform, filter",
        }}
        className="w-full flex-grow flex flex-col justify-center"
      >
        {children}
      </motion.div>
    </div>
  );
};

export default StackingSection;
