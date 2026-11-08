import type { ReactNode } from "react";
import { Lift } from "./Lift";

type Props = { children: ReactNode; tone: string; shadow?: boolean; className?: string };

export function Pill({ children, tone, shadow = false, className = "" }: Props) {
  if (!shadow) return <p className={`pill tone-${tone} ${className}`.trim()}>{children}</p>;
  return (
    <Lift sh="4" radius="pill" className={`pill-wrap ${className}`.trim()}>
      <span className={`pill tone-${tone}`}>{children}</span>
    </Lift>
  );
}
