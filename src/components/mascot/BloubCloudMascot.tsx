import React, { useEffect, useRef, useState, useId, useCallback } from "react";
import {
  RAYON,
  DEMI_VIEWBOX,
  CLOUD_RADII,
  CLOUD_EYE_OFFSET,
  MASCOT_EXPRESSIONS,
  MascotExpressionConfig,
} from "./bloub-cloud";
import {
  toPoints,
  closedPath,
  capsulePath,
  eyePoses,
  liveliness,
  blinkScale,
  radiusAtAngle,
  clamp,
  lerp,
  r2,
  Silhouette,
} from "./bloub-math";

export type MascotState = "idle" | "happy" | "wink" | "thinking" | "talking" | "surprised";

export interface BloubCloudMascotProps {
  size?: number;
  className?: string;
  state?: MascotState;
  lookAtPointer?: boolean;
  interactive?: boolean;
  glow?: boolean;
  onClick?: () => void;
  title?: string;
  badge?: string;
}

interface EyeRenderData {
  d: string;
  matrix: string;
  alpha: number;
}

export const BloubCloudMascot: React.FC<BloubCloudMascotProps> = ({
  size = 120,
  className = "",
  state: externalState,
  lookAtPointer = true,
  interactive = true,
  glow: _glow = false,
  onClick,
  title = "Priyansu's AI Assistant - Bloub Cloud",
  badge,
}) => {
  const rawId = useId();
  const maskId = `bloub-cloud-mask-${rawId.replace(/[:/]/g, "")}`;
  const gradId = `bloub-cloud-grad-${rawId.replace(/[:/]/g, "")}`;

  const svgRef = useRef<SVGSVGElement | null>(null);

  // Interaction internal state for hover/click reactions
  const [internalState, setInternalState] = useState<MascotState>("idle");
  const activeState = externalState || internalState;

  // Track pointer
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const lookRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 8 });

  // Rendered frame data state
  const [bodyPath, setBodyPath] = useState<string>("");
  const [eyes, setEyes] = useState<EyeRenderData[]>([]);
  const [thinkingDots, setThinkingDots] = useState<Array<{ x: number; y: number; r: number; opacity: number }>>([]);
  const [jumpOffset, setJumpOffset] = useState<number>(0);

  // Check reduced motion
  const prefersReducedMotion = useRef<boolean>(false);
  useEffect(() => {
    try {
      prefersReducedMotion.current =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    } catch {
      prefersReducedMotion.current = false;
    }
  }, []);

  // Pointer tracking listener
  useEffect(() => {
    if (!lookAtPointer || prefersReducedMotion.current) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerLeave = () => {
      pointerRef.current = null;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [lookAtPointer]);

  const isMountedRef = useRef(true);
  const clickTimersRef = useRef<number[]>([]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clickTimersRef.current.forEach((t) => clearTimeout(t));
      clickTimersRef.current = [];
    };
  }, []);

  // Click jump bounce effect
  const handleMascotClick = useCallback(() => {
    if (!interactive) {
      if (onClick) onClick();
      return;
    }

    setJumpOffset(-14);
    setInternalState("wink");

    const timer1 = window.setTimeout(() => {
      if (isMountedRef.current) setJumpOffset(0);
    }, 220);
    const timer2 = window.setTimeout(() => {
      if (isMountedRef.current) setInternalState("happy");
    }, 550);
    const timer3 = window.setTimeout(() => {
      if (isMountedRef.current) setInternalState("idle");
    }, 1400);

    clickTimersRef.current.push(timer1, timer2, timer3);

    if (onClick) onClick();
  }, [interactive, onClick]);

  const handleMouseEnter = useCallback(() => {
    if (!interactive || externalState) return;
    setInternalState("happy");
  }, [interactive, externalState]);

  const handleMouseLeave = useCallback(() => {
    if (!interactive || externalState) return;
    setInternalState("idle");
  }, [interactive, externalState]);

  // Main 60fps rendering RAF loop
  useEffect(() => {
    let isMounted = true;
    let rafId: number;
    let startTime: number | null = null;
    const ptsBuffer: Array<{ x: number; y: number }> = [];

    const frameTick = (timestamp: number) => {
      if (!isMounted) return;
      if (startTime === null) startTime = timestamp;
      const t = (timestamp - startTime) / 1000;

      // Select target expression
      const expr: MascotExpressionConfig =
        MASCOT_EXPRESSIONS[activeState] ?? MASCOT_EXPRESSIONS.idle;

      // Pointer direction
      let targetYaw = expr.gaze.yaw;
      let targetPitch = expr.gaze.pitch;

      if (lookAtPointer && pointerRef.current && svgRef.current) {
        const box = svgRef.current.getBoundingClientRect();
        if (box.width > 0 && box.height > 0) {
          const centerX = box.left + box.width / 2;
          const centerY = box.top + box.height / 2;
          const demiW = Math.max(1, window.innerWidth / 2);
          const demiH = Math.max(1, window.innerHeight / 2);
          const nx = clamp((pointerRef.current.x - centerX) / demiW, -1, 1);
          const ny = clamp((pointerRef.current.y - centerY) / demiH, -1, 1);

          // Aim yaw/pitch
          targetYaw = expr.gaze.yaw + nx * 18;
          targetPitch = expr.gaze.pitch - ny * 14;
        }
      }

      // Smooth gaze interpolation
      lookRef.current.yaw = lerp(lookRef.current.yaw, targetYaw, 0.14);
      lookRef.current.pitch = lerp(lookRef.current.pitch, targetPitch, 0.14);

      // Organic liveliness & deterministic natural blinking
      const life = liveliness(t, {
        wander: pointerRef.current ? 0.3 : 1,
        blink: true,
        float: true,
      });

      // Combine gaze
      const finalGaze = {
        yaw: lookRef.current.yaw + life.dYaw,
        pitch: lookRef.current.pitch + life.dPitch,
        roll: expr.gaze.roll + life.dRoll,
      };

      // Talking pulse or thinking oscillation
      const talkingSquash =
        activeState === "talking" ? 1 + Math.sin(t * 14) * 0.035 : 1;
      const thinkingSway =
        activeState === "thinking" ? Math.sin(t * 3) * 0.015 : 0;

      // 1. Build Cloud Body Silhouette
      const sil: Silhouette = {
        radii: CLOUD_RADII,
        rot: thinkingSway,
        cx: life.driftX,
        cy: life.driftY + CLOUD_EYE_OFFSET.y,
        sx: 1,
        sy: life.breath * talkingSquash,
      };

      const pts = toPoints(sil, RAYON, ptsBuffer);
      const newBodyPath = closedPath(pts);
      setBodyPath(newBodyPath);

      // 2. Build 3D Spherical Eyes
      const renderedEyes: EyeRenderData[] = [];
      const poses = eyePoses(finalGaze, RAYON, expr.split);

      const bodyRadius = (x: number, y: number) =>
        radiusAtAngle(sil.radii, Math.atan2(y, x) - sil.rot);

      for (let i = 0; i < 2; i++) {
        const e = poses[i]!;
        if (e.depth <= 0.02) continue;
        const cfg = expr.eyes[i]!;

        const fit = bodyRadius(e.x, e.y);
        const phi = ((cfg.tilt ?? 0) * Math.PI) / 180;
        const cp = Math.cos(phi);
        const sp = Math.sin(phi);

        const ax = e.a * cp + e.c * sp;
        const ay = e.b * cp + e.d * sp;
        const cx2 = -e.a * sp + e.c * cp;
        const cy2 = -e.b * sp + e.d * cp;

        const k = blinkScale(Math.min(life.lid, cfg.open));

        // Eye translation offset relative to cloud silhouette
        const tx = e.x * fit + (sil.cx + CLOUD_EYE_OFFSET.x) * RAYON;
        const ty = e.y * fit + (sil.cy + CLOUD_EYE_OFFSET.y) * RAYON;

        renderedEyes.push({
          d: capsulePath(cfg.w * RAYON, cfg.h * RAYON),
          matrix: `matrix(${r2(ax)},${r2(ay * k)},${r2(cx2)},${r2(cy2 * k)},${r2(tx)},${r2(ty)})`,
          alpha: clamp(e.depth / 0.12),
        });
      }
      setEyes(renderedEyes);

      // 3. Thinking state particles
      if (activeState === "thinking") {
        const dots = [0, 1, 2].map((idx) => {
          const phase = (t * 2 + idx * 0.8) % (Math.PI * 2);
          const px = -28 + idx * 28 + Math.sin(phase) * 6;
          const py = -105 + Math.cos(phase) * 8;
          const pr = 4 + Math.sin(phase + 1) * 2;
          const pOpacity = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(phase));
          return { x: px, y: py, r: pr, opacity: pOpacity };
        });
        setThinkingDots(dots);
      } else {
        setThinkingDots((prev) => (prev.length > 0 ? [] : prev));
      }

      // If reduced motion is requested, pause loop after first frame
      if (!prefersReducedMotion.current && isMounted) {
        rafId = requestAnimationFrame(frameTick);
      }
    };

    rafId = requestAnimationFrame(frameTick);
    return () => {
      isMounted = false;
      cancelAnimationFrame(rafId);
    };
  }, [activeState, lookAtPointer]);

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{
        width: size,
        height: size,
        transform: `translateY(${jumpOffset}px)`,
        transition: "transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)",
      }}
      onClick={handleMascotClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role={interactive ? "button" : "img"}
      tabIndex={interactive ? 0 : -1}
      aria-label={title}
      title={title}
    >
      <svg
        ref={svgRef}
        width={size}
        height={size}
        viewBox={`${-DEMI_VIEWBOX} ${-DEMI_VIEWBOX} ${DEMI_VIEWBOX * 2} ${DEMI_VIEWBOX * 2}`}
        className="w-full h-full overflow-visible transition-transform duration-300 group-hover:scale-105"
        role="presentation"
      >
        <defs>
          {/* Theme-Adaptive Cloud Body Gradient */}
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.95" />
            <stop offset="60%" stopColor="hsl(var(--primary))" stopOpacity="0.82" />
            <stop offset="100%" stopColor="hsl(var(--accent, var(--primary)))" stopOpacity="0.92" />
          </linearGradient>

          {/* 
            The Authentic x.ai / Bloub SVG Mask Cutout:
            The white cloud body allows the fill through, while the black capsule eyes 
            create true aperture holes pierced through the cloud. As the 3D gaze shifts,
            eyes are organically clipped by the cloud silhouette!
          */}
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x={-DEMI_VIEWBOX}
            y={-DEMI_VIEWBOX}
            width={DEMI_VIEWBOX * 2}
            height={DEMI_VIEWBOX * 2}
          >
            {/* White Body Base */}
            {bodyPath && <path d={bodyPath} fill="#ffffff" />}

            {/* Black Cutout Capsule Eyes */}
            {eyes.map((eye, i) => (
              <path
                key={i}
                d={eye.d}
                transform={eye.matrix}
                opacity={eye.alpha}
                fill="#000000"
              />
            ))}
          </mask>
        </defs>

        {/* 
          Cloud Body with Masked Eyes Cutout:
          Filled with theme gradient and framed with crisp subtle specular stroke.
        */}
        {bodyPath && (
          <path
            d={bodyPath}
            fill={`url(#${gradId})`}
            mask={`url(#${maskId})`}
            className="transition-colors duration-300"
          />
        )}

        {/* Inner Specular Light Border Outline */}
        {bodyPath && (
          <path
            d={bodyPath}
            fill="none"
            stroke="hsl(var(--primary-foreground, 0 0% 100%))"
            strokeWidth="2.5"
            strokeOpacity="0.32"
            strokeLinecap="round"
            strokeLinejoin="round"
            pointerEvents="none"
          />
        )}

        {/* Thinking State Animated Particles */}
        {activeState === "thinking" &&
          thinkingDots.map((dot, i) => (
            <circle
              key={i}
              cx={dot.x}
              cy={dot.y}
              r={dot.r}
              fill="hsl(var(--primary))"
              opacity={dot.opacity}
              className="transition-all duration-150"
            />
          ))}
      </svg>

      {/* Optional Badge Indicator */}
      {badge && (
        <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase rounded-full bg-primary text-primary-foreground shadow-sm">
          {badge}
        </span>
      )}
    </div>
  );
};

export default BloubCloudMascot;
