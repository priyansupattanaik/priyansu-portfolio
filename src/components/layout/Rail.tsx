import type { ElementType, ReactNode } from "react";
import { cn } from "../../lib/utils";

export default function Rail({
  as: Tag = "div",
  className,
  children,
}: {
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}) {
  const Comp = Tag as ElementType;
  return (
    <Comp className={cn("rail", className)}>
      <span className="rail-y" aria-hidden="true" />
      {children}
    </Comp>
  );
}
