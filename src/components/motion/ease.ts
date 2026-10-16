export const EASE_ENTRANCE = [0.16, 1, 0.3, 1] as const;
export const EASE_MOVE = [0.32, 0.72, 0, 1] as const;
export const EASE_OUT = [0, 0, 0.2, 1] as const;

export const DUR = {
  instant: 0.15,
  fast: 0.25,
  normal: 0.5,
  slow: 0.7,
  entrance: 0.9,
  counter: 1.2,
} as const;

export const SPRING_SNAP = {
  type: "spring" as const,
  stiffness: 300,
  damping: 22,
};

export const SPRING_SOFT = {
  type: "spring" as const,
  stiffness: 150,
  damping: 20,
};

export const STAGGER = {
  word: 0.04,
  item: 0.06,
  card: 0.08,
  cell: 0.008,
} as const;

export const STAGGER_MAX = 0.6;
