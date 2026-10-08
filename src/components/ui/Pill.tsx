import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export default function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("pill t-meta", className)}>{children}</span>;
}
