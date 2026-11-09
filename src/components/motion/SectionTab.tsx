import type { ReactNode } from "react";

export function MotionTab({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <p className={`section-tab tone-${tone}`} data-reveal="" data-anim="pop" data-speed="ui">
      {children}
    </p>
  );
}
