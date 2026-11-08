"use client";

import { useEffect } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { tokenNumber } from "./config";
import { useReduce, useWide } from "./gate";

export function DotDrift() {
  const wide = useWide();
  const reduce = useReduce();
  const { scrollY } = useScroll();

  useEffect(() => {
    if (!wide || reduce) document.documentElement.style.setProperty("--dot-drift", "0px");
  }, [reduce, wide]);

  useMotionValueEvent(scrollY, "change", (value) => {
    if (!wide || reduce) return;
    const step = tokenNumber("--dot-step") || 24;
    const rate = tokenNumber("--drift") || 0.12;
    const drift = -((value * rate) % step);
    document.documentElement.style.setProperty("--dot-drift", `${drift}px`);
  });

  return null;
}
