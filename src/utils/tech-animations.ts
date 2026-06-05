// src/utils/tech-animations.ts

import { Variants } from "framer-motion";

export const techContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const techItem: Variants = {
  hidden: { y: 20, opacity: 0 },
  show: {
    y: 0,
    opacity: 1,
    transition: {
      ease: [0.25, 0.1, 0.25, 1], // Custom "Apple-like" ease curve
      duration: 0.4,
    },
  },
};

export const decodeEffect = {
  hidden: { opacity: 0 },
  show: { opacity: 1 },
};

export const strictEase = [0.25, 0.1, 0.25, 1];
