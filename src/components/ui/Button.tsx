import type { MouseEvent, ReactNode } from "react";
import { Lift } from "./Lift";

type Props = {
  children: ReactNode;
  href?: string;
  external?: boolean;
  tone?: "cobalt" | "card";
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  ariaLabel?: string;
  icon?: boolean;
  disabled?: boolean;
};

export function Button({
  children,
  href,
  external,
  tone = "card",
  onClick,
  className = "",
  ariaLabel,
  icon = false,
  disabled = false,
}: Props) {
  return (
    <Lift
      href={href}
      external={external}
      onClick={href ? undefined : onClick}
      type={href ? undefined : "button"}
      sh="4"
      radius="pill"
      disabled={disabled}
      className={`btn tone-${tone}${icon ? " btn-icon" : ""} ${className}`.trim()}
      ariaLabel={ariaLabel}
    >
      <span className="btn-label">{children}</span>
    </Lift>
  );
}
