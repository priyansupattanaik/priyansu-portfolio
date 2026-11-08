"use client";

import { useEffect } from "react";
import { animate } from "motion/react";
import { shift, springs, tokenNumber } from "./config";
import { useFine, useReduce } from "./gate";

function px(node: HTMLElement, name: string, fallback: number) {
  const value = Number.parseFloat(getComputedStyle(node).getPropertyValue(name));
  return Number.isFinite(value) ? value : fallback;
}

export function PressableSpring() {
  const fine = useFine();
  const reduce = useReduce();

  useEffect(() => {
    document.documentElement.dataset.press = fine && !reduce ? "spring" : "css";
    if (!fine || reduce) return;
    let current: HTMLElement | null = null;

    const face = (lift: HTMLElement) => lift.querySelector<HTMLElement>(":scope > .lift-f");
    const shadow = (lift: HTMLElement) => lift.querySelector<HTMLElement>(":scope > [data-shadow]");
    const arrow = (lift: HTMLElement) => lift.querySelector<HTMLElement>(".arrow");

    const move = (lift: HTMLElement, mode: "rest" | "hover" | "press") => {
      const tile = lift.classList.contains("skill-tile") || lift.classList.contains("skill-chip");
      const scale = mode === "hover" && tile ? shift.tileHover : mode === "press" && tile ? shift.tilePress : 1;
      const nudge = mode === "hover" ? shift.hover : mode === "press" ? shift.press : 0;
      const front = face(lift);
      const back = shadow(lift);
      if (front) void animate(front, { x: nudge, y: nudge, scale }, springs.ui);
      if (back) {
        const extra = mode === "hover" ? shift.shadow : mode === "press" ? -shift.shadow : 0;
        const sx = px(back, "--sx", 6);
        const sy = px(back, "--sy", 6);
        void animate(back, { x: sx + extra, y: sy + extra }, springs.ui);
      }
      const mark = arrow(lift);
      const hop = tokenNumber("--space-4");
      if (mark) void animate(mark, { x: mode === "hover" ? hop : 0, y: mode === "hover" ? -hop : 0 }, springs.ui);
    };

    const liftFrom = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null;
      return target.closest<HTMLElement>(".lift");
    };

    const over = (event: Event) => {
      const next = liftFrom(event.target);
      if (next === current) return;
      if (current) move(current, "rest");
      current = next;
      if (current) move(current, "hover");
    };
    const down = (event: PointerEvent) => {
      const next = liftFrom(event.target);
      if (!next) return;
      current = next;
      move(next, "press");
    };
    const up = () => {
      if (!current) return;
      move(current, "hover");
    };
    const leave = () => {
      if (!current) return;
      move(current, "rest");
      current = null;
    };

    document.addEventListener("pointerover", over);
    document.addEventListener("mouseover", over);
    document.addEventListener("pointerdown", down);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", leave);
    document.addEventListener("pointerleave", leave);
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("mouseover", over);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", leave);
      document.removeEventListener("pointerleave", leave);
    };
  }, [fine, reduce]);

  return null;
}
