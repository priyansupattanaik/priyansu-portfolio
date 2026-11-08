"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { useReduce, useWide } from "./gate";

export function Parallax({
  children,
  className = "",
  progress,
  range,
  output,
}: {
  children: ReactNode;
  className?: string;
  progress: MotionValue<number>;
  range: number[];
  output: string[];
}) {
  const y = useTransform(progress, range, output);
  const wide = useWide();
  const reduce = useReduce();
  const on = wide && !reduce;
  return (
    <motion.div className={className} style={on ? { y } : undefined}>
      {children}
    </motion.div>
  );
}
