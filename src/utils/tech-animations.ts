// src/utils/tech-animations.ts

export const techContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08, // Faster stagger for snappier feel
      delayChildren: 0.1,
    },
  },
};

export const techItem: any = {
  hidden: {
    y: 15, // Reduced distance (less pixel travel = smoother)
    opacity: 0,
    // Removed 'filter: blur' -> This is the #1 cause of mobile lag
  },
  show: {
    y: 0,
    opacity: 1,
    transition: {
      type: "tween", // 'tween' is much lighter on CPU than 'spring'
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
