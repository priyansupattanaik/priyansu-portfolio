"use client";

import { useEffect, useRef, useState } from "react";
import { failSafe } from "./config";
import { motionReady } from "./gate";

export function SectionHeading({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [phase, setPhase] = useState<"rest" | "go" | "final">("rest");

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionReady()) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setPhase("go");
    });
    io.observe(el);
    const finish = () => setPhase("final");
    const timer = window.setTimeout(finish, failSafe.load);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="title-mask">
      <h2 ref={ref} className="section-title" data-rise={phase}>{children}</h2>
    </div>
  );
}
