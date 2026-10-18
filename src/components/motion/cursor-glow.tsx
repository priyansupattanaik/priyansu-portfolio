'use client';

import { useEffect, useRef } from 'react';

import { FINE_POINTER_QUERY } from './read-token';

/** Soft accent glow that follows a fine pointer. It does not replace the cursor. */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = ref.current;
    let frame = 0;
    let x = 0;
    let y = 0;
    if (glow === null) return undefined;
    const fine = window.matchMedia(FINE_POINTER_QUERY);

    const paint = (): void => {
      frame = 0;
      glow.style.opacity = fine.matches ? '1' : '0';
      if (!fine.matches) return;
      glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const follow = (event: PointerEvent): void => {
      x = event.clientX;
      y = event.clientY;
      if (frame === 0) frame = window.requestAnimationFrame(paint);
    };

    const hide = (): void => {
      if (!fine.matches) glow.style.opacity = '0';
    };

    window.addEventListener('pointermove', follow, { passive: true });
    fine.addEventListener('change', hide);
    return () => {
      window.removeEventListener('pointermove', follow);
      fine.removeEventListener('change', hide);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={ref} aria-hidden data-print-hidden className="cursor-glow" />;
}
