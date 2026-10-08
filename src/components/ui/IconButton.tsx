import type { MouseEvent, ReactNode } from "react";

type Props = {
  label: string;
  href?: string | null;
  download?: boolean;
  newTab?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  size?: number;
  expanded?: boolean;
  children: ReactNode;
};

export default function IconButton({ label, href, download, newTab, onClick, size = 32, expanded, children }: Props) {
  const style = { width: size, height: size };
  if (href) {
    const external = newTab || href.startsWith("http");
    return (
      <a
        className="icon-btn"
        style={style}
        href={href}
        aria-label={label}
        download={download || undefined}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    );
  }
  return (
    <button
      type="button"
      className="icon-btn"
      style={style}
      aria-label={label}
      aria-expanded={expanded}
      onClick={(event) => onClick?.(event)}
    >
      {children}
    </button>
  );
}
