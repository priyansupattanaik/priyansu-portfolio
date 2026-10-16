"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { GrainClouds } from "@paper-design/shaders-react";

export default function HeroShader() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const isDark = resolvedTheme !== "light";

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced) {
      setReducedMotion(true);
      return;
    }

    try {
      // Test basic canvas webgl support
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) {
        setHasError(true);
        return;
      }
      setMounted(true);
    } catch {
      setHasError(true);
    }
  }, []);

  const fallback = (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-50"
      style={{
        background: "radial-gradient(60% 60% at 50% 30%, color-mix(in srgb, var(--accent) 22%, transparent), transparent)",
      }}
    />
  );

  if (reducedMotion || hasError) {
    return fallback;
  }

  if (!mounted) {
    return fallback;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-50 [mask-image:radial-gradient(75%_75%_at_50%_30%,black,transparent)]"
    >
      <GrainClouds
        color1={isDark ? "#2997FF" : "#0071E3"}
        color2={isDark ? "#5E5CE6" : "#4338CA"}
        noiseScale={0.6}
        noiseSpeed={0.12}
        grainAmount={0.05}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
