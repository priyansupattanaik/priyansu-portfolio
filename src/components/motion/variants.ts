import { EASE_ENTRANCE, DUR } from "./ease";

export const revealVariants = {
  hidden: {
    opacity: 0,
    y: 24,
    filter: "blur(8px)",
  },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: DUR.slow,
      ease: EASE_ENTRANCE,
      delay,
    },
  }),
};

export const revealReducedVariants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: DUR.instant,
    },
  },
};
