import React from "react";
import { cn } from "@/lib/utils";

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
}

/**
 * Tech chip tag: mono 12px, hairline border, surface bg, hover surface-2.
 */
export function Chip({ children, className, ...props }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--hairline)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[12px] text-[var(--text-muted)] transition-colors duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--text)] select-none",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
