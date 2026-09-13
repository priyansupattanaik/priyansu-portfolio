// src/utils/tech-animations.ts
import { Variants } from "framer-motion";

export const techContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

export const techItem: Variants = {
  hidden: { y: 32, opacity: 0, filter: 'blur(8px)' },
  show: {
    y: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: {
      ease: [0.32, 0.72, 0, 1],
      duration: 0.8,
    },
  },
};
