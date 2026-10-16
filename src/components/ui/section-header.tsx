"use client";

import React from "react";
import { motion } from "motion/react";
import { TextReveal } from "@/components/motion/text-reveal";
import { EASE_ENTRANCE } from "@/components/motion/ease";
import { cn } from "@/lib/utils";

export interface SectionHeaderProps {
  index: string;
  label: string;
  title: string;
  description?: string;
  className?: string;
}

/**
 * SectionHeader primitive.
 * Top row: mono index in accent + growing hairline line (scaleX 0->1, 600ms) + mono label uppercase.
 * Main title: display scale with TextReveal.
 * Optional description: text-muted max-w-xl.
 * Margin-bottom 64px.
 */
export function SectionHeader({
  index,
  label,
  title,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <header className={cn("mb-16", className)}>
      {/* Top index and label row */}
      <div className="flex items-center gap-4 mb-4">
        <span className="font-mono text-[13px] font-semibold text-[var(--accent)] tracking-wider">
          {index}
        </span>
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6, ease: EASE_ENTRANCE }}
          className="h-[1px] w-12 origin-left bg-[var(--hairline-strong)]"
        />
        <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-[var(--text-faint)]">
          {label}
        </span>
      </div>

      {/* Main section title */}
      <TextReveal
        text={title}
        as="h2"
        className="text-[clamp(1.875rem,3.2vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.025em] text-[var(--text)]"
      />

      {/* Optional description */}
      {description && (
        <p className="mt-4 max-w-xl text-[16px] leading-[1.7] text-[var(--text-muted)]">
          {description}
        </p>
      )}
    </header>
  );
}
