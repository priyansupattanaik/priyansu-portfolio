import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  sh?: "4" | "6" | "8";
  radius?: "8" | "16" | "24" | "pill";
  className?: string;
  href?: string;
  external?: boolean;
  type?: "button";
  onClick?: () => void;
  ariaLabel?: string;
  id?: string;
  disabled?: boolean;
};

export function Lift({
  children,
  sh = "6",
  radius = "16",
  className = "",
  href,
  external,
  type,
  onClick,
  ariaLabel,
  id,
  disabled,
}: Props) {
  const classNames = `lift ${disabled ? "is-disabled" : ""} ${className}`.trim();
  const body = (
    <>
      <span className="lift-s" data-shadow="" aria-hidden="true" />
      <span className="lift-f">{children}</span>
    </>
  );
  if (href) {
    return (
      <a
        id={id}
        className={classNames}
        data-sh={sh}
        data-r={radius}
        href={href}
        aria-label={ariaLabel}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
      >
        {body}
      </a>
    );
  }
  if (type || onClick) {
    return (
      <button id={id} className={classNames} data-sh={sh} data-r={radius} type={type ?? "button"} onClick={onClick} aria-label={ariaLabel} disabled={disabled}>
        {body}
      </button>
    );
  }
  return (
    <div id={id} className={classNames} data-sh={sh} data-r={radius}>
      {body}
    </div>
  );
}
