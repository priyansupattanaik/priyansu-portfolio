"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useScroll, useSpring, useVelocity } from "motion/react";
import { duration, springs, ticker } from "./config";
import { useReduce, useWide } from "./gate";

export function VelocityMarquee({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const wide = useWide();
  const reduce = useReduce();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, springs.ui);

  useEffect(() => {
    const node = track.current;
    const frame = box.current;
    if (!node || !frame) return;
    let on = false;
    let x = 0;
    let dir = -1;
    let aim = -1;
    let mul = 1;
    let last = performance.now();
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      on = Boolean(entry?.isIntersecting);
      frame.classList.toggle("is-in", on);
    });
    io.observe(frame);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(duration.d120, (now - last) / 1000);
      last = now;
      if (!wide || reduce || !on || document.hidden) return;
      const speed = smooth.get();
      const target = 1 + Math.min(Math.abs(speed) / ticker.velocityDivisor, ticker.velocityCap);
      mul += (target - mul) * Math.min(1, dt / duration.d240);
      if (speed > 1) aim = -1;
      if (speed < -1) aim = 1;
      dir += (aim - dir) * (1 - Math.exp(-dt / duration.d480));
      const loop = node.scrollWidth / 2;
      if (loop <= 0) return;
      const step = (loop / ticker.loopSeconds) * mul * dir * dt;
      x += step;
      if (x <= -loop) x += loop;
      if (x > 0) x -= loop;
      node.style.transform = `translate3d(${x}px, 0, 0)`;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [reduce, smooth, wide]);

  return (
    <div className={`ticker ${wide && !reduce ? "ticker-velocity" : ""}`} ref={box}>
      <div className="ticker-track" ref={track}>{children}</div>
    </div>
  );
}
