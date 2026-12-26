"use client";

import type { PointerEvent, ReactNode } from "react";

type Props = {
  children: ReactNode;
  sh?: "4" | "6" | "8";
  radius?: "8" | "16" | "24" | "pill";
  className?: string;
  href?: string;
  external?: boolean;
  type?: "button";
  onClick?: () => void;
  ariaLabel?: string;
  id?: string;
  disabled?: boolean;
};

const MAX_MAGNETIC_PULL = 3;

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
      <a
        id={id}
        className={classNames}
        data-sh={sh}
        data-r={radius}
        href={href}
        aria-label={ariaLabel}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        onPointerMove={isMagnetic ? handlePointerMove : undefined}
        onPointerLeave={isMagnetic ? handlePointerLeave : undefined}
      >
        {body}
      </a>
    );
  }
  if (type || onClick) {
    return (
      <button
        id={id}
        className={classNames}
        data-sh={sh}
        data-r={radius}
        type={type ?? "button"}
        onClick={onClick}
        aria-label={ariaLabel}
        disabled={disabled}
        onPointerMove={isMagnetic ? handlePointerMove : undefined}
        onPointerLeave={isMagnetic ? handlePointerLeave : undefined}
      >
        {body}
      </button>
    );
  }
  return (
    <div id={id} className={classNames} data-sh={sh} data-r={radius}>
      {body}
    </div>
  );
}
