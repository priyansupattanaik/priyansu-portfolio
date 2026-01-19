// src/utils/tech-animations.ts

export const techContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

export const techItem = {
  hidden: { y: 20, opacity: 0, filter: "blur(4px)" },
  show: {
    y: 0,
    opacity: 1,
    filter: "blur(0px)",
    transition: {
      type: "spring",
      stiffness: 150,
      damping: 20,
      mass: 0.8,
    },
  },
};

export const decodeEffect = {
  hidden: { opacity: 0 },
  show: { opacity: 1 },
};

// Utility for strict ease transitions (no bounce)
export const strictEase = [0.25, 0.1, 0.25, 1];
