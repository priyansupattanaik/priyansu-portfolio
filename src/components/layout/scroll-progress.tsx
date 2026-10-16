"use client";

import React, { useEffect, useState } from "react";
import { useLenisContext } from "./lenis-provider";

export function ScrollProgress() {
  const { lenis } = useLenisContext();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!lenis) {
      const handleScroll = () => {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        if (total > 0) {
          setProgress(window.scrollY / total);
        }
      };
      window.addEventListener("scroll", handleScroll, { passive: true });
      return () => window.removeEventListener("scroll", handleScroll);
    }

    const onScroll = (e: { progress: number }) => {
      setProgress(e.progress);
    };

    lenis.on("scroll", onScroll);
    return () => {
      lenis.off("scroll", onScroll);
    };
  }, [lenis]);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[85] h-[2px] bg-[var(--accent)] origin-left transition-opacity duration-200"
      style={{
        transform: `scaleX(${progress})`,
        opacity: progress < 0.02 ? 0 : 1,
      }}
    />
  );
}
