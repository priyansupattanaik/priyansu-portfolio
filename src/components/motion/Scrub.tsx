"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { scrubOffset, springs } from "./config";
import { useFailSafe } from "./failsafe";
import { motionReady, useReduce, useWide } from "./gate";

type Props = {
  children: ReactNode;
  className?: string;
  index?: number;
  fromY?: number;
  fromScale?: number;
  rotateX?: number;
  track?: "card" | "media" | "contact" | "skills" | "plain";
};

function useArmed(ref: RefObject<HTMLDivElement | null>, wide: boolean, reduce: boolean) {
  const [armed, setArmed] = useState(false);
  useLayoutEffect(() => {
    if (!wide || reduce || !motionReady()) return;
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setArmed(true);
  }, [reduce, ref, wide]);
  return armed;
}

function bindParts(root: HTMLElement, progress: number, track: Props["track"]) {
  const shadow = progress < 0.4 ? 0 : Math.min(1, (progress - 0.4) / 0.6);
  root.querySelectorAll<HTMLElement>("[data-shadow]").forEach((node) => {
    const style = getComputedStyle(node);
    const sx = Number.parseFloat(style.getPropertyValue("--sx")) || 6;
    const sy = Number.parseFloat(style.getPropertyValue("--sy")) || 6;
    node.style.transform = `translate(${sx * shadow}px, ${sy * shadow}px)`;
  });
  if (track === "card" || track === "contact" || track === "skills" || track === "media") {
    const bar = progress < 0.2 ? 0 : progress > 0.8 ? 1 : (progress - 0.2) / 0.6;
    root.querySelectorAll<HTMLElement>(".card-bar").forEach((node) => {
      node.style.transform = `scaleX(${bar})`;
      node.style.transformOrigin = "left center";
    });
  }
  if (track === "media") {
    const inset = 10 * (1 - progress);
    root.querySelectorAll<HTMLElement>(".cover-image").forEach((node) => {
      node.style.clipPath = `inset(${inset}% round 8px)`;
    });
  }
  if (track === "contact") {
    const hello = progress >= 0.6 ? 1 : 0.85 + (0.15 * progress) / 0.6;
    root.querySelectorAll<HTMLElement>(".hello").forEach((node) => {
      node.style.transform = `scale(${hello})`;
      node.style.transformOrigin = "left center";
    });
    if (progress >= 0.7) root.querySelector(".mail-link")?.classList.add("drawn");
  }
  root.querySelectorAll<HTMLElement>(".notch").forEach((node) => {
    const scale = progress < 0.8 ? 0 : Math.min(1, (progress - 0.8) / 0.2);
    const base = node.classList.contains("notch-b") && window.innerWidth < 480 ? "translate(50%, -50%)" : node.classList.contains("notch-b") ? "translate(-50%, 50%)" : "translate(-50%, -50%)";
    node.style.transform = `${base} scale(${scale})`;
  });
  if (track === "skills") {
    if (progress >= 0.5 && root.dataset.tiles !== "go") root.dataset.tiles = "go";
    if (progress < 0.5 && root.dataset.tiles !== "go") root.dataset.tiles = "wait";
  }
}

export function Scrub({ children, className = "", index = 0, fromY = 64, fromScale = 0.94, rotateX = 0, track = "card" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const wide = useWide();
  const reduce = useReduce();
  const armed = useArmed(ref, wide, reduce);
  const [forced, setForced] = useState(false);
  const finish = useCallback(() => setForced(true), []);
  const { scrollYProgress } = useScroll({ target: ref, offset: [...scrubOffset] });
  const smooth = useSpring(scrollYProgress, springs.scrub);
  const local = useTransform(smooth, (value) => {
    const start = index * 0.06;
    if (start <= 0) return value;
    return Math.min(1, Math.max(0, (value - start) / (1 - start)));
  });
  const y = useTransform(local, [0, 1], [fromY, 0]);
  const opacity = useTransform(local, [0, 0.6], [0, 1]);
  const scale = useTransform(local, [0, 1], [fromScale, 1]);
  const tilt = useTransform(local, [0, 1], [rotateX, 0]);
  const play = armed && !forced && !reduce && wide;

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const root = ref.current;
    if (!root) return;
    root.dataset.progress = value.toFixed(4);
    if (play) bindParts(root, local.get(), track);
  });

  useFailSafe(ref, finish);

  useEffect(() => {
    const root = ref.current;
    if (!root || !forced) return;
    root.querySelectorAll<HTMLElement>("[data-shadow], .card-bar, .cover-image, .hello, .notch").forEach((node) => {
      node.style.transform = "";
      node.style.clipPath = "";
      node.style.transformOrigin = "";
    });
    root.dataset.tiles = "go";
    root.dataset.progress = "1";
  }, [forced]);

  useLayoutEffect(() => {
    if (!play || !ref.current) return;
    bindParts(ref.current, local.get(), track);
  }, [local, play, track]);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const near = new IntersectionObserver(([entry]) => {
      root.style.willChange = entry?.isIntersecting && play ? "transform, opacity" : "auto";
    }, { rootMargin: "100% 0px" });
    near.observe(root);
    return () => near.disconnect();
  }, [play]);

  const style = play ? { opacity, y, scale, rotateX: tilt, transformOrigin: "top center" } : undefined;

  return (
    <div
      ref={ref}
      className={`scrub ${className}`.trim()}
      data-scrub={play ? "play" : "final"}
      data-failsafe=""
      data-progress={play ? undefined : "1"}
    >
      <motion.div style={style}>{children}</motion.div>
    </div>
  );
}

