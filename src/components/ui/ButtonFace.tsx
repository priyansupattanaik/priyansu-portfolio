"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

type Face = { key: string; node: ReactNode };

/**
 * Crossfades a button's icon and label when its state changes.
 * Enter is 120ms, exit is 90ms; both faces share one grid cell so the fixed
 * 120px button width never shifts.
 */
export function ButtonFace({ stateKey, children }: { stateKey: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState<Face>({ key: stateKey, node: children });
  const [leaving, setLeaving] = useState<Face | null>(null);

  if (current.key !== stateKey) {
    setLeaving(current);
    setCurrent({ key: stateKey, node: children });
  } else if (current.node !== children) {
    setCurrent({ key: stateKey, node: children });
  }

  useEffect(() => {
    if (!leaving) return undefined;
    const id = window.setTimeout(() => setLeaving(null), reduce ? 0 : 90);
    return () => window.clearTimeout(id);
  }, [leaving, reduce]);

  return (
    <span className="btn-face-stack">
      {leaving ? (
        <span key={leaving.key} className="btn-face is-leaving" aria-hidden="true">
          {leaving.node}
        </span>
      ) : null}
      <span key={current.key} className="btn-face is-entering">
        {current.node}
      </span>
    </span>
  );
}
