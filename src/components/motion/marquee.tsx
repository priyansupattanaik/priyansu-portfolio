"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  children: React.ReactNode;
  speed?: number;
  pauseOnHover?: boolean;
  className?: string;
}

/**
 * Marquee primitive for smooth horizontal looping.
 * CSS keyframe translateX(0 -> -50%), 40s linear infinite.
 * Duplicated content has aria-hidden="true".
 * Disabled into static row under reduced motion.
 */
export function Marquee({
  children,
  speed = 40,
  pauseOnHover = true,
  className = "",
}: MarqueeProps) {
  return (
    <div
      className={cn(
        "group relative flex overflow-hidden motion-reduce:overflow-x-auto",
        className
      )}
    >
      <div
        className={cn(
          "flex shrink-0 items-center gap-6 motion-reduce:animate-none",
          pauseOnHover && "group-hover:[animation-play-state:paused]"
        )}
        style={{
          animation: `marquee ${speed}s linear infinite`,
        }}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center gap-6 motion-reduce:hidden",
          pauseOnHover && "group-hover:[animation-play-state:paused]"
        )}
        style={{
          animation: `marquee ${speed}s linear infinite`,
        }}
      >
        {children}
      </div>

      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </div>
  );
}
