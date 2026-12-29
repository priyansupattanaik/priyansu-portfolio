import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  header?: ReactNode;
  className?: string;
  sh?: "4" | "6" | "8";
  radius?: "16" | "24";
};

export function Card({ children, header, className = "", sh = "6", radius = "16" }: Props) {
  return (
    <div className={`lift card ${className}`.trim()} data-sh={sh} data-r={radius}>
      <span className="lift-s" data-shadow="" aria-hidden="true" />
      <div className="lift-f card-face">
        {header}
        {children}
      </div>
    </div>
  );
}
