import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Magnetic } from "@/components/motion/magnetic";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost";
  iconRight?: boolean;
  children: React.ReactNode;
}

/**
 * Standard studio button primitive.
 * Height 44px, px-6, radius-md (14px), 15px font, weight 500.
 * Always wrapped with Magnetic interaction.
 */
export function Button({
  variant = "primary",
  iconRight = false,
  className,
  children,
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex h-11 items-center justify-center gap-2 px-6 rounded-[var(--radius-md)] text-[15px] font-medium transition-all duration-200 cursor-pointer select-none disabled:opacity-50 disabled:pointer-events-none";

  const variantStyles =
    variant === "primary"
      ? "bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] active:scale-[0.97]"
      : "border border-[var(--hairline)] text-[var(--text)] hover:bg-[var(--surface-2)] hover:border-[var(--hairline-strong)] active:scale-[0.97]";

  return (
    <Magnetic>
      <button className={cn(baseStyles, variantStyles, className)} {...props}>
        <span>{children}</span>
        {iconRight && <ArrowUpRight className="h-4 w-4 shrink-0" />}
      </button>
    </Magnetic>
  );
}
