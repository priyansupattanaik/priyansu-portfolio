import type { ReactNode } from "react";

export default function IconTile({ size = "sm", children }: { size?: "sm" | "md"; children: ReactNode }) {
  return <span className={size === "md" ? "tile tile-md" : "tile tile-sm"}>{children}</span>;
}
