import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import { cn } from "../../lib/utils";

type Props = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  delay?: number;
  hold?: number;
  id?: string;
};

export default function Reveal({ as: Tag = "div", className, children, delay = 0, hold = 0, id }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let io: IntersectionObserver | undefined;
    let doneTimer = 0;
    let failTimer = 0;
    let cancelled = false;

    const finish = () => {
      if (!cancelled) setPhase("done");
    };

    const run = () => {
      if (cancelled) return;
      io?.disconnect();
      window.clearTimeout(failTimer);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const duration = reduced ? 200 : 1000;
      setPhase("run");
      doneTimer = window.setTimeout(finish, delay + duration + hold);
    };

    const arm = () => {
      window.clearTimeout(failTimer);
      const rect = el.getBoundingClientRect();
      const view = window.innerHeight || 1;
      const shown = Math.min(rect.bottom, view) - Math.max(rect.top, 0);
      const visible = rect.height <= 0 || shown / rect.height >= 0.25;
      if (visible) {
        run();
        return;
      }
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) run();
        },
        { threshold: 0.25 },
      );
      io.observe(el);
      failTimer = window.setTimeout(run, 1500);
    };

    const root = document.documentElement;
    let mo: MutationObserver | undefined;
    if (root.classList.contains("motion-ok")) arm();
    else {
      mo = new MutationObserver(() => {
        if (root.classList.contains("motion-ok")) {
          mo?.disconnect();
          arm();
        }
      });
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });
      failTimer = window.setTimeout(run, 1500);
    }

    return () => {
      cancelled = true;
      mo?.disconnect();
      io?.disconnect();
      window.clearTimeout(doneTimer);
      window.clearTimeout(failTimer);
    };
  }, [delay, hold]);

  const Comp = Tag as ElementType;
  return (
    <Comp
      id={id}
      ref={ref}
      className={cn("reveal", className)}
      data-phase={phase}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Comp>
  );
}
