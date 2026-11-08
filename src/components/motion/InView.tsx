"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function InView({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      if (document.hidden) {
        setOn(false);
        return;
      }
      const rect = el.getBoundingClientRect();
      setOn(rect.bottom > 0 && rect.top < window.innerHeight);
    };
    const io = new IntersectionObserver(update);
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return <div ref={ref} className={`${className} ${on ? "is-in" : ""}`.trim()}>{children}</div>;
}
