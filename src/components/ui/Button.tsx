import type { ReactNode } from "react";
import { Lift } from "./Lift";

type Props = {
  children: ReactNode;
  href?: string;
  external?: boolean;
  tone?: "cobalt" | "card";
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
};

export function Button({ children, href, external, tone = "card", onClick, className = "", ariaLabel }: Props) {
  return (
    <Lift
      href={href}
      external={external}
      onClick={href ? undefined : onClick}
      type={href ? undefined : "button"}
      sh="4"
      radius="pill"
      className={`btn tone-${tone} ${className}`.trim()}
      ariaLabel={ariaLabel}
    >
      <span className="btn-label">{children}</span>
    </Lift>
  );
}
