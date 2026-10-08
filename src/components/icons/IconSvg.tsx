import { useEffect, useRef, type ReactNode } from "react";

type IconSvgProps = {
  size?: number;
  strokeWidth?: number;
  children: ReactNode;
};

export const IconSvg = ({ size = 20, strokeWidth = 1.5, children }: IconSvgProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

type DrawProps = {
  d: string;
  draw?: boolean;
};

export const Draw = ({ d, draw = false }: DrawProps) => {
  const ref = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!draw) return;
    const path = ref.current;
    if (!path) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer = 0;
    let raf = 0;
    const play = () => {
      path.classList.add("is-drawing");
      timer = window.setTimeout(() => path.classList.remove("is-drawing"), 1500);
    };

    const rect = path.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    let io: IntersectionObserver | undefined;
    if (inView) {
      raf = requestAnimationFrame(play);
    } else {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) play();
        },
        { threshold: 0.4 },
      );
      io.observe(path);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (timer) window.clearTimeout(timer);
      io?.disconnect();
      path.classList.remove("is-drawing");
    };
  }, [draw]);

  return <path ref={ref} d={d} pathLength={1} />;
};

export type IconProps = {
  size?: number;
  draw?: boolean;
  strokeWidth?: number;
};
