"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useFailSafe } from "./failsafe";
import { motionReady } from "./gate";

type Phase = "final" | "from" | "go";

export function Reveal({
  children,
  index = 0,
  className = "",
  axis = "y",
}: {
  children: ReactNode;
  index?: number;
  className?: string;
  axis?: "x" | "y";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("final");
  const finish = useCallback(() => setPhase("final"), []);

  useLayoutEffect(() => {
    if (!motionReady()) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) return;
    setPhase("from");
  }, []);

  useFailSafe(ref, finish);

  useEffect(() => {
    const el = ref.current;
    if (!el || phase !== "from") return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setPhase("go");
    }, { rootMargin: "0px 0px -65% 0px", threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, [phase]);

  const style = { "--i": index } as CSSProperties;

  return (
    <div ref={ref} className={`reveal ${className}`.trim()} data-reveal={phase} data-axis={axis} data-failsafe="" style={style}>
      {children}
    </div>
  );
}
