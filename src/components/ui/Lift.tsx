"use client";

import type { MouseEvent, PointerEvent, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

type Props = {
  children: ReactNode;
  sh?: "4" | "6" | "8";
  radius?: "8" | "16" | "24" | "pill";
  className?: string;
  href?: string;
  external?: boolean;
  type?: "button";
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  ariaLabel?: string;
  id?: string;
  disabled?: boolean;
};

const MAX_MAGNETIC_PULL = 3;
const TAP_SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;

export function Lift({
  children,
  sh = "6",
  radius = "16",
  className = "",
  href,
  external,
  type,
  onClick,
  ariaLabel,
  id,
  disabled,
}: Props) {
  const reduce = useReducedMotion();
  const tap = reduce ? undefined : { scale: 0.98 };
  const classNames = `lift ${disabled ? "is-disabled" : ""} ${className}`.trim();
  const isMagnetic = Boolean((href || type || onClick) && !disabled && className.includes("tone-cobalt"));

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!isMagnetic) return;
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    const pullX = Math.max(-MAX_MAGNETIC_PULL, Math.min(MAX_MAGNETIC_PULL, relX * 2 * MAX_MAGNETIC_PULL));
    const pullY = Math.max(-MAX_MAGNETIC_PULL, Math.min(MAX_MAGNETIC_PULL, relY * 2 * MAX_MAGNETIC_PULL));
    el.style.setProperty("--mag-x", `${pullX.toFixed(2)}px`);
    el.style.setProperty("--mag-y", `${pullY.toFixed(2)}px`);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (!isMagnetic) return;
    event.currentTarget.style.setProperty("--mag-x", "0px");
    event.currentTarget.style.setProperty("--mag-y", "0px");
  };

  const body = (
    <>
      <span className="lift-s" data-shadow="" aria-hidden="true" />
      <span className="lift-f">{children}</span>
    </>
  );
  if (href) {
    return (
      <motion.a
        id={id}
        className={classNames}
        data-sh={sh}
        data-r={radius}
        href={href}
        aria-label={ariaLabel}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        onClick={onClick as unknown as ((event: MouseEvent<HTMLAnchorElement>) => void) | undefined}
        whileTap={tap}
        transition={TAP_SPRING}
        onPointerMove={isMagnetic ? handlePointerMove : undefined}
        onPointerLeave={isMagnetic ? handlePointerLeave : undefined}
      >
        {body}
      </motion.a>
    );
  }
  if (type || onClick) {
    return (
      <motion.button
        id={id}
        className={classNames}
        data-sh={sh}
        data-r={radius}
        type={type ?? "button"}
        onClick={onClick}
        aria-label={ariaLabel}
        disabled={disabled}
        whileTap={tap}
        transition={TAP_SPRING}
        onPointerMove={isMagnetic ? handlePointerMove : undefined}
        onPointerLeave={isMagnetic ? handlePointerLeave : undefined}
      >
        {body}
      </motion.button>
    );
  }
  return (
    <div id={id} className={classNames} data-sh={sh} data-r={radius}>
      {body}
    </div>
  );
}
