import type { Transition } from "framer-motion";

/** Critically damped. Settles without bounce. */
export const settle: Transition = { type: "spring", bounce: 0, duration: 0.42 };
