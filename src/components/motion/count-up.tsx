'use client';

import { useEffect, useRef } from 'react';

import { FINE_POINTER_QUERY, readTokenMs } from './read-token';

type CountUpProps = {
  value: number;
};

/**
 * Counts to a number that is already rendered from content.
 * The accessible name is the final value. Width is reserved up front.
 */
export function CountUp({ value }: Readonly<CountUpProps>) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const query = window.matchMedia(FINE_POINTER_QUERY);
    if (!query.matches) {
      node.textContent = String(value);
      return;
    }

    const host = node.closest('.connect-item');
    if (!host) {
      node.textContent = String(value);
      return;
    }

    let frame = 0;
    let anim: Animation | null = null;
    let started = false;

    function start(): void {
      if (started || !node) return;
      started = true;
      node.textContent = '0';
      const ease = getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim();
      const probe = document.createElement('div');
      anim = probe.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: readTokenMs('--duration-cover'),
        easing: ease,
        fill: 'forwards',
      });

      function tick(): void {
        if (!node) return;
        const progress = Number(anim?.effect?.getComputedTiming().progress ?? 1);
        node.textContent = String(Math.round(value * progress));
        if (anim && anim.playState !== 'finished') frame = window.requestAnimationFrame(tick);
        else node.textContent = String(value);
      }

      frame = window.requestAnimationFrame(tick);
    }

    host.addEventListener('pointerenter', start);
    host.addEventListener('focusin', start);
    return () => {
      host.removeEventListener('pointerenter', start);
      host.removeEventListener('focusin', start);
      window.cancelAnimationFrame(frame);
      anim?.cancel();
    };
  }, [value]);

  return (
    <span className="inline-grid">
      <span className="invisible col-start-1 row-start-1" aria-hidden>
        {value}
      </span>
      <span ref={ref} className="col-start-1 row-start-1 tabular-nums" aria-hidden>
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
