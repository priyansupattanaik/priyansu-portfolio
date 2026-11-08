import type { ReactNode } from "react";
import { Lift } from "./Lift";

type Props = {
  children: ReactNode;
  header?: ReactNode;
  className?: string;
  sh?: "4" | "6" | "8";
  radius?: "16" | "24";
};

export function Card({ children, header, className = "", sh = "6", radius = "16" }: Props) {
  return (
    <Lift sh={sh} radius={radius} className={`card ${className}`.trim()}>
      <div className="card-face">
        {header}
        {children}
      </div>
    </Lift>
  );
}
