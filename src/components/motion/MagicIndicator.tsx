"use client";

import { motion } from "motion/react";
import { springs } from "./config";
import { useReduce } from "./gate";

export function MagicIndicator() {
  const reduce = useReduce();
  if (reduce) return <span className="nav-magic" />;
  return <motion.span layoutId="nav-active" className="nav-magic" transition={springs.ui} />;
}
