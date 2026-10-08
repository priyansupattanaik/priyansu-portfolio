import type { ReactNode } from "react";

export default function Button({
  variant = "primary",
  href,
  download,
  children,
}: {
  variant?: "primary" | "secondary";
  href: string;
  download?: boolean;
  children: ReactNode;
}) {
  const external = href.startsWith("http");
  return (
    <a
      className={variant === "primary" ? "btn btn-primary" : "btn btn-secondary"}
      href={href}
      download={download || undefined}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
}
