import type { ReactNode } from "react";

export function MotionTab({ children }: { children: ReactNode; tone?: string }) {
  const label = typeof children === "string" ? children.replace(" / ", " — ") : children;
  return (
    <p className="section-tab" data-reveal="" data-anim="pop" data-speed="ui">
      <span className="section-tab-rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  );
}
