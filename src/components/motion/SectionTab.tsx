"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motionReady } from "./gate";

export function MotionTab({ children, tone }: { children: ReactNode; tone: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionReady()) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setOn(true);
    }, { rootMargin: "0px 0px -65% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <p ref={ref} className={`section-tab tone-${tone}`} data-pop={on ? "true" : "false"}>{children}</p>;
}
