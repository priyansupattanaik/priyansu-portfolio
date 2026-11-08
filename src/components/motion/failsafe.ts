"use client";

import { useEffect, type RefObject } from "react";
import { failSafe } from "./config";

export function useFailSafe(ref: RefObject<HTMLElement | null>, finish: () => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = false;
    let enterTimer = 0;
    const isHidden = () => {
      const node = ref.current;
      if (!node) return false;
      return Number(getComputedStyle(node).opacity) < 0.2;
    };
    const done = () => {
      if (isHidden()) finish();
    };
    const target = el.closest("section, footer") ?? el;
    const io = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          if (!entry?.isIntersecting || seen) return;
          seen = true;
          enterTimer = window.setTimeout(done, failSafe.enter);
        })
      : null;
    io?.observe(target);
    const loadTimer = window.setTimeout(() => {
      if (!io) done();
    }, failSafe.load);
    const onPrint = () => done();
    let wasHidden = document.visibilityState === "hidden";
    const onVis = () => {
      if (document.visibilityState === "hidden") wasHidden = true;
      else if (wasHidden) done();
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onReduce = () => {
      if (reduce.matches) done();
    };
    window.addEventListener("beforeprint", onPrint);
    document.addEventListener("visibilitychange", onVis);
    reduce.addEventListener("change", onReduce);
    if (!io || reduce.matches) done();
    return () => {
      io?.disconnect();
      window.clearTimeout(loadTimer);
      window.clearTimeout(enterTimer);
      window.removeEventListener("beforeprint", onPrint);
      document.removeEventListener("visibilitychange", onVis);
      reduce.removeEventListener("change", onReduce);
    };
  }, [finish, ref]);
}
