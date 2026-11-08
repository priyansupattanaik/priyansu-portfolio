"use client";

import { Children, type ReactNode } from "react";
import { Reveal } from "./Reveal";

export function Stagger({ children, className = "", axis = "y" }: { children: ReactNode; className?: string; axis?: "x" | "y" }) {
  return (
    <div className={className}>
      {Children.map(children, (child, index) => (
        <Reveal index={index} axis={axis}>{child}</Reveal>
      ))}
    </div>
  );
}
