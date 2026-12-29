import type { CSSProperties, ReactNode } from "react";

type Anim = "rise" | "pop" | "slide" | "fade" | "word";

export function Reveal({
  children,
  anim = "rise",
  i = 0,
  className = "",
  extrude = false,
  bar = false,
  tiles = false,
  notch = false,
  speed,
}: {
  children: ReactNode;
  anim?: Anim;
  i?: number;
  className?: string;
  extrude?: boolean;
  bar?: boolean;
  tiles?: boolean;
  notch?: boolean;
  speed?: "ui";
}) {
  const style = { "--i": Math.min(i, 8) } as CSSProperties;
  return (
    <div
      className={className}
      data-reveal=""
      data-anim={anim}
      data-speed={speed}
      data-extrude={extrude ? "" : undefined}
      data-bar={bar ? "" : undefined}
      data-tiles={tiles ? "" : undefined}
      data-notch={notch ? "" : undefined}
      style={style}
    >
      {children}
    </div>
  );
}
