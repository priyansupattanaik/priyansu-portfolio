"use client";

import { useRef, type ReactNode } from "react";
import { useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { springs } from "./config";
import { useReduce, useWide } from "./gate";

const coverOffset = ["start 0.8", "end 0.3"] as const;

export function CoverScrub({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const wide = useWide();
  const reduce = useReduce();
  const { scrollYProgress } = useScroll({ target: ref, offset: [...coverOffset] });
  const smooth = useSpring(scrollYProgress, springs.scrub);

  useMotionValueEvent(smooth, "change", (value) => {
    const root = ref.current;
    if (!root || !wide || reduce) return;
    root.querySelectorAll("iframe").forEach((frame) => {
      frame.contentWindow?.postMessage({ type: "cover-scrub", s: value }, "*");
    });
  });

  return <div ref={ref} data-cover-scrub="">{children}</div>;
}
