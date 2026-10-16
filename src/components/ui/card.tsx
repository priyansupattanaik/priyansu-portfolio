import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverEffect?: boolean;
}

/**
 * Surface card primitive.
 * Surface bg, 1px hairline, radius-lg (20px), p-6.
 * Hover: border -> hairline-strong, translateY -4px (250ms).
 */
export function Card({
  children,
  hoverEffect = true,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-[var(--hairline)] bg-[var(--surface)] p-6 transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]",
        hoverEffect && "hover:border-[var(--hairline-strong)] hover:-translate-y-1",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
