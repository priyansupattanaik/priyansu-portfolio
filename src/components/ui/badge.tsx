import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps {
  status?: "Live" | "Building" | "Planned" | string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Status Badge chip: 12px mono, uppercase, radius-sm, px-2.5 py-1, hairline border.
 * 6px dot colored --ok / --warn / --idle with 2s pulse.
 */
export function Badge({ status = "Live", className, children }: BadgeProps) {
  const dotColorClass =
    status === "Live"
      ? "bg-[var(--ok)]"
      : status === "Building"
      ? "bg-[var(--warn)]"
      : "bg-[var(--idle)]";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--hairline)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[12px] uppercase tracking-wider text-[var(--text)]",
        className
      )}
    >
      <span className="relative flex h-2 w-2 items-center justify-center">
        <span
          className={cn(
            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 motion-reduce:animate-none",
            dotColorClass
          )}
        />
        <span className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", dotColorClass)} />
      </span>
      <span>{children || status}</span>
    </div>
  );
}
