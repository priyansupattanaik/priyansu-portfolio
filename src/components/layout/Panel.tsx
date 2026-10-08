import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import Reveal from "../motion/Reveal";

type Props = {
  id?: string;
  title?: string;
  count?: number;
  children: ReactNode;
  bodyClassName?: string;
  reveal?: boolean;
  revealDelay?: number;
  hold?: number;
};

export default function Panel({
  id,
  title,
  count,
  children,
  bodyClassName,
  reveal = true,
  revealDelay = 0,
  hold = 0,
}: Props) {
  const inner = (
    <>
      <span className="rail-y" aria-hidden="true" />
      {title ? (
        <header className="panel-head screen-line-bottom">
          <h2 className="t-title">
            {title}
            {count != null ? <sup className="t-meta">{count}</sup> : null}
          </h2>
        </header>
      ) : null}
      <div className={cn("panel-body", bodyClassName)}>{children}</div>
    </>
  );
  const className = "rail screen-line-top screen-line-bottom";
  if (!reveal) {
    return (
      <section id={id} className={className}>
        {inner}
      </section>
    );
  }
  return (
    <Reveal as="section" id={id} className={className} delay={revealDelay} hold={hold}>
      {inner}
    </Reveal>
  );
}
